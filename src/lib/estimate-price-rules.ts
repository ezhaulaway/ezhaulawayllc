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
};

const FREON_PHRASE = /\b(?:fridge|freezer|refrigerator|air conditioner|ac unit|ac)s?\b/gi;
const FILLER =
  /\b(?:just|only|need|needs|my|the|a|an|old|one|two|pickup|pick|up|haul|remove|removal|please|gone|unit|units|full|size|alone|by|itself|and|plus|with|for|to|of|in|on|from|at|curb|curbside|inside|stairs|stair|ground|floor|carry|long|access)\b/gi;

function leftoverItemWords(text: string): string {
  return text
    .replace(FREON_PHRASE, " ")
    .replace(FILLER, " ")
    .replace(/[^a-z0-9]+/gi, " ")
    .trim();
}

function isFreonApplianceLabel(label: string): boolean {
  return isFreonApplianceItem(label) && leftoverItemWords(label).length === 0;
}

function mentionsOtherItems(text: string): boolean {
  return leftoverItemWords(text).length > 0;
}

/**
 * Freon-only only when every named item is a fridge, freezer, or AC.
 * "fridge and table", "just need my couch and fridge", and a photo estimate
 * that names a dining table are mixed loads.
 */
export function isFreonOnlyJob(
  description: string,
  details: EstimateJobDetails | undefined,
  items: string[],
  summary = "",
): boolean {
  if (details?.mattress) return false;
  if (details?.material === "wood" || details?.material === "heavy") return false;

  const named = items.map((item) => item.trim()).filter(Boolean);
  if (named.some((item) => !isFreonApplianceLabel(item))) return false;
  if (mentionsOtherItems(`${description} ${summary}`)) return false;

  const picked = Boolean(details?.freonAppliance);
  const mentioned = named.length > 0 || FREON_PHRASE.test(`${description} ${summary}`);
  FREON_PHRASE.lastIndex = 0;
  return picked || mentioned;
}

function freonUnitCount(description: string, items: string[], summary: string): number {
  const named = items.map((item) => item.trim()).filter(Boolean);
  if (named.length > 0) return named.filter((item) => isFreonApplianceLabel(item)).length;
  const text = `${description} ${summary}`;
  const matches = text.match(FREON_PHRASE);
  FREON_PHRASE.lastIndex = 0;
  return matches?.length ?? 0;
}

function isSingleItemJob(description: string, items: string[], summary: string): boolean {
  const named = items.map((item) => item.trim()).filter(Boolean);
  if (named.length > 1) return false;
  if (
    /\b(?:[2-9]|two|three|four|several|couple)\b/i.test(
      `${description} ${summary} ${named.join(" ")}`,
    )
  ) {
    return false;
  }
  if (named.length === 1)
    return !mentionsOtherItems(description) || leftoverItemWords(named[0] ?? "").length > 0;
  const text = `${description} ${summary}`;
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

function applianceOwnPrices(guide: PriceGuide): Set<number> {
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

function mixedFreonPhrase(guide: PriceGuide): string {
  const freon = freonAmount(guide);
  return freon == null
    ? "priced by volume plus the Freon fee per unit"
    : `priced by volume plus ${formatMoney(freon)} Freon per unit`;
}

/** Keep add-on and unit prices. Rewrite a note only for the rule that applies to this job. */
export function sanitizeSpecialItemNote(
  item: string,
  note: string,
  guide: PriceGuide,
  job: { freonOnly?: boolean; singleItemJob?: boolean } = {},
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
      const own = applianceOwnPrices(guide);
      return note.replace(/\$\d[\d,]*/g, (amount) => {
        const value = Number(amount.replace(/[$,]/g, ""));
        if (freon != null && value === freon) return amount;
        if (own.has(value) && value !== solo) return formatMoney(solo);
        return amount;
      });
    }
    // Mixed load: do not leave a standalone fridge price on the note.
    const own = applianceOwnPrices(guide);
    return note.replace(/\$\d[\d,]*/g, (amount) => {
      const value = Number(amount.replace(/[$,]/g, ""));
      if (freon != null && value === freon) return amount;
      if (own.has(value)) return mixedFreonPhrase(guide);
      return amount;
    });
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
    estimate.summary,
  );
  const singleItemJob = isSingleItemJob(
    context.description,
    estimate.items_identified,
    estimate.summary,
  );
  const next: T = {
    ...estimate,
    special_items: estimate.special_items.map((entry) => ({
      item: entry.item,
      note: sanitizeSpecialItemNote(entry.item, entry.note, guide, { freonOnly, singleItemJob }),
    })),
  };

  const floor = guide.minimum;
  next.price_low = Math.max(floor, Math.round(next.price_low));
  next.price_high = Math.max(next.price_low, Math.round(next.price_high));

  const solo = freonApplianceSoloAmount(guide);
  const freon = freonAmount(guide);
  const units = freonUnitCount(context.description, estimate.items_identified, estimate.summary);
  if (solo != null && freonOnly && units <= 1) {
    const curbside =
      context.details?.placement === "curbside" || /\bcurbside\b/i.test(context.description)
        ? (curbsideAmount(guide) ?? 0)
        : 0;
    const target = Math.max(floor, solo - curbside);
    const wrongTotals = new Set<number>([guide.minimum, solo]);
    if (freon != null) {
      wrongTotals.add(solo + freon);
      wrongTotals.add(guide.minimum + freon);
    }
    const correct = (price: number) => {
      if (price < target) return target;
      if (curbside > 0 && price === solo) return target;
      if (wrongTotals.has(price) && price !== target) return target;
      return price;
    };
    next.price_low = correct(next.price_low);
    next.price_high = Math.max(next.price_low, correct(next.price_high));
  }

  return next;
}
