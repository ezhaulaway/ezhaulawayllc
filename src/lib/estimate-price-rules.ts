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
const FREON_PHRASE =
  /\b(?:fridges?|freezers?|refrigerators?|refridgerators?|air condition(?:er|ing)s?(?:\s+units?)?|a\/?c(?:\s+units?)?|window units?)\b/i;
const GENERIC_JUNK =
  /\b(?:boxes|box|bags|bag|furniture|couches|couch|sofas|sofa|tables|table|mattresses|mattress|debris|chairs|chair|beds?|dressers|dresser|grills|grill|bbq|tvs?|loveseats|loveseat|recliners|recliner|sectionals|sectional|washers|washer|dryers|dryer|treadmills|treadmill|pianos|piano|hot tubs|hot tub|water heaters|water heater|pallets|pallet|nightstands|nightstand|night stands|night stand|microwaves|microwave|stoves?|desks?|trash|junk)\b/i;
const SIZE_TAIL =
  /\b(?:small|large|standard|full|each|starting|mini|seat|seats|person|twin|queen|king|cal|xl|flat|rate|\d+)\b/gi;
const PROTECTED_NOTE = /freon|refrigerant|discount|per unit|curbside/i;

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

function mentionsFreonAppliance(text: string): boolean {
  const value = customerText(text);
  return Boolean(value) && (FREON_PHRASE.test(value) || isFreonApplianceLabel(value));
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
  return mentionsFreonAppliance(description);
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

function wholeMoneyPattern(amount: number): RegExp {
  const formatted = formatMoney(amount).slice(1);
  const raw = String(amount);
  const figures = formatted === raw ? escapeRegExp(raw) : `${escapeRegExp(formatted)}|${escapeRegExp(raw)}`;
  // Match $85 or $85.00, but not the start of a range such as $85-$100. A trailing comma is fine.
  return new RegExp(`(?<![\\d,])\\$(?:${figures})(?:\\.00)?(?!\\d|\\.\\d|,\\d{3}|\\s*[-–]\\s*\\$?\\d)`);
}

function protectedNote(item: string, note: string): boolean {
  const feeInItem = /\bfees?\b/i.test(item);
  const separateFeeLine = /^\s*(?:[a-z]+\s+)?fees?\s*:/i.test(note) && !/^pickup fee\s*:/i.test(note);
  return (
    isAddOnOrUnitPrice(item) ||
    isFreonApplianceLabel(item) ||
    /add-on|box spring|sleeper couch add-on|per bag|pallet|leaf bag/i.test(`${item} ${note}`) ||
    PROTECTED_NOTE.test(`${item} ${note}`) ||
    feeInItem ||
    separateFeeLine
  );
}

/** Keep add-on, fee, and Freon lines. Raise only this item's listed price on a one-item job. */
export function sanitizeSpecialItemNote(
  item: string,
  note: string,
  guide: PriceGuide,
  job: { singleItemJob?: boolean } = {},
): string {
  if (protectedNote(item, note) || !job.singleItemJob) return note;

  const listed = listedAmount(guide, item);
  if (listed == null || listed >= guide.minimum) return note;

  const listedMoney = wholeMoneyPattern(listed);
  if (!listedMoney.test(note)) return note;
  return note.replace(listedMoney, `${formatMoney(guide.minimum)} minimum pickup`);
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
