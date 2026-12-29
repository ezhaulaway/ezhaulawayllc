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

const FREON_PHRASE =
  /\b(?:fridges?|freezers?|refrigerators?|refridgerators?|air condition(?:er|ing)s?(?:\s+units?)?|a\/?c(?:\s+units?)?|window units?)\b/gi;
const APPLIANCE_AHEAD =
  "(?:fridges?|freezers?|refrigerators?|refridgerators?|air condition(?:er|ing)s?(?:\\s+units?)?|a\\/?c(?:\\s+units?)?|window units?)";
const MODIFIER_BEFORE_APPLIANCE = new RegExp(
  `\\b(?:junk|trash|old|broken)\\s+(?=${APPLIANCE_AHEAD}\\b)`,
  "gi",
);
const GENERATED_LINE =
  /^(?:no written description\b.*|estimate from the photos\b.*|access:.*|pickup:.*|material:.*|mattress:.*|freon appliance:.*)$/i;
const FEATURE_NUMBER =
  /\b\d[\d,]*(?:\.\d+)?\s*-?\s*(?:doors?|btu|cu\.?\s*ft|cubic\s*feet|ft|foot|feet|inch(?:es)?)\b/gi;
const GENERIC_JUNK =
  /\b(?:boxes|box|bags|bag|furniture|couches|couch|sofas|sofa|tables|table|mattresses|mattress|debris|chairs|chair|beds?|dressers|dresser|grills|grill|bbq|tvs?|loveseats|loveseat|recliners|recliner|sectionals|sectional|washers|washer|dryers|dryer|treadmills|treadmill|pianos|piano|hot tubs|hot tub|water heaters|water heater|pallets|pallet|nightstands|nightstand|night stands|night stand|microwaves|microwave|stoves?|desks?|trash|junk)\b/i;
const DESK_AS_PLACE = /\b(?:under|on|beside|near|by|behind)\s+(?:my|the|a|an)?\s*desks?\b/gi;
const FREON_FEATURE =
  /\b(?:water\s+dispensers?|ice\s+makers?|freezer\s+drawers?|french\s*-?\s*doors?|side\s*-?\s*by\s*-?\s*side|\d+\s*-?\s*doors?|btu|cu\.?\s*ft|cubic\s*feet|shelves|shelf)\b/gi;
const SIZE_TAIL =
  /\b(?:small|large|standard|full|each|starting|mini|seat|seats|person|twin|queen|king|cal|xl|flat|rate|\d+)\b/gi;
const PROTECTED_NOTE = /freon|refrigerant|\bfees?\b|discount|per unit|curbside/i;

function customerText(description: string): string {
  return description
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line && !GENERATED_LINE.test(line))
    .join(" ");
}

function isFreonApplianceLabel(label: string): boolean {
  return isFreonApplianceItem(label) || /\ba\/?c\b/i.test(label) || /\bwindow unit\b/i.test(label);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function phrasePattern(phrase: string): RegExp {
  const parts = phrase.trim().split(/\s+/).map(escapeRegExp);
  const last = parts.pop() ?? "";
  const plural = /ss$/i.test(last) ? `${last}(?:es)?` : last.endsWith("s") ? last : `${last}s?`;
  const body = [...parts, plural].join("\\s+");
  return new RegExp(`\\b${body}\\b`, "i");
}

function cleanCatalogName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .replace(/[^a-z0-9/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Whole catalog phrases and slash aliases. Never split a name into loose words. */
function catalogEntries(guide: PriceGuide): { id: string; phrases: string[] }[] {
  return guide.specialty
    .filter((entry) => !isFreonApplianceLabel(entry.item) && !isAddOnOrUnitPrice(entry.item))
    .map((entry) => {
      const cleaned = cleanCatalogName(entry.item);
      const phrases = new Set<string>();
      const canonical = cleaned.replace(SIZE_TAIL, " ").replace(/\s+/g, " ").trim();
      if (canonical) phrases.add(canonical);
      if (cleaned.includes("/")) {
        for (const part of cleaned.split("/")) {
          const alias = part.replace(SIZE_TAIL, " ").replace(/\s+/g, " ").trim();
          if (alias) phrases.add(alias);
        }
      }
      return { id: entry.item, phrases: [...phrases] };
    });
}

function textForItemMatch(text: string): string {
  return customerText(text)
    .replace(FEATURE_NUMBER, " ")
    .replace(FREON_FEATURE, " ")
    .replace(MODIFIER_BEFORE_APPLIANCE, " ")
    .replace(DESK_AS_PLACE, " ");
}

function photoOnlyFreonItems(description: string, items: string[]): boolean {
  if (customerText(description)) return false;
  const named = items.map((item) => item.trim()).filter(Boolean);
  return named.length > 0 && named.every((item) => isFreonApplianceLabel(item));
}

function matchedCatalogIds(text: string, guide: PriceGuide): string[] {
  const value = textForItemMatch(text);
  if (!value) return [];
  return catalogEntries(guide)
    .filter((entry) => entry.phrases.some((phrase) => phrasePattern(phrase).test(value)))
    .map((entry) => entry.id);
}

function matchedGenericItems(text: string, guide: PriceGuide): string[] {
  const value = textForItemMatch(text).toLowerCase();
  if (!value) return [];
  const catalogText = matchedCatalogIds(text, guide)
    .flatMap((id) => catalogEntries(guide).find((entry) => entry.id === id)?.phrases ?? [])
    .join(" ");
  const found = value.match(new RegExp(GENERIC_JUNK.source, "gi")) ?? [];
  GENERIC_JUNK.lastIndex = 0;
  return found
    .map((word) => word.toLowerCase())
    .filter((word) => !phrasePattern(word).test(catalogText));
}

function namesNonFreonItem(text: string, guide: PriceGuide): boolean {
  return matchedCatalogIds(text, guide).length > 0 || matchedGenericItems(text, guide).length > 0;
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

function modelConfirmsFreonOnly(model: EstimateModelSignals): boolean {
  return model.other_items === false && (model.freon_units ?? 0) >= 1;
}

function modelSaysFreonOnly(model: EstimateModelSignals): boolean | null {
  if (model.other_items === true) return false;
  if (modelConfirmsFreonOnly(model)) return true;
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
  if (signals.other_items === true) return false;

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
    for (const id of matchedCatalogIds(text, guide)) found.add(id);
    for (const word of matchedGenericItems(text, guide)) found.add(word);
  };
  consider(description);
  for (const item of items) {
    if (!isFreonApplianceLabel(item)) consider(item);
  }
  return [...found];
}

function jobHasFreonAppliance(
  description: string,
  items: string[],
  details: EstimateJobDetails | undefined,
): boolean {
  if (details?.freonAppliance) return true;
  if (items.some((item) => isFreonApplianceLabel(item))) return true;
  return mentionsFreonAppliance(description, items);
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
  const freon = jobHasFreonAppliance(description, named, details);
  if (others.length > 1) return false;
  if (freon && others.length > 0) return false;
  if (freon) return named.length <= 1;
  if (named.length === 1) {
    const namedOthers = namedHaulableItems("", named, guide);
    if (others.some((item) => !namedOthers.includes(item))) return false;
    return true;
  }
  return others.length === 1;
}

function listedAmount(guide: PriceGuide, itemName: string): number | null {
  const needle = itemName.toLowerCase();
  const match = guide.specialty.find((entry) => {
    const name = entry.item.toLowerCase();
    if (name === needle || needle.includes(name) || name.includes(needle)) return true;
    return name.split("/").some((part) => {
      const alias = part.trim();
      return alias.length > 2 && (needle === alias || needle.includes(alias));
    });
  });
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

function wholeMoneyPattern(amount: number): RegExp {
  const formatted = formatMoney(amount).slice(1);
  const raw = String(amount);
  const figures = formatted === raw ? escapeRegExp(raw) : `${escapeRegExp(formatted)}|${escapeRegExp(raw)}`;
  return new RegExp(`(?<![\\d,])\\$(?:${figures})(?![\\d,])`);
}

function protectedFloorNote(item: string, note: string): boolean {
  return (
    isAddOnOrUnitPrice(item) ||
    /add-on|box spring|per bag|pallet|leaf bag/i.test(`${item} ${note}`) ||
    PROTECTED_NOTE.test(`${item} ${note}`)
  );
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
    if (
      quotesStandaloneAppliancePrice(note, guide) ||
      (solo != null && note.includes(formatMoney(solo)))
    ) {
      return mixedFreonNote(item, guide);
    }
    return note;
  }

  if (protectedFloorNote(item, note) || !job.singleItemJob) return note;

  const listed = listedAmount(guide, item);
  if (listed == null || listed >= guide.minimum) return note;

  const listedMoney = wholeMoneyPattern(listed);
  if (!listedMoney.test(note)) return note;
  return note.replace(listedMoney, `${formatMoney(guide.minimum)} minimum pickup`);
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
        (quotesStandaloneAppliancePrice(entry.note, guide) ||
          entry.note.includes(formatMoney(solo)))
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
  const fallbackMixedJob = fallbackMixed(
    context.description,
    context.details,
    estimate.items_identified,
    guide,
  );
  const modelAllowsStandalone = estimate.other_items !== true;
  const textShowsFreonOnly =
    modelAllowsStandalone &&
    !fallbackMixedJob &&
    (Boolean(context.details?.freonAppliance) ||
      mentionsFreonAppliance(context.description, estimate.items_identified));
  const canLower =
    modelConfirmsFreonOnly(estimate) &&
    modelAllowsStandalone &&
    !fallbackMixedJob &&
    (Boolean(customerText(context.description)) ||
      Boolean(context.details?.freonAppliance) ||
      photoOnlyFreonItems(context.description, estimate.items_identified));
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
  const raisingLoneAppliance =
    textShowsFreonOnly && jobTarget != null && Math.round(estimate.price_low) < jobTarget;
  const alreadyStandalone =
    textShowsFreonOnly && jobTarget != null && Math.round(estimate.price_low) === jobTarget;
  const standaloneNotes =
    textShowsFreonOnly && (canLower || raisingLoneAppliance || alreadyStandalone);

  const next: T = {
    ...estimate,
    special_items: estimate.special_items.map((entry) => ({
      item: entry.item,
      note: sanitizeSpecialItemNote(entry.item, entry.note, guide, {
        freonOnly: standaloneNotes,
        singleItemJob,
        curbsideTarget: standaloneNotes && units === 1 ? jobTarget : null,
      }),
    })),
  };

  const floor = guide.minimum;
  next.price_low = Math.max(floor, Math.round(next.price_low));
  next.price_high = Math.max(next.price_low, Math.round(next.price_high));

  if (solo != null && jobTarget != null && (canLower || textShowsFreonOnly)) {
    const wrongTotals = new Set<number>([guide.minimum, solo, solo * units]);
    if (freon != null) {
      wrongTotals.add(solo + freon);
      wrongTotals.add(guide.minimum + freon);
      wrongTotals.add(solo * units + freon);
    }
    const correct = (price: number) => {
      if (price < jobTarget && textShowsFreonOnly) return jobTarget;
      if (!canLower) return price;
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

  const modelFreonOnlyNote =
    modelConfirmsFreonOnly(estimate) &&
    !fallbackMixedJob &&
    estimate.items_identified.every((item) => !item.trim() || isFreonApplianceLabel(item));
  const standaloneTotal =
    jobTarget != null &&
    next.price_low === jobTarget &&
    modelAllowsStandalone &&
    (textShowsFreonOnly || modelFreonOnlyNote);
  return alignNotesWithTotal(next, guide, standaloneTotal, standaloneTotal ? jobTarget : null);
}
