import type { EstimateJobDetails } from "@/lib/estimate-job";
import {
  formatMoney,
  freonAmount,
  freonApplianceSoloAmount,
  isAddOnOrUnitPrice,
  isFreonApplianceItem,
  type PriceGuide,
} from "@/lib/price-guide";

export type EstimateModelSignals = {
  only_freon_appliances?: boolean;
  freon_units?: number;
  other_items?: boolean;
};

export type EstimatePriceView = {
  price_low: number;
  price_high: number;
  summary: string;
  items_identified: string[];
  special_items: { item: string; note: string }[];
} & EstimateModelSignals;

const FREON_PHRASE = /\b(?:fridge|freezer|refrigerator|air conditioner|ac unit|ac)s?\b/gi;
const GENERATED_LINE =
  /^(?:no written description\b.*|estimate from the photos\b.*|access:.*|pickup:.*|material:.*|mattress:.*|freon appliance:.*)$/i;
const FEATURE_NUMBER =
  /\b\d[\d,]*(?:\.\d+)?\s*-?\s*(?:doors?|btu|cu\.?\s*ft|cubic\s*feet|ft|foot|feet|inch(?:es)?)\b/gi;
const GENERIC_JUNK =
  /\b(?:boxes|box|bags|bag|furniture|couches|couch|sofas|sofa|tables|table|mattresses|mattress|debris|chairs|chair|desks|desk|beds|bed|dressers|dresser|grills|grill|bbq|loveseats|loveseat|recliners|recliner|sectionals|sectional|washers|washer|dryers|dryer|tvs|tv|treadmills|treadmill|pianos|piano|hot tubs|hot tub|water heaters|water heater|pallets|pallet)\b/i;
const CATALOG_SKIP = new Set([
  "full",
  "size",
  "each",
  "small",
  "large",
  "standard",
  "starting",
  "person",
  "seat",
  "seats",
  "flat",
  "rate",
  "with",
  "from",
  "that",
  "this",
  "item",
  "add",
  "ons",
  "addon",
  "regular",
  "heavy",
  "bags",
  "minimum",
  "yard",
  "waste",
  "concrete",
  "siding",
  "shingles",
  "tile",
  "monitor",
]);

function customerText(description: string): string {
  return description
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line && !GENERATED_LINE.test(line))
    .join(" ");
}

function isFreonApplianceLabel(label: string): boolean {
  return isFreonApplianceItem(label) || /\bac\b/i.test(label);
}

function catalogNeedles(guide: PriceGuide): string[] {
  const needles = new Set<string>();
  for (const entry of guide.specialty) {
    if (isFreonApplianceLabel(entry.item) || isAddOnOrUnitPrice(entry.item)) continue;
    const cleaned = entry.item
      .toLowerCase()
      .replace(/\(.*?\)/g, " ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
    if (cleaned) needles.add(cleaned);
    for (const word of cleaned.split(/\s+/)) {
      if (word.length >= 4 && !CATALOG_SKIP.has(word) && !isFreonApplianceLabel(word)) {
        needles.add(word);
      }
    }
  }
  return [...needles];
}

function namesNonFreonItem(text: string, guide: PriceGuide): boolean {
  const value = customerText(text);
  if (!value) return false;
  if (GENERIC_JUNK.test(value)) {
    GENERIC_JUNK.lastIndex = 0;
    return true;
  }
  GENERIC_JUNK.lastIndex = 0;
  const lower = value.toLowerCase();
  return catalogNeedles(guide).some((needle) => {
    const pattern = new RegExp(`\\b${needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    return pattern.test(lower);
  });
}

function quickPickNamesOtherItems(details: EstimateJobDetails | undefined): boolean {
  if (!details) return false;
  if (details.mattress) return true;
  return details.material === "wood" || details.material === "heavy";
}

function fallbackMixed(
  description: string,
  details: EstimateJobDetails | undefined,
  items: string[],
  guide: PriceGuide,
): boolean {
  if (quickPickNamesOtherItems(details)) return true;
  const named = items.map((item) => item.trim()).filter(Boolean);
  if (named.some((item) => !isFreonApplianceLabel(item))) return true;
  return (
    namesNonFreonItem(description, guide) || named.some((item) => namesNonFreonItem(item, guide))
  );
}

function mentionsFreonAppliance(description: string, items: string[]): boolean {
  if (items.some((item) => isFreonApplianceLabel(item))) return true;
  FREON_PHRASE.lastIndex = 0;
  const mentioned = FREON_PHRASE.test(customerText(description));
  FREON_PHRASE.lastIndex = 0;
  return mentioned;
}

function modelSaysFreonOnly(model: EstimateModelSignals): boolean | null {
  if (model.other_items === true) return false;
  if (model.other_items === false && (model.freon_units ?? 0) >= 1) return true;
  if (model.only_freon_appliances === true) return true;
  if (model.only_freon_appliances === false) return false;
  return null;
}

/**
 * Lone-appliance when the model says so, unless the description, quick-picks,
 * or item list name a non-Freon haulable item. Ordinary words such as old,
 * basement, kitchen, hauled, and brand names are not items.
 */
export function isFreonOnlyJob(
  description: string,
  details: EstimateJobDetails | undefined,
  items: string[],
  model: EstimateModelSignals | boolean = {},
  guide?: PriceGuide,
): boolean {
  const signals: EstimateModelSignals =
    typeof model === "boolean" ? { only_freon_appliances: model } : model;
  const priceGuide = guide;
  const mixed = priceGuide
    ? fallbackMixed(description, details, items, priceGuide)
    : fallbackMixed(description, details, items, {
        specialty: [],
      } as unknown as PriceGuide);
  if (mixed) return false;

  const named = items.map((item) => item.trim()).filter(Boolean);
  const onlyFreonItems = named.length > 0 && named.every((item) => isFreonApplianceLabel(item));
  const modelOnly = modelSaysFreonOnly(signals);
  if (onlyFreonItems) return true;
  if (modelOnly === true) return true;
  if (modelOnly === false) return false;
  return Boolean(details?.freonAppliance) || mentionsFreonAppliance(description, items);
}

function countWord(text: string): number | null {
  if (/\b(?:two|2)\b/i.test(text)) return 2;
  if (/\b(?:three|3)\b/i.test(text)) return 3;
  if (/\b(?:four|4)\b/i.test(text)) return 4;
  return null;
}

function textWithoutFeatureNumbers(text: string): string {
  return text
    .replace(FEATURE_NUMBER, " ")
    .replace(/\bfrench\s*-?\s*doors?\b/gi, " ")
    .replace(/\bside\s*-?\s*by\s*-?\s*side\b/gi, " ");
}

/** Count appliance units. A number before a feature word, such as "2 door", is not a count. */
export function fallbackFreonUnits(description: string, items: string[]): number {
  const namedCount = items
    .map((item) => item.trim())
    .filter(Boolean)
    .filter((item) => isFreonApplianceLabel(item)).length;
  const text = textWithoutFeatureNumbers(customerText(description));
  const matches = text.match(FREON_PHRASE);
  FREON_PHRASE.lastIndex = 0;
  const phrases = matches?.length ?? 0;
  const counted = countWord(text);
  const textCount = counted != null && phrases <= 1 ? counted : phrases;
  return Math.max(namedCount, textCount);
}

function textStatesUnitCount(description: string, count: number): boolean {
  const text = textWithoutFeatureNumbers(customerText(description));
  const matches = text.match(FREON_PHRASE);
  FREON_PHRASE.lastIndex = 0;
  const phrases = matches?.length ?? 0;
  const counted = countWord(text);
  return phrases >= count || (counted != null && counted >= count);
}

function resolveFreonUnits(
  description: string,
  items: string[],
  modelUnits: number | undefined,
): number {
  const fallback = Math.max(1, fallbackFreonUnits(description, items));
  if (modelUnits == null || !Number.isFinite(modelUnits) || modelUnits < 1) return fallback;
  const modelCount = Math.round(modelUnits);
  if (modelCount > fallback && !textStatesUnitCount(description, modelCount)) return fallback;
  return modelCount;
}

function namedHaulableItems(description: string, items: string[], guide: PriceGuide): string[] {
  const found = new Set<string>();
  const consider = (text: string) => {
    const lower = customerText(text).toLowerCase();
    if (!lower) return;
    for (const needle of catalogNeedles(guide)) {
      const pattern = new RegExp(`\\b${needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
      if (pattern.test(lower)) found.add(needle);
    }
    const generic = lower.match(new RegExp(GENERIC_JUNK.source, "gi")) ?? [];
    for (const word of generic) found.add(word.toLowerCase());
  };
  consider(description);
  for (const item of items) {
    if (!isFreonApplianceLabel(item)) consider(item);
  }
  return [...found];
}

function isSingleItemJob(
  description: string,
  items: string[],
  guide: PriceGuide,
  details: EstimateJobDetails | undefined,
): boolean {
  if (quickPickNamesOtherItems(details)) return false;
  const named = items.map((item) => item.trim()).filter(Boolean);
  if (named.length > 1) return false;
  const text = customerText(description);
  if (/\b(?:[2-9]|two|three|four|several|couple)\b/i.test(textWithoutFeatureNumbers(text))) {
    return false;
  }
  const others = namedHaulableItems(description, named, guide);
  if (others.length > 1) return false;
  if (named.length === 1 && !isFreonApplianceLabel(named[0] ?? "")) return true;
  if (named.length === 1) return others.length === 0;
  return others.length <= 1 && !mentionsFreonAppliance(description, named);
}

function listedAmount(guide: PriceGuide, itemName: string): number | null {
  const match = guide.specialty.find(
    (entry) =>
      entry.item.toLowerCase() === itemName.toLowerCase() ||
      itemName.toLowerCase().includes(entry.item.toLowerCase()),
  );
  return match?.amount ?? null;
}

function curbsideAmount(guide: PriceGuide): number | null {
  return guide.discounts.find((discount) => /curbside/i.test(discount.label))?.amountNumber ?? null;
}

function standaloneAppliancePrices(guide: PriceGuide): Set<number> {
  const solo = freonApplianceSoloAmount(guide);
  const freon = freonAmount(guide);
  const prices = new Set<number>([guide.minimum]);
  if (solo != null) prices.add(solo);
  if (solo != null && freon != null) {
    prices.add(solo + freon);
    prices.add(guide.minimum + freon);
  }
  return prices;
}

function mixedFreonNote(item: string, guide: PriceGuide): string {
  const freon = freonAmount(guide);
  const label = item.replace(/\s*\(.*\)\s*$/, "").trim() || "Fridge";
  return freon == null
    ? `${label}: priced with the load by volume, plus the Freon fee.`
    : `${label}: priced with the load by volume, plus a ${formatMoney(freon)} Freon fee.`;
}

function standaloneFreonNote(item: string, target: number): string {
  const label = item.replace(/\s*\(.*\)\s*$/, "").trim() || "Fridge";
  return `${label}: ${formatMoney(target)}, Freon included.`;
}

function quotesStandaloneAppliancePrice(note: string, guide: PriceGuide): boolean {
  if (/volume|freon fee|priced with the load/i.test(note)) return false;
  const own = standaloneAppliancePrices(guide);
  return [...note.matchAll(/\$\d[\d,]*/g)].some((match) =>
    own.has(Number(match[0].replace(/[$,]/g, ""))),
  );
}

function noteLooksMixed(note: string): boolean {
  return /volume|priced with the load|freon fee/i.test(note);
}

/** Keep add-on and unit prices. Rewrite a note only for the rule that applies to this job. */
export function sanitizeSpecialItemNote(
  item: string,
  note: string,
  guide: PriceGuide,
  job: { freonOnly?: boolean; singleItemJob?: boolean; curbsideTarget?: number | null } = {},
): string {
  if (
    isAddOnOrUnitPrice(item) ||
    /add-on|box spring|per bag|pallet|leaf bag/i.test(`${item} ${note}`)
  ) {
    return note;
  }

  const solo = freonApplianceSoloAmount(guide);
  const freon = freonAmount(guide);
  if (isFreonApplianceLabel(item)) {
    if (job.freonOnly && solo != null) {
      const target = job.curbsideTarget ?? solo;
      if (target !== solo && /curbside|curb|discount/i.test(note) && /\$50\b/.test(note)) {
        return note;
      }
      if (noteLooksMixed(note) || (freon != null && /\$100\b/.test(note) && /freon/i.test(note))) {
        return standaloneFreonNote(item, target);
      }
      const own = standaloneAppliancePrices(guide);
      return note.replace(/\$\d[\d,]*/g, (amount) => {
        const value = Number(amount.replace(/[$,]/g, ""));
        if (value === target) return amount;
        if (own.has(value) || (freon != null && value === freon)) return formatMoney(target);
        return amount;
      });
    }
    if (quotesStandaloneAppliancePrice(note, guide) || /\$200\b/.test(note)) {
      return mixedFreonNote(item, guide);
    }
    return note;
  }

  if (!job.singleItemJob) return note;

  const listed = listedAmount(guide, item);
  if (listed != null && listed < guide.minimum) {
    const listedMoney = formatMoney(listed);
    if (note.includes(listedMoney)) {
      return note.replaceAll(listedMoney, `${formatMoney(guide.minimum)} minimum pickup`);
    }
  }
  return note.replace(/\$\d[\d,]*/g, (amount) => {
    const value = Number(amount.replace(/[$,]/g, ""));
    if (value > 0 && value < guide.minimum && !/off|discount|curbside/i.test(note)) {
      return `${formatMoney(guide.minimum)} minimum pickup`;
    }
    return amount;
  });
}

function alignNotesWithTotal<T extends EstimatePriceView>(
  estimate: T,
  guide: PriceGuide,
  freonOnly: boolean,
  target: number | null,
): T {
  const solo = freonApplianceSoloAmount(guide);
  return {
    ...estimate,
    special_items: estimate.special_items.map((entry) => {
      if (!isFreonApplianceLabel(entry.item) || solo == null) return entry;
      const standaloneTotal =
        target != null &&
        (estimate.price_low === target || estimate.price_high === target) &&
        freonOnly;
      if (standaloneTotal && noteLooksMixed(entry.note)) {
        return { ...entry, note: standaloneFreonNote(entry.item, target) };
      }
      if (
        !freonOnly &&
        (quotesStandaloneAppliancePrice(entry.note, guide) || /\$200\b/.test(entry.note))
      ) {
        return { ...entry, note: mixedFreonNote(entry.item, guide) };
      }
      return entry;
    }),
  };
}

export function applyEstimatePriceRules<T extends EstimatePriceView>(
  estimate: T,
  guide: PriceGuide,
  context: { description: string; details?: EstimateJobDetails },
): T {
  const freonOnly = isFreonOnlyJob(
    context.description,
    context.details,
    estimate.items_identified,
    estimate,
    guide,
  );
  const singleItemJob = isSingleItemJob(
    context.description,
    estimate.items_identified,
    guide,
    context.details,
  );
  const solo = freonApplianceSoloAmount(guide);
  const freon = freonAmount(guide);
  const units = resolveFreonUnits(
    context.description,
    estimate.items_identified,
    estimate.freon_units,
  );
  const curbside =
    context.details?.placement === "curbside" ||
    /\b(?:curbside|curb)\b/i.test(customerText(context.description))
      ? (curbsideAmount(guide) ?? 0)
      : 0;
  const jobTarget = solo == null ? null : Math.max(guide.minimum, solo * units - curbside);

  const next: T = {
    ...estimate,
    special_items: estimate.special_items.map((entry) => ({
      item: entry.item,
      note: sanitizeSpecialItemNote(entry.item, entry.note, guide, {
        freonOnly,
        singleItemJob,
        curbsideTarget: freonOnly && units === 1 ? jobTarget : null,
      }),
    })),
  };

  const floor = guide.minimum;
  next.price_low = Math.max(floor, Math.round(next.price_low));
  next.price_high = Math.max(next.price_low, Math.round(next.price_high));

  if (solo != null && freonOnly && jobTarget != null) {
    const wrongTotals = new Set<number>([guide.minimum, solo, solo * units]);
    if (freon != null) {
      wrongTotals.add(solo + freon);
      wrongTotals.add(guide.minimum + freon);
      wrongTotals.add(solo * units + freon);
    }
    const correct = (price: number) => {
      if (price < jobTarget) return jobTarget;
      if (curbside > 0 && price === solo * units) return jobTarget;
      if (units === 1 && wrongTotals.has(price) && price !== jobTarget) return jobTarget;
      if (
        units > 1 &&
        (price === solo ||
          (freon != null && price === guide.minimum + freon) ||
          price === solo * units + (freon ?? 0)) &&
        price !== jobTarget
      ) {
        return jobTarget;
      }
      return price;
    };
    next.price_low = correct(next.price_low);
    next.price_high = Math.max(next.price_low, correct(next.price_high));
  }

  return alignNotesWithTotal(next, guide, freonOnly, freonOnly ? jobTarget : null);
}
