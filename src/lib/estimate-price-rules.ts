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

const OTHER_JOB =
  /\b(couch|sofa|mattress|washer|dryer|dresser|tv|television|box(?:es)?|garage|basement|clean-?out|yard|concrete|dirt|hot tub|piano|recliner|loveseat|sectional)\b/i;
const FREON_WORD = /\b(fridge|freezer|refrigerator|air conditioner|ac unit|\bac\b)\b/i;

export function isFreonOnlyJob(
  description: string,
  details: EstimateJobDetails | undefined,
  items: string[],
): boolean {
  const text = `${description} ${items.join(" ")}`;
  const picked = Boolean(details?.freonAppliance);
  if (!picked && !FREON_WORD.test(text)) return false;
  if (details?.mattress) return false;
  if (details?.material === "wood" || details?.material === "heavy") return false;
  if (OTHER_JOB.test(text) && !/\b(only|just)\b/i.test(text)) return false;
  return true;
}

function listedAmount(guide: PriceGuide, itemName: string): number | null {
  const match = guide.specialty.find(
    (entry) =>
      entry.item.toLowerCase() === itemName.toLowerCase() ||
      itemName.toLowerCase().includes(entry.item.toLowerCase()),
  );
  return match?.amount ?? null;
}

/** Keep add-on and unit prices. Raise a standalone item note that quotes under the job minimum. */
export function sanitizeSpecialItemNote(
  item: string,
  note: string,
  guide: PriceGuide,
  freonOnly = false,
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
    // A fridge, freezer, or AC in a bigger job is volume plus the Freon fee.
    // Only a Freon-only pickup uses the standalone $200 price.
    if (!freonOnly || solo == null) return note;
    return note.replace(/\$\d[\d,]*/g, (amount) => {
      const value = Number(amount.replace(/[$,]/g, ""));
      if (freon != null && value === freon) return amount;
      if (value === guide.minimum || value < solo) return formatMoney(solo);
      return amount;
    });
  }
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
  const freonOnly = isFreonOnlyJob(context.description, context.details, estimate.items_identified);
  const next: T = {
    ...estimate,
    special_items: estimate.special_items.map((entry) => ({
      item: entry.item,
      note: sanitizeSpecialItemNote(entry.item, entry.note, guide, freonOnly),
    })),
  };

  const floor = guide.minimum;
  next.price_low = Math.max(floor, Math.round(next.price_low));
  next.price_high = Math.max(next.price_low, Math.round(next.price_high));

  const solo = freonApplianceSoloAmount(guide);
  const freon = freonAmount(guide);
  if (solo != null && freonOnly) {
    const doubled = freon == null ? null : solo + freon;
    const oldStandalonePlusFreon = freon == null ? null : guide.minimum + freon;
    const correct = (price: number) => {
      if (price < solo) return solo;
      if (doubled != null && price === doubled) return solo;
      if (oldStandalonePlusFreon != null && price === oldStandalonePlusFreon) return solo;
      if (price === guide.minimum) return solo;
      return price;
    };
    next.price_low = correct(next.price_low);
    next.price_high = Math.max(next.price_low, correct(next.price_high));
  }

  return next;
}
