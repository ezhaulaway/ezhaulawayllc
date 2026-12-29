import type { EstimateJobDetails } from "@/lib/estimate-job";
import {
  formatMoney,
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

const GENERATED_LINE =
  /^(?:no written description\b.*|estimate from the photos\b.*|access:.*|pickup:.*|material:.*|mattress:.*|freon appliance:.*)$/i;
const GENERIC_JUNK =
  /\b(?:boxes|box|bags|bag|furniture|couches|couch|sofas|sofa|tables|table|mattresses|mattress|debris|chairs|chair|beds?|dressers|dresser|grills|grill|bbq|tvs?|loveseats|loveseat|recliners|recliner|sectionals|sectional|washers|washer|dryers|dryer|treadmills|treadmill|pianos|piano|hot tubs|hot tub|water heaters|water heater|pallets|pallet|nightstands|nightstand|night stands|night stand|trash|junk)\b/i;
const SIZE_TAIL =
  /\b(?:small|large|standard|full|each|starting|mini|seat|seats|person|twin|queen|king|cal|xl|flat|rate|\d+)\b/gi;

function customerText(description: string): string {
  return description
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line && !GENERATED_LINE.test(line))
    .join(" ");
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function phrasePattern(phrase: string): RegExp {
  const parts = phrase.trim().split(/\s+/).map(escapeRegExp);
  const last = parts.pop() ?? "";
  const plural = /ss$/i.test(last) ? `${last}(?:es)?` : last.endsWith("s") ? last : `${last}s?`;
  return new RegExp(`\\b${[...parts, plural].join("\\s+")}\\b`, "i");
}

function cleanCatalogName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .replace(/[^a-z0-9/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function catalogEntries(guide: PriceGuide): { id: string; phrases: string[] }[] {
  return guide.specialty
    .filter((entry) => !isFreonApplianceItem(entry.item) && !isAddOnOrUnitPrice(entry.item))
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

function matchedCatalogIds(text: string, guide: PriceGuide): string[] {
  const value = customerText(text);
  if (!value) return [];
  return catalogEntries(guide)
    .filter((entry) => entry.phrases.some((phrase) => phrasePattern(phrase).test(value)))
    .map((entry) => entry.id);
}

function matchedGenericItems(text: string, guide: PriceGuide): string[] {
  const value = customerText(text).toLowerCase();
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

function namedHaulableItems(description: string, items: string[], guide: PriceGuide): string[] {
  const found = new Set<string>();
  const consider = (text: string) => {
    for (const id of matchedCatalogIds(text, guide)) found.add(id);
    for (const word of matchedGenericItems(text, guide)) found.add(word);
  };
  consider(description);
  for (const item of items) consider(item);
  return [...found];
}

function isSingleItemJob(
  description: string,
  items: string[],
  guide: PriceGuide,
  details: EstimateJobDetails | undefined,
): boolean {
  if (details?.mattress || details?.material === "wood" || details?.material === "heavy") {
    return false;
  }
  const named = items.map((item) => item.trim()).filter(Boolean);
  if (named.length > 1) return false;
  const text = customerText(description);
  if (/\b(?:[2-9]|two|three|four|several|couple)\b/i.test(text)) return false;
  const others = namedHaulableItems(description, named, guide);
  if (others.length > 1) return false;
  if (named.length === 1) return true;
  return others.length <= 1;
}

function listedAmount(guide: PriceGuide, itemName: string): number | null {
  const match = guide.specialty.find(
    (entry) =>
      entry.item.toLowerCase() === itemName.toLowerCase() ||
      itemName.toLowerCase().includes(entry.item.toLowerCase()),
  );
  return match?.amount ?? null;
}

/** Keep add-on and unit prices. Raise a note only when that item is the whole job. */
export function sanitizeSpecialItemNote(
  item: string,
  note: string,
  guide: PriceGuide,
  job: { singleItemJob?: boolean } = {},
): string {
  if (
    isAddOnOrUnitPrice(item) ||
    isFreonApplianceItem(item) ||
    /add-on|box spring|per bag|pallet|leaf bag/i.test(`${item} ${note}`)
  ) {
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
  const singleItemJob = isSingleItemJob(
    context.description,
    estimate.items_identified,
    guide,
    context.details,
  );
  const next: T = {
    ...estimate,
    special_items: estimate.special_items.map((entry) => ({
      item: entry.item,
      note: sanitizeSpecialItemNote(entry.item, entry.note, guide, { singleItemJob }),
    })),
  };
  const floor = guide.minimum;
  next.price_low = Math.max(floor, Math.round(next.price_low));
  next.price_high = Math.max(next.price_low, Math.round(next.price_high));
  return next;
}
