import type { EstimateJobDetails } from "@/lib/estimate-job";
import {
  formatMoney,
  freonAmount,
  freonApplianceSoloAmount,
  isAddOnOrUnitPrice,
  isFreonApplianceItem,
  type PriceGuide,
} from "@/lib/price-guide";

export type EstimatePriceView = {
  price_low: number;
  price_high: number;
  summary: string;
  items_identified: string[];
  special_items: { item: string; note: string }[];
  only_freon_appliances?: boolean;
};

const FREON_PHRASE = /\b(?:fridge|freezer|refrigerator|air conditioner|ac unit|ac)s?\b/gi;
const APPLIANCE_DESCRIPTOR =
  /\b(?:white|black|stainless|steel|chest|window|french|door|side|mini|garage|upright|apartment|compact|large|small|double|single|top|bottom|old|full|size)\b/gi;
const FILLER =
  /\b(?:just|only|need|needs|my|the|a|an|old|one|two|three|four|2|3|4|pickup|pick|up|haul|remove|removal|please|gone|unit|units|alone|by|itself|and|plus|with|for|to|of|in|on|from|at|curb|curbside|inside|stairs|stair|ground|floor|carry|long|access)\b/gi;
const GENERATED_LINE =
  /^(?:no written description\b.*|estimate from the photos\b.*|access:.*|pickup:.*|material:.*|mattress:.*|freon appliance:.*)$/i;

function customerText(description: string): string {
  return description
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line && !GENERATED_LINE.test(line))
    .join(" ");
}

function leftoverItemWords(text: string): string {
  return text
    .toLowerCase()
    .replace(FREON_PHRASE, " ")
    .replace(APPLIANCE_DESCRIPTOR, " ")
    .replace(FILLER, " ")
    .replace(/[^a-z0-9]+/gi, " ")
    .trim();
}

function isFreonApplianceLabel(label: string): boolean {
  const freon = isFreonApplianceItem(label) || /\bac\b/i.test(label);
  return freon && leftoverItemWords(label).length === 0;
}

function mentionsOtherItems(text: string): boolean {
  return leftoverItemWords(customerText(text)).length > 0;
}

function countWord(text: string): number | null {
  if (/\b(?:two|2)\b/i.test(text)) return 2;
  if (/\b(?:three|3)\b/i.test(text)) return 3;
  if (/\b(?:four|4)\b/i.test(text)) return 4;
  return null;
}

/**
 * Freon-only only when every named item is a fridge, freezer, or AC.
 * Uses the customer's own description and quick-picks, not the composed
 * estimator text. "White refrigerator" counts. "fridge and table" does not.
 */
export function isFreonOnlyJob(
  description: string,
  details: EstimateJobDetails | undefined,
  items: string[],
  modelFlag?: boolean,
): boolean {
  if (modelFlag === false) return false;
  if (details?.mattress) return false;
  if (details?.material === "wood" || details?.material === "heavy") return false;

  const named = items.map((item) => item.trim()).filter(Boolean);
  if (named.some((item) => !isFreonApplianceLabel(item))) return false;
  if (mentionsOtherItems(description)) return false;

  const picked = Boolean(details?.freonAppliance);
  const text = customerText(description);
  FREON_PHRASE.lastIndex = 0;
  const mentioned = named.length > 0 || FREON_PHRASE.test(text);
  FREON_PHRASE.lastIndex = 0;
  return picked || mentioned;
}

function freonUnitCount(description: string, items: string[]): number {
  const namedCount = items
    .map((item) => item.trim())
    .filter(Boolean)
    .filter((item) => isFreonApplianceLabel(item)).length;
  const text = customerText(description);
  const matches = text.match(FREON_PHRASE);
  FREON_PHRASE.lastIndex = 0;
  const phrases = matches?.length ?? 0;
  const counted = countWord(text);
  const textCount = counted != null && phrases <= 1 ? counted : phrases;
  return Math.max(namedCount, textCount);
}

function itemWords(text: string): string[] {
  return leftoverItemWords(text).split(/\s+/).filter(Boolean);
}

function isSingleItemJob(description: string, items: string[]): boolean {
  const named = items.map((item) => item.trim()).filter(Boolean);
  if (named.length > 1) return false;
  const text = customerText(description);
  if (/\b(?:[2-9]|two|three|four|several|couple)\b/i.test(`${text} ${named.join(" ")}`)) {
    return false;
  }
  if (named.length === 1) {
    const listed = new Set(itemWords(named[0] ?? ""));
    const described = itemWords(text);
    if (described.some((word) => !listed.has(word))) return false;
    return true;
  }
  const parts = text
    .split(/\band\b|\bplus\b|,/i)
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length <= 1;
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

function quotesStandaloneAppliancePrice(note: string, guide: PriceGuide): boolean {
  if (/volume|freon fee|priced with the load/i.test(note)) return false;
  const own = standaloneAppliancePrices(guide);
  return [...note.matchAll(/\$\d[\d,]*/g)].some((match) =>
    own.has(Number(match[0].replace(/[$,]/g, ""))),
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
  if (isFreonApplianceItem(item)) {
    if (job.freonOnly && solo != null) {
      const target = job.curbsideTarget ?? solo;
      if (target !== solo && /curbside|curb|discount/i.test(note) && /\$50\b/.test(note)) {
        return note;
      }
      const own = standaloneAppliancePrices(guide);
      return note.replace(/\$\d[\d,]*/g, (amount) => {
        const value = Number(amount.replace(/[$,]/g, ""));
        if (freon != null && value === freon) return amount;
        if (value === target) return amount;
        if (own.has(value)) return formatMoney(target);
        return amount;
      });
    }
    if (quotesStandaloneAppliancePrice(note, guide)) return mixedFreonNote(item, guide);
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

export function applyEstimatePriceRules<T extends EstimatePriceView>(
  estimate: T,
  guide: PriceGuide,
  context: { description: string; details?: EstimateJobDetails },
): T {
  const freonOnly = isFreonOnlyJob(
    context.description,
    context.details,
    estimate.items_identified,
    estimate.only_freon_appliances,
  );
  const singleItemJob = isSingleItemJob(context.description, estimate.items_identified);
  const solo = freonApplianceSoloAmount(guide);
  const freon = freonAmount(guide);
  const units = Math.max(1, freonUnitCount(context.description, estimate.items_identified));
  const curbside =
    context.details?.placement === "curbside" ||
    /\bcurbside\b/i.test(customerText(context.description))
      ? (curbsideAmount(guide) ?? 0)
      : 0;
  const unitTarget = solo == null ? null : solo;
  const jobTarget =
    unitTarget == null ? null : Math.max(guide.minimum, unitTarget * units - curbside);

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
        (price === solo || (freon != null && price === guide.minimum + freon)) &&
        price !== jobTarget
      ) {
        return jobTarget;
      }
      return price;
    };
    next.price_low = correct(next.price_low);
    next.price_high = Math.max(next.price_low, correct(next.price_high));
  }

  return next;
}
