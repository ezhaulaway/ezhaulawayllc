import snapshotJson from "../content/price-snapshot.json";

/**
 * Prices come from the EZ Crew public feed. This module turns one feed payload
 * into the guide used for a request, and turns [[tokens]] into that guide's wording.
 * Item lookups are exact catalog keys. A missing item or a bad feed never
 * substitutes an older hand-written price.
 */

export const QUOTE_ONLY = "call or text for a quote";
export const PRICE_SOURCE = "https://ezhaulawaycrew.lovable.app/api/public/pricing";

/**
 * The free TV/computer removal was a fall promo and has ended (Ben, Nov 26, 2026).
 * A TV-only trip is the minimum. Until the crew feed drops its $0 discount row,
 * the site hides it so no page or estimate offers it.
 */
export function isRetiredDiscount(discount: { label: string }): boolean {
  return /tv|computer/i.test(discount.label);
}

/**
 * Ben, Dec 28, 2026: a fridge, freezer, or AC picked up by itself is $200 and
 * that price includes Freon. The crew feed still lists the fridge at $150, so
 * the website raises that standalone price until the feed matches.
 */
export const FREON_APPLIANCE_SOLO_PRICE = 200;

export function isFreonApplianceItem(name: string): boolean {
  return /fridge|freezer|refrigerator|\ba\/?c(?:\s+unit)?\b|air condition(?:er|ing)|window unit/i.test(
    name,
  );
}

export function isFridgeFreezerItem(name: string): boolean {
  return /fridge|freezer|refrigerator/i.test(name);
}

export function isAcItem(name: string): boolean {
  return /\ba\/?c(?:\s+unit)?\b|air condition(?:er|ing)|window unit/i.test(name);
}

/** Add-ons and per-unit debris prices stay at the catalog amount. */
export function isAddOnOrUnitPrice(name: string): boolean {
  return /add-on|box spring|pallet|leaf bag|debris bags/i.test(name);
}

/** Ben, Dec 30, 2026: sleeper couches add this fee on top of the volume price. */
export const SLEEPER_COUCH_ADD_ON_ID = "sleeper-couch-add-on-each-5";

const RETIRED_COUCH_FEED_ITEMS = new Set([
  "Couch small (2-3 seat)",
  "Sleeper Couch",
  "Sectional couch large (6+ seats)",
]);

/** Old flat couch rows must not come back from a stale snapshot or a mixed feed. */
export function isRetiredCouchItem(name: string): boolean {
  return RETIRED_COUCH_FEED_ITEMS.has(name.trim());
}

export function isSleeperAddOn(adjustment: { id: string; label: string }): boolean {
  return (
    adjustment.id === SLEEPER_COUCH_ADD_ON_ID || /sleeper couch add-on/i.test(adjustment.label)
  );
}

export function sleeperAddOnAmount(guide: PriceGuide): number | null {
  return (
    guide.adjustments.find((adjustment) => isSleeperAddOn(adjustment))?.amountNumber ?? null
  );
}

/**
 * Couches, sofas, and sectionals use whole-yard volume with the job minimum as
 * the floor. A sleeper adds the published add-on after that floor.
 */
export function sleeperCouchAmount(guide: PriceGuide, yards: number): number | null {
  const volume = yardAmount(guide, yards);
  const addOn = sleeperAddOnAmount(guide);
  if (volume == null || addOn == null) return null;
  return volume + addOn;
}

export function couchVolumePhrase(guide: PriceGuide): string {
  return `priced by volume at ${formatMoney(guide.pricePerCubicYard)} per cubic yard, rounded to whole yards, with the ${formatMoney(guide.minimum)} minimum as a floor`;
}

export function sleeperCouchPhrase(guide: PriceGuide): string {
  const addOn = sleeperAddOnAmount(guide);
  const base = couchVolumePhrase(guide);
  if (addOn == null) return base;
  return `${base}, plus ${formatMoney(addOn)} for each sleeper couch`;
}

export function freonAmount(guide: PriceGuide): number | null {
  return guide.adjustments.find((adjustment) => adjustment.id === "freon")?.amountNumber ?? null;
}

export function freonApplianceSoloAmount(guide: PriceGuide): number | null {
  const fridge = guide.specialty.find((item) => isFridgeFreezerItem(item.item));
  if (fridge?.amount != null) return fridge.amount;
  const ac = guide.specialty.find((item) => isAcItem(item.item));
  return ac?.amount ?? null;
}

/** Display price for a specialty row. Fridge, freezer, and AC already carry the standalone rule. */
export function specialtyPickupPrice(guide: PriceGuide, item: SpecialtyItem, unit?: PriceUnit): string {
  void guide;
  return formatItemPrice(item, unit);
}

function applyWebsitePriceRules(specialty: SpecialtyItem[]): SpecialtyItem[] {
  const next = specialty.map((item) => {
    if (!isFridgeFreezerItem(item.item) || item.amount == null) return item;
    if (item.amount >= FREON_APPLIANCE_SOLO_PRICE) return item;
    return {
      ...item,
      amount: FREON_APPLIANCE_SOLO_PRICE,
      price: formatMoney(FREON_APPLIANCE_SOLO_PRICE),
    };
  });
  const solo =
    next.find((item) => isFridgeFreezerItem(item.item))?.amount ?? FREON_APPLIANCE_SOLO_PRICE;
  if (!next.some((item) => isAcItem(item.item))) {
    next.push({ item: "AC unit", amount: solo, price: formatMoney(solo) });
  }
  return next;
}

export type PriceUnit = "each" | "flat rate" | "starting at";

/** Content tokens such as [[item:mattress-twin]] map to one exact feed item name. */
export const ITEM_CATALOG: Record<string, { feedItem: string; unit?: PriceUnit }> = {
  "mattress-twin": { feedItem: "Mattress — twin / twin XL" },
  "mattress-full": { feedItem: "Mattress — full" },
  "mattress-queen": { feedItem: "Mattress — queen" },
  "mattress-king": { feedItem: "Mattress — king / cal king" },
  "box-spring": { feedItem: "Box spring (add-on)" },
  "fridge-full": { feedItem: "Fridge / Freezer (full size)" },
  "washer-dryer": { feedItem: "Washer / dryer (each)", unit: "each" },
  "water-heater": { feedItem: "Water heater" },
  dresser: { feedItem: "Dresser" },
  treadmill: { feedItem: "Treadmill" },
  piano: { feedItem: "Piano (starting)", unit: "starting at" },
  tv: { feedItem: "TV / monitor" },
  bbq: { feedItem: "BBQ grill" },
  recliner: { feedItem: "Recliner/loveseat" },
  "hot-tub-small": { feedItem: "Hot tub — small (2–3 person), flat rate", unit: "flat rate" },
  "hot-tub-standard": { feedItem: "Hot tub — standard (4–6 person), flat rate", unit: "flat rate" },
  "hot-tub-large": {
    feedItem: "Hot tub — large (7+ person / swim spa), flat rate",
    unit: "flat rate",
  },
};

export type LoadLevel = {
  eighths: number;
  label: string;
  shortLabel: string;
  volume: string;
  price: number;
};

export type SpecialtyItem = {
  item: string;
  /** Numeric amount when the feed published a single number. */
  amount: number | null;
  /** Wording taken from the feed, before a catalog unit is added for prose. */
  price: string;
};

export type Adjustment = {
  id: string;
  label: string;
  amount: string;
  amountNumber: number | null;
};

export type Discount = {
  id: string;
  label: string;
  amount: string;
  amountNumber: number | null;
};

export type PriceGuide = {
  minimum: number;
  laborRate: number;
  /** Dollars per whole cubic yard. Volume jobs use this with the minimum. */
  pricePerCubicYard: number;
  loads: LoadLevel[];
  adjustments: Adjustment[];
  discounts: Discount[];
  specialty: SpecialtyItem[];
  live: boolean;
  version: string;
  source: "ez-crew" | "snapshot";
};

/** Standard dump-trailer capacity used as a visual size reference, not a price unit. */
export const TRAILER_CUBIC_YARDS = 14;
/**
 * [[heavy:min]] stays the price of 2 cubic yards of heavy material.
 * PR #84 uses that token for the 2-yard price. It is not a minimum.
 */
export const HEAVY_MINIMUM_YARDS = 2;
/** Legacy trailer-eighth tokens map onto these whole-yard volumes. */
const EIGHTHS_TO_YARDS = [2, 2, 4, 6, 7, 9, 11, 13, 14] as const;

export type TravelFee = {
  amount: number;
  miles: number | null;
  label: string;
};

const SHORT = ["Min", "⅛", "¼", "⅜", "½", "⅝", "¾", "⅞", "Full"];

/** Longest fraction first so "1/8" is not taken from a longer mark. */
const FRACTIONS: ReadonlyArray<readonly [string, number]> = [
  ["7/8", 7],
  ["⅞", 7],
  ["5/8", 5],
  ["⅝", 5],
  ["3/8", 3],
  ["⅜", 3],
  ["3/4", 6],
  ["¾", 6],
  ["1/2", 4],
  ["½", 4],
  ["1/4", 2],
  ["¼", 2],
  ["1/8", 1],
  ["⅛", 1],
];

export function formatMoney(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

/**
 * The public pricing API still labels a 2 yd³ heavy minimum. Show the Dec 26
 * rule instead, and leave a later API label alone once that phrase is gone.
 */
export function displayAdjustmentLabel(label: string): string {
  if (!/heavy materials/i.test(label)) return label;
  return label
    .replace(/,?\s*2\s*(?:yd³|yd3|cubic yards?|yards?)\s*minimum/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+,/g, ",")
    .replace(/,\s*,/g, ",")
    .trim();
}

/** Military is a flat dollar amount off. */
export function formatDiscount(discount: Discount): { label: string; amount: string | null } {
  const label = discount.label;
  if (/military/i.test(label) && discount.amountNumber != null) {
    return { label, amount: `${formatMoney(discount.amountNumber)} off` };
  }
  return {
    label,
    amount: discount.amountNumber != null ? formatMoney(discount.amountNumber) : discount.amount,
  };
}

function finiteNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && /^\$?\d+(\.\d+)?$/.test(value.trim())) {
    const n = Number(value.trim().replace("$", ""));
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function moneyText(value: unknown): { amount: number | null; text: string } | null {
  const n = finiteNumber(value);
  if (n != null && n >= 0) return { amount: n, text: formatMoney(n) };
  if (typeof value === "string" && value.trim())
    return { amount: null, text: value.trim().slice(0, 80) };
  return null;
}

function eighthsFromLabel(label: string): number | null {
  const lower = label.toLowerCase();
  if (lower.includes("min") || lower.includes("small")) return 0;
  for (const [mark, eighths] of FRACTIONS) {
    if (label.includes(mark)) return eighths;
  }
  if (lower.includes("full")) return 8;
  return null;
}

function versionFor(raw: Record<string, unknown>, body: unknown): string {
  if (typeof raw["updatedAt"] === "string" && raw["updatedAt"].trim())
    return raw["updatedAt"].trim();
  const serialized = JSON.stringify(body);
  let hash = 0;
  for (let i = 0; i < serialized.length; i++)
    hash = (Math.imul(31, hash) + serialized.charCodeAt(i)) | 0;
  return `guide-${(hash >>> 0).toString(16)}`;
}

/**
 * Accept a feed payload only when its own fields identify each load.
 * Array position is never used as a price. A partial or contradictory payload
 * is rejected so the caller can keep a single earlier guide.
 */
function parseLoads(rawLoads: unknown): LoadLevel[] | null {
  if (!Array.isArray(rawLoads) || rawLoads.length === 0) return null;
  const loads: LoadLevel[] = [];
  for (const entry of rawLoads) {
    if (!entry || typeof entry !== "object") return null;
    const load = entry as Record<string, unknown>;
    const label = String(load["label"] ?? "")
      .trim()
      .slice(0, 80);
    const price = finiteNumber(load["price"]);
    const explicit = finiteNumber(load["eighths"]);
    const eighths =
      explicit != null && explicit >= 0 && explicit <= 8 && Number.isInteger(explicit)
        ? explicit
        : eighthsFromLabel(label);
    if (!label || price == null || price <= 0 || eighths == null) return null;
    if (loads.some((existing) => existing.eighths === eighths)) return null;
    const short = String(load["shortLabel"] ?? "")
      .trim()
      .slice(0, 12);
    loads.push({
      eighths,
      label,
      shortLabel: short || SHORT[eighths] || String(eighths),
      volume: String(load["volume"] ?? "")
        .trim()
        .slice(0, 40),
      price,
    });
  }
  loads.sort((a, b) => a.eighths - b.eighths);
  return loads;
}

function rateFromLoads(loads: LoadLevel[]): number | null {
  const full = loads.find((load) => load.eighths === 8);
  if (!full || full.price <= 0) return null;
  const rate = full.price / TRAILER_CUBIC_YARDS;
  return Number.isInteger(rate) && rate > 0 ? rate : null;
}

/** Compatibility ladder so [[load:N]] still resolves when the feed only sends a per-yard rate. */
function loadsFromRate(minimum: number, rate: number): LoadLevel[] {
  return EIGHTHS_TO_YARDS.map((yards, eighths) => ({
    eighths,
    label: eighths === 0 ? "Minimum / small load" : `${yards} cubic yards`,
    shortLabel: SHORT[eighths] || String(eighths),
    volume: eighths === 0 ? "1-2 yd³" : `${yards} yd³`,
    price: Math.max(minimum, yards * rate),
  }));
}

export function normalizeFeed(
  raw: unknown,
  meta: { live: boolean; source: PriceGuide["source"] },
): PriceGuide | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const minimum = finiteNumber(record["minimum"]);
  const laborRate = finiteNumber(record["laborRate"]);
  if (minimum == null || minimum <= 0 || laborRate == null || laborRate <= 0) return null;

  const parsedLoads = parseLoads(record["loads"]);
  const explicitRate = finiteNumber(record["pricePerCubicYard"]);
  const pricePerCubicYard =
    explicitRate != null && explicitRate > 0
      ? explicitRate
      : parsedLoads
        ? rateFromLoads(parsedLoads)
        : null;
  if (pricePerCubicYard == null || pricePerCubicYard <= 0) return null;
  const loads = parsedLoads ?? loadsFromRate(minimum, pricePerCubicYard);

  const specialty: SpecialtyItem[] = [];
  const rawSpecialty = Array.isArray(record["specialty"]) ? record["specialty"] : [];
  for (const entry of rawSpecialty) {
    if (!entry || typeof entry !== "object") return null;
    const item = entry as Record<string, unknown>;
    const name = String(item["item"] ?? "")
      .trim()
      .slice(0, 120);
    const priced = moneyText(item["price"]);
    if (!name || !priced) return null;
    if (specialty.some((existing) => existing.item === name)) return null;
    if (isRetiredCouchItem(name)) continue;
    specialty.push({ item: name, amount: priced.amount, price: priced.text });
  }

  const adjustments = readCharges(record["adjustments"]);
  const discounts = readCharges(record["discounts"])?.filter((discount) => !isRetiredDiscount(discount));
  if (!adjustments || !discounts) return null;

  const pricedSpecialty = applyWebsitePriceRules(specialty);
  const body = {
    minimum,
    laborRate,
    pricePerCubicYard,
    loads,
    adjustments,
    discounts,
    specialty: pricedSpecialty,
  };
  return {
    ...body,
    live: meta.live,
    source: meta.source,
    version: versionFor(record, body),
  };
}

function readCharges(value: unknown): Adjustment[] | null {
  if (value == null) return [];
  if (!Array.isArray(value)) return null;
  const charges: Adjustment[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") return null;
    const charge = entry as Record<string, unknown>;
    const label = String(charge["label"] ?? "")
      .trim()
      .slice(0, 160);
    const id = String(charge["id"] ?? label)
      .trim()
      .slice(0, 80);
    const priced = moneyText(charge["amount"]);
    if (!label || !id || !priced) return null;
    charges.push({
      id,
      label: displayAdjustmentLabel(label),
      amount: priced.text,
      amountNumber: priced.amount,
    });
  }
  return charges;
}

const snapshotGuide = normalizeFeed(snapshotJson, { live: false, source: "snapshot" });
if (!snapshotGuide) throw new Error("Committed EZ Crew price snapshot failed validation");

/** Last known-good feed, generated from the crew app. Cold start and outages use this whole guide. */
export const SNAPSHOT_GUIDE: PriceGuide = snapshotGuide;

export function loadByEighths(guide: PriceGuide, eighths: number): LoadLevel | undefined {
  return guide.loads.find((load) => load.eighths === eighths);
}

export function eighthPrice(guide: PriceGuide, eighths: number): string {
  const load = loadByEighths(guide, eighths);
  if (load) return formatMoney(load.price);
  const yards = EIGHTHS_TO_YARDS[eighths];
  return yards == null ? QUOTE_ONLY : yardPrice(guide, yards);
}

/** Whole cubic yards only. 1-2 yd³ stay at the minimum; 3 yd³ is 3 × the rate. */
export function yardAmount(guide: PriceGuide, yards: number): number | null {
  if (!Number.isInteger(yards) || yards < 1) return null;
  return Math.max(guide.minimum, yards * guide.pricePerCubicYard);
}

export function yardPrice(guide: PriceGuide, yards: number): string {
  const amount = yardAmount(guide, yards);
  return amount == null ? QUOTE_ONLY : formatMoney(amount);
}

export function heavyAmount(guide: PriceGuide): number | null {
  return guide.adjustments.find((adjustment) => adjustment.id === "heavy")?.amountNumber ?? null;
}

export function woodAmount(guide: PriceGuide): number | null {
  return (
    guide.adjustments.find((adjustment) => adjustment.id === "wood-flooring-siding-4")?.amountNumber ??
    null
  );
}

/** Wood, flooring, and siding are priced on their own. The job minimum is still the floor. */
export function woodYardAmount(guide: PriceGuide, yards: number): number | null {
  const rate = woodAmount(guide);
  if (rate == null || !Number.isInteger(yards) || yards < 1) return null;
  return Math.max(guide.minimum, yards * rate);
}

export function woodYardPrice(guide: PriceGuide, yards: number): string {
  const amount = woodYardAmount(guide, yards);
  return amount == null ? QUOTE_ONLY : formatMoney(amount);
}

/**
 * Heavy materials are priced on their own, in whole cubic yards, and never
 * stacked on the regular volume rate. The job minimum is still a floor, so
 * 1 cubic yard of heavy material is the minimum when the heavy rate is lower.
 */
export function heavyYardAmount(guide: PriceGuide, yards: number): number | null {
  const rate = heavyAmount(guide);
  if (rate == null || !Number.isInteger(yards) || yards < 1) return null;
  return Math.max(guide.minimum, yards * rate);
}

export function heavyYardPrice(guide: PriceGuide, yards: number): string {
  const amount = heavyYardAmount(guide, yards);
  return amount == null ? QUOTE_ONLY : formatMoney(amount);
}

/** Price of 2 cubic yards of heavy material. Kept for [[heavy:min]]. */
export function heavyMinAmount(guide: PriceGuide): number | null {
  const rate = heavyAmount(guide);
  return rate == null ? null : rate * HEAVY_MINIMUM_YARDS;
}

export function heavyMinPrice(guide: PriceGuide): string {
  const amount = heavyMinAmount(guide);
  return amount == null ? QUOTE_ONLY : formatMoney(amount);
}

export function travelFee(guide: PriceGuide): TravelFee | null {
  const match = guide.adjustments.find(
    (adjustment) =>
      /distance fee|travel fee/i.test(adjustment.label) && /parker/i.test(adjustment.label),
  );
  if (!match || match.amountNumber == null || match.amountNumber < 0) return null;
  const miles = match.label.match(/(\d+)\s*miles/i);
  return { amount: match.amountNumber, miles: miles ? Number(miles[1]) : null, label: match.label };
}

export function travelPhrase(guide: PriceGuide): string {
  const fee = travelFee(guide);
  if (!fee) return QUOTE_ONLY;
  const money = formatMoney(fee.amount);
  if (fee.miles != null)
    return `a ${money} travel fee for jobs more than ${fee.miles} miles from Parker`;
  return `a ${money} travel fee (${fee.label})`;
}

export function formatItemPrice(item: SpecialtyItem, unit?: PriceUnit): string {
  if (item.amount == null) return item.price || QUOTE_ONLY;
  const money = formatMoney(item.amount);
  if (unit === "starting at") return `starting at ${money}`;
  if (unit === "each") return `${money} each`;
  if (unit === "flat rate") return `${money} flat rate`;
  return money;
}

function specialtyForKey(
  guide: PriceGuide,
  key: string,
): { item: SpecialtyItem; unit?: PriceUnit } | null {
  const entry = ITEM_CATALOG[key];
  if (!entry) return null;
  const item = guide.specialty.find((specialty) => specialty.item === entry.feedItem);
  if (!item) return null;
  return entry.unit ? { item, unit: entry.unit } : { item };
}

function itemPriceForKey(guide: PriceGuide, key: string): string {
  const found = specialtyForKey(guide, key);
  return found ? formatItemPrice(found.item, found.unit) : QUOTE_ONLY;
}

/**
 * Mattresses are priced by size. [[item:mattress]] is the short range phrase
 * built from the twin and king rows, so leftover copy cannot quote one flat price.
 */
export function mattressPricePhrase(guide: PriceGuide): string {
  const twin = itemPriceForKey(guide, "mattress-twin");
  const king = itemPriceForKey(guide, "mattress-king");
  if (twin === QUOTE_ONLY || king === QUOTE_ONLY) return QUOTE_ONLY;
  return `${twin} to ${king} depending on size`;
}

/** Full size list for pages that should name every mattress row. */
export function mattressSizeList(guide: PriceGuide): string {
  const twin = itemPriceForKey(guide, "mattress-twin");
  const full = itemPriceForKey(guide, "mattress-full");
  const queen = itemPriceForKey(guide, "mattress-queen");
  const king = itemPriceForKey(guide, "mattress-king");
  if ([twin, full, queen, king].includes(QUOTE_ONLY)) return QUOTE_ONLY;
  return `twin or twin XL ${twin}, full ${full}, queen ${queen}, and king or California king ${king}`;
}

export function resolveToken(token: string, guide: PriceGuide): string {
  const [kind, ...rest] = token.split(":");
  const arg = rest.join(":").trim();
  if (kind === "min") return formatMoney(guide.minimum);
  if (kind === "labor") return formatMoney(guide.laborRate);
  if (kind === "rate") return formatMoney(guide.pricePerCubicYard);
  if (kind === "travel") return travelPhrase(guide);
  if (kind === "yd") {
    if (!/^\d+$/.test(arg)) return QUOTE_ONLY;
    return yardPrice(guide, Number(arg));
  }
  if (kind === "heavy" && arg === "min") return heavyMinPrice(guide);
  if (kind === "load") {
    if (!/^\d+$/.test(arg)) return QUOTE_ONLY;
    const eighths = Number(arg);
    if (eighths === 0) return formatMoney(guide.minimum);
    const yards = EIGHTHS_TO_YARDS[eighths];
    if (yards != null) return yardPrice(guide, yards);
    return eighthPrice(guide, eighths);
  }
  if (kind === "item") {
    if (arg === "mattress") return mattressPricePhrase(guide);
    // Leftover blog tokens from the old flat couch list. Resolve to the volume
    // rule so a post does not render a raw token or a stale $150 / $250 / $350.
    if (arg === "couch-small" || arg === "sectional-large") return couchVolumePhrase(guide);
    if (arg === "sleeper-couch") return sleeperCouchPhrase(guide);
    const found = specialtyForKey(guide, arg);
    return found ? formatItemPrice(found.item, found.unit) : QUOTE_ONLY;
  }
  if (kind === "adj") {
    const adjustment = guide.adjustments.find((entry) => entry.id === arg);
    if (!adjustment) return QUOTE_ONLY;
    return adjustment.amountNumber != null
      ? formatMoney(adjustment.amountNumber)
      : adjustment.amount;
  }
  return QUOTE_ONLY;
}

export function priceText(value: string, guide: PriceGuide): string {
  if (!value.includes("[[")) return value;
  return value.replace(/\[\[([^\]]+)\]\]/g, (_match, token: string) =>
    resolveToken(token.trim(), guide),
  );
}

export function publicPricing(guide: PriceGuide) {
  return {
    version: guide.version,
    source: guide.source,
    live: guide.live,
    minimum: guide.minimum,
    laborRate: guide.laborRate,
    pricePerCubicYard: guide.pricePerCubicYard,
    loads: guide.loads.map((load) => ({
      eighths: load.eighths,
      label: load.label,
      volume: load.volume,
      price: load.price,
    })),
    adjustments: guide.adjustments.map((adjustment) => ({
      id: adjustment.id,
      label: displayAdjustmentLabel(adjustment.label),
      amount: adjustment.amountNumber ?? adjustment.amount,
    })),
    discounts: guide.discounts.map((discount) => {
      const shown = formatDiscount(discount);
      return {
        id: discount.id,
        label: shown.label,
        amount: shown.amount ?? discount.amountNumber ?? discount.amount,
      };
    }),
    specialty: guide.specialty.map((item) => ({
      item: item.item,
      price: item.amount ?? item.price,
    })),
    travel: travelFee(guide),
  };
}

export function buildEstimatorInstructions(
  guide: PriceGuide,
  extras: { city?: string } = {},
): string {
  const yards = Array.from({ length: TRAILER_CUBIC_YARDS }, (_, index) => index + 1)
    .map((count) => `- ${count} cubic yard${count === 1 ? "" : "s"}: ${yardPrice(guide, count)}`)
    .join("\n");
  const specialty = guide.specialty
    .map((item) => {
      const entry = Object.values(ITEM_CATALOG).find((catalog) => catalog.feedItem === item.item);
      if (isAddOnOrUnitPrice(item.item)) {
        return `${item.item}: ${formatItemPrice(item, entry?.unit)} (add-on or unit price; a job that is only this is still the ${formatMoney(guide.minimum)} minimum)`;
      }
      if (isFreonApplianceItem(item.item)) {
        return `${item.item}: ${formatItemPrice(item, entry?.unit)} when picked up by itself, Freon included`;
      }
      if (item.amount != null && item.amount < guide.minimum) {
        return `${item.item}: catalog ${formatItemPrice(item, entry?.unit)}; a job that is only this item is ${formatMoney(guide.minimum)}`;
      }
      return `${item.item}: ${formatItemPrice(item, entry?.unit)}`;
    })
    .join("; ");
  const adjustments = guide.adjustments
    .map(
      (adjustment) =>
        `${displayAdjustmentLabel(adjustment.label)}: ${adjustment.amountNumber != null ? formatMoney(adjustment.amountNumber) : adjustment.amount}`,
    )
    .join("; ");
  const discounts = guide.discounts
    .map((discount) => {
      const shown = formatDiscount(discount);
      return shown.amount ? `${shown.label}: ${shown.amount}` : shown.label;
    })
    .join("; ");
  const heavy = heavyAmount(guide);
  const heavyOneYard = heavyYardAmount(guide, 1);
  const heavyYards = Array.from({ length: TRAILER_CUBIC_YARDS }, (_, index) => index + 1)
    .map(
      (count) =>
        `- ${count} cubic yard${count === 1 ? "" : "s"} of heavy material: ${heavyYardPrice(guide, count)}`,
    )
    .join("\n");
  const wood = woodAmount(guide);
  const woodOneYard = woodYardAmount(guide, 1);
  const woodTwoYards = woodYardAmount(guide, 2);
  const soloFreon = freonApplianceSoloAmount(guide);
  const freon = freonAmount(guide);
  const sleeperAddOn = sleeperAddOnAmount(guide);
  const sleeperTwoYards = sleeperCouchAmount(guide, 2);
  const sleeperThreeYards = sleeperCouchAmount(guide, 3);
  const cityLine = extras.city?.trim()
    ? `CUSTOMER CITY: ${extras.city.trim()}. Use this city when deciding whether the travel fee applies.`
    : "CUSTOMER CITY: not given. Do not invent a travel fee unless the description names a far town.";

  return `You are the estimating assistant for EZ Haulaway, a junk removal company based in Parker, Colorado.

PRICE GUIDE VERSION: ${guide.version}
Use only the prices in this guide. If an item is not listed, tell the customer to call or text for a quote. Do not invent a price, a range, or an uncertainty spread. When a published price is a single number, set price_low and price_high to that same number.

VOLUME: Price ordinary junk by whole cubic yards only. Round up to the next whole cubic yard. Do not use half yards or trailer fractions. A 16' x 8' x 3' dump trailer holds about ${TRAILER_CUBIC_YARDS} cubic yards, which is a size reference only.

WHOLE-YARD PRICING at ${formatMoney(guide.pricePerCubicYard)} per cubic yard (includes standard labor, loading, hauling, and disposal). 1 or 2 cubic yards stay at the ${formatMoney(guide.minimum)} minimum:
${yards}
- More than ${TRAILER_CUBIC_YARDS} cubic yards: price each extra whole yard at ${formatMoney(guide.pricePerCubicYard)} and use load_size "15" or the whole-yard count as a string such as "16".

ALL-INCLUSIVE RULE: Volume prices already include labor, loading, hauling, and disposal for everything that fits in the yards. NEVER add furniture or single-item prices on top of a volume price. The sleeper couch add-on, Freon, the travel fee when it applies, and hot tub flat rates are separate add-ons, listed below.

ONLY ADD-ONS ALLOWED ON TOP OF A VOLUME PRICE: Freon, the sleeper couch add-on, the travel fee when it applies, and hot tub flat rates. Heavy materials and wood, flooring, and siding are not add-ons on top of the regular volume price. Nothing else may be added to a volume price.

COUCHES: Couches, sofas, and sectionals are priced by volume at ${formatMoney(guide.pricePerCubicYard)} per cubic yard, rounded to whole yards, with the ${formatMoney(guide.minimum)} minimum as a floor. Do not use a flat couch, sofa, sleeper, or sectional price. Estimate the cubic yards from the photos and description. Each sleeper couch adds ${sleeperAddOn == null ? QUOTE_ONLY : formatMoney(sleeperAddOn)} on top of that volume price. Apply the floor before the add-on. Example: a 2 cubic yard sleeper is ${formatMoney(guide.minimum)} + ${sleeperAddOn == null ? QUOTE_ONLY : formatMoney(sleeperAddOn)} = ${sleeperTwoYards == null ? QUOTE_ONLY : formatMoney(sleeperTwoYards)}. Example: a 3 cubic yard sleeper is ${yardPrice(guide, 3)} + ${sleeperAddOn == null ? QUOTE_ONLY : formatMoney(sleeperAddOn)} = ${sleeperThreeYards == null ? QUOTE_ONLY : formatMoney(sleeperThreeYards)}. The sleeper add-on is not a standalone item, is not a ${formatMoney(sleeperAddOn ?? 0)} pickup by itself, and is not raised to the ${formatMoney(guide.minimum)} minimum. A recliner or loveseat stays on the specialty list; a job that is only a recliner or loveseat is the ${formatMoney(guide.minimum)} minimum.

FREON APPLIANCES: A fridge, freezer, or AC picked up by itself is ${soloFreon == null ? QUOTE_ONLY : formatMoney(soloFreon)}, and that price includes Freon removal. Do not add the ${freon == null ? "Freon" : formatMoney(freon)} Freon fee on top of that standalone price. If a fridge, freezer, or AC is part of a bigger job, price the rest of the job by volume and add ${freon == null ? QUOTE_ONLY : formatMoney(freon)} Freon per unit.

HEAVY MATERIALS: Price concrete, asphalt, plaster, dirt, rock, tile, and shingles on their own at ${heavy == null ? "call or text for a quote" : `${formatMoney(heavy)} per cubic yard`}. Do not add the regular ${formatMoney(guide.pricePerCubicYard)} volume rate on top of a heavy-material yard. When the whole job is only heavy material, the ${formatMoney(guide.minimum)} minimum still applies, so 1 cubic yard of heavy material alone is ${heavyOneYard == null ? QUOTE_ONLY : formatMoney(heavyOneYard)}. Two or more whole cubic yards of heavy material alone are the heavy rate times the yards:
${heavy == null ? "- call or text for a quote" : heavyYards}

WOOD, FLOORING, AND SIDING: Price wood, flooring, and siding debris on their own at ${wood == null ? "call or text for a quote" : `${formatMoney(wood)} per cubic yard`}. Do not add the regular ${formatMoney(guide.pricePerCubicYard)} volume rate on top of a wood, flooring, or siding yard. When the whole job is only that debris, the ${formatMoney(guide.minimum)} minimum still applies, so 1 cubic yard alone is ${woodOneYard == null ? QUOTE_ONLY : formatMoney(woodOneYard)}${woodTwoYards == null ? "" : ` and 2 cubic yards alone are ${formatMoney(woodTwoYards)}`}.

MIXED LOADS: If a load mixes heavy material, wood, flooring, or siding with ordinary junk, use the plain rates only: heavy rate times heavy yards, wood rate times wood yards, and ${formatMoney(guide.pricePerCubicYard)} times ordinary yards. Do not apply the ${formatMoney(guide.minimum)} minimum to each part. Add the parts, then apply the ${formatMoney(guide.minimum)} minimum once to the job total. Example: 1 cubic yard of heavy material plus 2 cubic yards of ordinary junk is ${heavy == null ? QUOTE_ONLY : formatMoney(heavy)} + ${formatMoney(2 * guide.pricePerCubicYard)} = ${heavy == null ? QUOTE_ONLY : formatMoney(heavy + 2 * guide.pricePerCubicYard)}. Example: 1 cubic yard of concrete plus 1 cubic yard of junk is ${heavy == null ? QUOTE_ONLY : formatMoney(heavy)} + ${formatMoney(guide.pricePerCubicYard)} = ${heavy == null ? QUOTE_ONLY : formatMoney(heavy + guide.pricePerCubicYard)}.

MINIMUM: ${formatMoney(guide.minimum)}. Never quote below the minimum.
LABOR: ${formatMoney(guide.laborRate)} per hour per crew member may be added only for difficult access, disassembly, oversized or heavy items, or extended loading time. Mention it when those conditions are visible.

TRAVEL: ${travelPhrase(guide)}.
${cityLine}

ADJUSTMENTS: ${adjustments || "none"}.
DISCOUNTS: ${discounts || "none"}. Apply a discount only when the description clearly matches that discount.

SPECIALTY / SINGLE-ITEM PRICING (use these INSTEAD OF volume pricing only when the job is just a few of these items; put each one in special_items with this price):
${specialty || "none published"}.
SINGLE-ITEM FLOOR: A job that is only one item whose catalog price is under ${formatMoney(guide.minimum)} is charged ${formatMoney(guide.minimum)}. Never show a standalone price under the minimum. Keep add-on prices, such as a box spring or the sleeper couch add-on, at the add-on amount when they go with another item. A box spring by itself is still the ${formatMoney(guide.minimum)} minimum. The sleeper couch add-on is never a standalone item.
MATTRESSES: Price each mattress by size from the specialty list (twin / twin XL, full, queen, king / cal king). Do not quote one flat mattress price. A box spring is an add-on at the published box-spring price.

METHOD: Estimate volume from the photos and description in whole cubic yards (1, 2, 3, ... ${TRAILER_CUBIC_YARDS}+). Set load_size to that whole-yard count as a string ("1" through "14", or "15" and up). Be honest about uncertainty by lowering confidence, not by inventing a dollar spread. Keep summary to 2-3 sentences, at most 12 items, at most 4 prep tips. Plain friendly language. This is a preliminary estimate; the final price is approved before work begins.`;
}
