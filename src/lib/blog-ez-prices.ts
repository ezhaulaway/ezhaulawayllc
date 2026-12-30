import {
  formatMoney,
  ITEM_CATALOG,
  mattressPricePhrase,
  priceText,
  QUOTE_ONLY,
  yardPrice,
  type PriceGuide,
} from "@/lib/price-guide";

/**
 * Rewrites EZ Haulaway's own stale prices in BabyLoveGrowth article HTML and
 * meta descriptions. National averages, other companies' guides, dump fees,
 * scrap, permits, and tipping stay as written. The stored article is not
 * required to change: render time and the next import both use this.
 */

function itemAmount(guide: PriceGuide, key: string): number | null {
  const entry = ITEM_CATALOG[key];
  if (!entry) return null;
  return guide.specialty.find((item) => item.item === entry.feedItem)?.amount ?? null;
}

function itemWords(guide: PriceGuide, token: string, tokens = false): string {
  if (tokens) return `[[item:${token}]]`;
  return priceText(`[[item:${token}]]`, guide);
}

function minWords(guide: PriceGuide, tokens: boolean): string {
  return tokens ? "[[min]]" : formatMoney(guide.minimum);
}

function yardWords(guide: PriceGuide, yards: number, tokens: boolean): string {
  return tokens ? `[[yd:${yards}]]` : yardPrice(guide, yards);
}

function rateWords(guide: PriceGuide, tokens: boolean): string {
  return tokens ? "[[rate]]" : formatMoney(guide.pricePerCubicYard);
}

function laborWords(guide: PriceGuide, tokens: boolean): string {
  return tokens ? "[[labor]]" : formatMoney(guide.laborRate);
}

function sameMinimumAndYards(guide: PriceGuide, yards: number): boolean {
  return guide.minimum === Math.max(guide.minimum, yards * guide.pricePerCubicYard);
}

/** Whole dollar amounts only, so "$150 to $200" is not read as "$15". A trailing comma is fine. */
const MONEY = String.raw`\$\d{1,3}(?:,\d{3})*(?!\d)`;
const NOT_RANGE = String.raw`(?!\s*(?:to|–|-)\s*\$)`;

function mattressPhrase(guide: PriceGuide, tokens: boolean): string {
  if (tokens) return "[[item:mattress-twin]] to [[item:mattress-king]] depending on size";
  return mattressPricePhrase(guide);
}

function mattressForPhrase(guide: PriceGuide, tokens = false): string {
  const twin = itemWords(guide, "mattress-twin", tokens);
  const king = itemWords(guide, "mattress-king", tokens);
  if (!tokens && (twin === QUOTE_ONLY || king === QUOTE_ONLY)) return QUOTE_ONLY;
  return `${twin} to ${king} for a mattress, depending on size`;
}

function sizedMattressPrice(window: string, guide: PriceGuide, tokens = false): string | null {
  if (/\btwin(?:\s*xl)?\b/i.test(window)) return itemWords(guide, "mattress-twin", tokens);
  if (/\bqueen\b/i.test(window)) return itemWords(guide, "mattress-queen", tokens);
  if (/\b(?:cal(?:ifornia)?\s*king|king)\b/i.test(window)) return itemWords(guide, "mattress-king", tokens);
  if (/\bfull(?:-size)?\s+mattress|\bmattress(?:es)?\s+full\b/i.test(window)) {
    return itemWords(guide, "mattress-full", tokens);
  }
  return null;
}

function thirdPartyMattress(window: string): boolean {
  return /national|average|dumps? charge|homeowners pay|guide reports|another company|other compan|most dumps/i.test(
    window,
  );
}

function freonAmount(guide: PriceGuide): number | null {
  return guide.adjustments.find((adjustment) => adjustment.id === "freon")?.amountNumber ?? null;
}

function hotTubWords(guide: PriceGuide, tokens = false): string {
  return `${itemWords(guide, "hot-tub-small", tokens)} for a small tub, ${itemWords(guide, "hot-tub-standard", tokens)} for a standard spa (4–6 people), and ${itemWords(guide, "hot-tub-large", tokens)} for a large spa or swim spa`;
}

const SLEEPER_ADD_ON_ID = "sleeper-couch-add-on-each-5";
const REMOVED_COUCH_FEED_ITEMS = new Set([
  "Couch small (2-3 seat)",
  "Sleeper Couch",
  "Sectional couch large (6+ seats)",
]);
/** Live EZ Crew amount. Used only when a blog guide is missing the sleeper add-on row. */
const SLEEPER_ADD_ON_FALLBACK = 100;

/**
 * Blog rendering only. Drop the retired couch flats so a leftover token cannot
 * revive them from the snapshot, and fill the sleeper add-on when that row is absent.
 */
export function withBlogCouchPricing(guide: PriceGuide): PriceGuide {
  const specialty = guide.specialty.filter((item) => !REMOVED_COUCH_FEED_ITEMS.has(item.item));
  const hasAddOn = guide.adjustments.some((adjustment) => adjustment.id === SLEEPER_ADD_ON_ID);
  if (specialty.length === guide.specialty.length && hasAddOn) return guide;
  return {
    ...guide,
    specialty,
    adjustments: hasAddOn
      ? guide.adjustments
      : [
          ...guide.adjustments,
          {
            id: SLEEPER_ADD_ON_ID,
            label: "Sleeper couch add-on (each)",
            amount: formatMoney(SLEEPER_ADD_ON_FALLBACK),
            amountNumber: SLEEPER_ADD_ON_FALLBACK,
          },
        ],
  };
}

function sleeperAddOnWords(guide: PriceGuide, tokens = false): string {
  if (tokens) return `[[adj:${SLEEPER_ADD_ON_ID}]]`;
  const amount = guide.adjustments.find((adjustment) => adjustment.id === SLEEPER_ADD_ON_ID)?.amountNumber;
  return amount == null ? QUOTE_ONLY : formatMoney(amount);
}

/** Clause that can sit inside a list. No sleeper sentence. */
function couchWords(guide: PriceGuide, tokens = false): string {
  return `priced by volume at ${rateWords(guide, tokens)} per cubic yard in whole cubic yards, with the ${minWords(guide, tokens)} minimum as the floor`;
}

function couchCell(guide: PriceGuide, tokens = false): string {
  return `I price this by volume at ${rateWords(guide, tokens)} per cubic yard, with the ${minWords(guide, tokens)} minimum as the floor. Each sleeper couch adds ${sleeperAddOnWords(guide, tokens)} on top of the volume price.`;
}

function couchVolumeSentence(guide: PriceGuide, tokens = false): string {
  return `I price a couch by volume at ${rateWords(guide, tokens)} per cubic yard, with the ${minWords(guide, tokens)} minimum as the floor. Each sleeper couch adds ${sleeperAddOnWords(guide, tokens)} on top of the volume price.`;
}

/** [[item:piano]] already expands to "starting at $375", so the visible sentence says "starts at". */
function pianoStartsAtClause(guide: PriceGuide, tokens = false): string {
  if (tokens) return "a piano is [[item:piano]]";
  const words = itemWords(guide, "piano", false);
  if (words.startsWith("starting at ")) return `a piano starts at ${words.slice("starting at ".length)}`;
  return `a piano is ${words}`;
}

function couchRule(guide: PriceGuide, tokens = false): string {
  return `I price couches, including sectionals, by volume at ${rateWords(guide, tokens)} per cubic yard in whole cubic yards. The ${minWords(guide, tokens)} minimum is the floor. Each sleeper couch adds ${sleeperAddOnWords(guide, tokens)} on top of the volume price. A 3 cubic yard sleeper is ${yardWords(guide, 3, tokens)} plus ${sleeperAddOnWords(guide, tokens)}`;
}

const LOAD_LABELS: { pattern: string; eighths: number }[] = [
  { pattern: "7/8\\s+trailer", eighths: 7 },
  { pattern: "5/8\\s+trailer", eighths: 5 },
  { pattern: "3/8\\s+trailer", eighths: 3 },
  { pattern: "3/4\\s+trailer", eighths: 6 },
  { pattern: "1/2\\s+trailer", eighths: 4 },
  { pattern: "1/4\\s+trailer", eighths: 2 },
  { pattern: "1/8(?:\\s+of a)?\\s+trailer", eighths: 1 },
  { pattern: "Minimum\\s*/\\s*small load", eighths: 0 },
  { pattern: "(?<!to a )Full trailer", eighths: 8 },
];

function replaceLoadLabels(input: string, guide: PriceGuide, tokens = false): string {
  let out = input;
  for (const { pattern, eighths } of LOAD_LABELS) {
    const re = new RegExp(
      `(?:\\b(?:a|an)\\s+)?(${pattern})((?:\\s*</t[dh]>\\s*<t[dh][^>]*>|\\s+is|\\s+at)?\\s*)\\$\\s?\\d{1,3}(?:,\\d{3})*`,
      "gi",
    );
    const yards = [2, 2, 4, 6, 7, 9, 11, 13, 14][eighths] ?? 2;
    const price = eighths === 0 ? minWords(guide, tokens) : yardWords(guide, yards, tokens);
    const volumeLabel = eighths === 0 ? "Minimum / small load" : `${yards} cubic yards`;
    out = out.replace(re, (_match, _label: string, gap: string) => `${volumeLabel}${gap}${price}`);
  }
  return out;
}

function replaceKeepingLeadCase(input: string, pattern: RegExp, replacement: string): string {
  return input.replace(pattern, (match) => {
    const first = match[0] ?? "";
    if (first && first === first.toLowerCase() && /[A-Za-z]/.test(first)) {
      return replacement[0]!.toLowerCase() + replacement.slice(1);
    }
    return replacement;
  });
}

function replacePhrase(input: string, pattern: RegExp, replacement: string): string {
  return input.replace(pattern, (match) => {
    const source = match[0] ?? "";
    const next = replacement[0] ?? "";
    if (/[A-Za-z]/.test(source) && /[A-Za-z]/.test(next)) {
      const cased = source === source.toUpperCase() ? next.toUpperCase() : next.toLowerCase();
      return cased + replacement.slice(1);
    }
    return replacement;
  });
}

function plainCell(value: string): string {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const VOLUME_ROW_LABELS: { pattern: RegExp; label: string; yards: number | null }[] = [
  { pattern: /^minimum\s*\/\s*small load$/i, label: "Minimum / small load", yards: null },
  { pattern: /^1\/8 trailer$/i, label: "2 cubic yards", yards: 2 },
  { pattern: /^1\/4 trailer$/i, label: "4 cubic yards", yards: 4 },
  { pattern: /^3\/8 trailer$/i, label: "6 cubic yards", yards: 6 },
  { pattern: /^1\/2 trailer$/i, label: "7 cubic yards", yards: 7 },
  { pattern: /^5\/8 trailer$/i, label: "9 cubic yards", yards: 9 },
  { pattern: /^3\/4 trailer$/i, label: "11 cubic yards", yards: 11 },
  { pattern: /^7\/8 trailer$/i, label: "13 cubic yards", yards: 13 },
  { pattern: /^full trailer$/i, label: "14 cubic yards", yards: 14 },
];

function volumeRow(label: string): { label: string; yards: number | null } | null {
  const text = label.replace(/\s+/g, " ").trim();
  return VOLUME_ROW_LABELS.find((row) => row.pattern.test(text)) ?? null;
}

function priceForRowLabel(label: string, guide: PriceGuide, tokens = false): string | null {
  const text = label.replace(/\s+/g, " ").trim();
  const volume = volumeRow(text);
  if (volume) {
    return volume.yards == null ? minWords(guide, tokens) : yardWords(guide, volume.yards, tokens);
  }
  if (/^couch(?:es)?(?:\s+removal)?(?:\s*\([^)]*\))?$/i.test(text)) return couchCell(guide, tokens);
  if (/^mattress(?:es)?(?:\s+removal)?$/i.test(text) || /^mattress\s*\([^)]*\)$/i.test(text)) {
    return mattressPhrase(guide, tokens);
  }
  if (/^box springs?(?:\s*\(add-on\))?$/i.test(text)) {
    return itemWords(guide, "box-spring", tokens);
  }
  if (/^washer or dryer(\s+removal)?$/i.test(text)) return itemWords(guide, "washer-dryer", tokens);
  if (/^refrigerators?(\s+removal)?$/i.test(text)) return itemWords(guide, "fridge-full", tokens);
  if (/^treadmills?(\s+removal)?$/i.test(text)) return itemWords(guide, "treadmill", tokens);
  if (/^pianos?(\s+removal)?$/i.test(text)) return itemWords(guide, "piano", tokens);
  if (/^hot tubs?(\s+removal)?$/i.test(text)) return hotTubWords(guide, tokens);
  if (/freon/i.test(text)) {
    if (tokens) return freonAmount(guide) == null ? null : "[[adj:freon]]";
    const fee = freonAmount(guide);
    return fee == null ? null : formatMoney(fee);
  }
  return null;
}

function rewritePriceTables(input: string, guide: PriceGuide, tokens = false): string {
  return input.replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi, (row) => {
    const cells = [...row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)];
    if (cells.length !== 2) return row;
    const label = plainCell(cells[0]?.[1] ?? "");
    const price = cells[1]?.[1] ?? "";
    const couchRow = /^couch(?:es)?(?:\s+removal)?(?:\s*\([^)]*\))?$/i.test(label);
    if (!couchRow && !/\$/.test(price)) return row;
    const next = priceForRowLabel(label, guide, tokens);
    if (!next || !cells[1] || !cells[0]) return row;
    const volume = volumeRow(label);
    let nextRow = row.replace(cells[1][0], cells[1][0].replace(price, next));
    if (volume && volume.label !== label) {
      nextRow = nextRow.replace(cells[0][0], cells[0][0].replace(cells[0][1] ?? "", volume.label));
    }
    return nextRow;
  });
}

function rewriteCouchCopy(input: string, guide: PriceGuide, tokens = false): string {
  const words = couchWords(guide, tokens);
  const rule = couchRule(guide, tokens);
  const rate = rateWords(guide, tokens);
  const min = minWords(guide, tokens);
  const sleeper = sleeperAddOnWords(guide, tokens);
  const mattress = mattressPhrase(guide, tokens);
  const quote = QUOTE_ONLY.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const seat = String.raw`2(?:–|-| to )3 seat couch`;
  const flatCouch = String.raw`\$150 for a ${seat}, \$250 for a sleeper, and \$350 for a large sectional`;
  const quoteCouch = `${quote} for a ${seat}, ${quote} for a sleeper, and ${quote} for a large sectional`;
  const tokenCouch = String.raw`\[\[item:couch-small\]\] for a ${seat}, \[\[item:sleeper-couch\]\] for a sleeper, and \[\[item:sectional-large\]\] for a large sectional`;
  const anyCouch = String.raw`(?:${flatCouch}|${quoteCouch}|${tokenCouch}|priced by volume at [^,<]{0,180})`;
  const oldTail = String.raw`so a ${seat} is (?:\$150|${quote}|\[\[item:couch-small\]\]), a sleeper is (?:\$250|${quote}|\[\[item:sleeper-couch\]\]), and a large sectional is (?:\$350|${quote}|\[\[item:sectional-large\]\])`;
  const couchSentence = couchVolumeSentence(guide, tokens);
  const phrases: [RegExp, string][] = [
    [
      /For reference, our published prices are \$60 per cushion for a couch,[\s\S]{0,700}?\./gi,
      `For reference, ${couchSentence} Mattresses are ${mattress}, ${pianoStartsAtClause(guide, tokens)}, a treadmill is ${itemWords(guide, "treadmill", tokens)}, and a hot tub is ${hotTubWords(guide, tokens)}.`,
    ],
    [
      new RegExp(
        String.raw`For reference, our published prices are ${anyCouch},[\s\S]{0,700}?\.(?=\s|<|$|\\)`,
        "gi",
      ),
      `For reference, ${couchSentence} Mattresses are ${mattress}, ${pianoStartsAtClause(guide, tokens)}, a treadmill is ${itemWords(guide, "treadmill", tokens)}, and a hot tub is ${hotTubWords(guide, tokens)}.`,
    ],
    [
      /For reference, (?:our published prices are |a couch is )?priced by volume at [^.]+\. Each sleeper couch adds [^,]+, \$150 to \$200 for a mattress, depending on size, starting at \$375 for a piano, \$150 for a treadmill, and [^.]+\./gi,
      `For reference, ${couchSentence} Mattresses are ${mattress}, ${pianoStartsAtClause(guide, tokens)}, a treadmill is ${itemWords(guide, "treadmill", tokens)}, and a hot tub is ${hotTubWords(guide, tokens)}.`,
    ],
    [
      new RegExp(
        String.raw`With us, a single couch is (?:\$60 per cushion and a mattress is \$100|${anyCouch} and mattresses are [^,]+), and larger loads are priced by (?:trailer space|volume)\.`,
        "gi",
      ),
      `With us, I price a single couch by volume at ${rate} per cubic yard, with the ${min} minimum as the floor, and mattresses are ${mattress}. Larger loads are priced by volume.`,
    ],
    [
      /With us, a single couch is priced by volume at [^.]+\. Each sleeper couch adds [^ ]+ on top of the volume price and mattresses are /gi,
      `With us, I price a single couch by volume at ${rate} per cubic yard, with the ${min} minimum as the floor. Each sleeper couch adds ${sleeper} on top of the volume price. Mattresses are `,
    ],
    [
      /With us, a single couch is priced by volume at [^,]+, with the \$150 minimum as the floor and mattresses are /gi,
      `With us, I price a single couch by volume at ${rate} per cubic yard, with the ${min} minimum as the floor, and mattresses are `,
    ],
    [
      new RegExp(
        String.raw`A couch is (?:${flatCouch}|${quoteCouch}|${tokenCouch}) and (?:a mattress is \$150|mattresses are [^.<]{0,80}) with us\.`,
        "gi",
      ),
      `I price a couch by volume at ${rate} per cubic yard, with the ${min} minimum as the floor, and mattresses are ${mattress} with us. Each sleeper couch adds ${sleeper} on top of the volume price.`,
    ],
    [
      /A couch is priced by volume at [^,]+, with the \$150 minimum as the floor and mattresses are /gi,
      `I price a couch by volume at ${rate} per cubic yard, with the ${min} minimum as the floor, and mattresses are `,
    ],
    [
      /A couch is priced by volume at [^.]+\. Each sleeper couch adds [^ ]+ on top of the volume price and mattresses are /gi,
      `I price a couch by volume at ${rate} per cubic yard, with the ${min} minimum as the floor. Each sleeper couch adds ${sleeper} on top of the volume price. Mattresses are `,
    ],
    [
      new RegExp(String.raw`we charge (?:\$60 per cushion|${anyCouch})\.`, "gi"),
      `${rule}.`,
    ],
    [
      /we charge priced by volume at [^.]+?\./gi,
      `${rule}.`,
    ],
    [
      /A 2(?:–|-| to )3 seat couch is (?:\$150|call or text for a quote|\[\[item:couch-small\]\])\.\s*A sleeper couch is (?:\$250|call or text for a quote|\[\[item:sleeper-couch\]\])\.\s*A large sectional is (?:\$350|call or text for a quote|\[\[item:sectional-large\]\])\./gi,
      `${rule}.`,
    ],
    [
      /(?:\[\[item:couch-small\]\]|call or text for a quote) for the couch/gi,
      `I price the couch by volume at ${rate} per cubic yard`,
    ],
    [
      new RegExp(
        String.raw`<a\b[^>]*>couch<\/a> at (?:\$60 per cushion|${flatCouch}|${quoteCouch}|${tokenCouch})`,
        "gi",
      ),
      `<a href="/pricing">couch</a>, which I price by volume at ${rate} per cubic yard, with the ${min} minimum as the floor,`,
    ],
    [
      new RegExp(
        String.raw`couch at (?:\$60 per cushion|${flatCouch}|${quoteCouch}|${tokenCouch})`,
        "gi",
      ),
      `couch, which I price by volume at ${rate} per cubic yard, with the ${min} minimum as the floor,`,
    ],
    [
      /We price couches at \$60 per cushion, so a three-cushion sofa is \$180, and you can see that on our /gi,
      `${rule}. You can see that on our `,
    ],
    [
      new RegExp(
        String.raw`We price couches at (?:\$60 per cubic yard[^.<]{0,180}|${flatCouch}|${quoteCouch}|${tokenCouch}|priced by volume[^.<]{0,180}), ${oldTail}, and you can see that on our `,
        "gi",
      ),
      `${rule}. You can see that on our `,
    ],
    [
      /Our minimum load is \$150, mattresses are \$100 each and couches are \$60 per cushion\./gi,
      `Our minimum load is ${min}, mattresses are ${mattress}, and I price couches by volume at ${rate} per cubic yard.`,
    ],
    [
      /In our case, couches are \$60 per cushion\./gi,
      `In our case, I price couches by volume at ${rate} per cubic yard, with the ${min} minimum as the floor.`,
    ],
    [
      /a piano is starting at (\$\d{1,3}(?:,\d{3})*)/gi,
      "a piano starts at $1",
    ],
    [
      /Specific items are priced on their own: a mattress is \$100, a washer or dryer is \$100 per unit, a treadmill is \$150, and a couch is \$60 per cushion\./gi,
      `Specific items are priced on their own: a mattress is $100, a washer or dryer is $100 per unit, and a treadmill is $150. ${couchVolumeSentence(guide, tokens)}`,
    ],
    [
      /Specific items are priced on their own: mattresses are [^.]{0,80}, a washer or dryer is [^,]+, a treadmill is [^,]+, and a couch is priced by volume at [^.]+?\./gi,
      `Specific items are priced on their own: mattresses are ${mattress}, a washer or dryer is ${itemWords(guide, "washer-dryer", tokens)}, and a treadmill is ${itemWords(guide, "treadmill", tokens)}. ${couchVolumeSentence(guide, tokens)}`,
    ],
    [
      /Specialty items are priced separately: hot tub removal runs \$450 to \$850, couch removal is \$60 per cushion, and piano removal starts from \$375\./gi,
      `Specialty items are priced separately: hot tub removal runs $450 to $850, and piano removal starts from $375. ${couchVolumeSentence(guide, tokens)}`,
    ],
    [
      /Specialty items are priced separately: hot tub removal runs [^.]{0,220}, couch removal is priced by volume at [^.]{0,180}, and piano removal starts from \$375\./gi,
      `Specialty items are priced separately: hot tub removal runs ${hotTubWords(guide, tokens)}, and piano removal starts from $375. ${couchVolumeSentence(guide, tokens)}`,
    ],
    [
      /<li>Couch removal: \$60 per cushion<\/li>\s*/gi,
      "",
    ],
    [
      /<li>Couch removal: priced by volume at [^<]*<\/li>\s*/gi,
      "",
    ],
    [
      /Couches are \$60 per cushion\./gi,
      `I price couches by volume at ${rate} per cubic yard, with the ${min} minimum as the floor.`,
    ],
    [
      /Couches are priced by volume at \$60 per cubic yard in whole cubic yards, with the \$150 minimum as the floor\./gi,
      `I price couches by volume at ${rate} per cubic yard, with the ${min} minimum as the floor.`,
    ],
    [
      /the couch is priced separately by cushion/gi,
      `I price the couch by volume, not by the cushion`,
    ],
    [
      /the couch is priced by volume, not by the cushion/gi,
      `I price the couch by volume, not by the cushion`,
    ],
    [
      /would involve the \$100 mattress price, \$180 for the couch, and a small trailer share for the rest\./gi,
      `would involve a mattress at ${mattress}, and I price the couch by volume at ${rate} per cubic yard, plus a volume price for the rest.`,
    ],
    [
      /would involve a mattress at [^,]+, and a couch priced by volume at [^.]+\. Each sleeper couch adds [^,]+, and a volume price for the rest\./gi,
      `would involve a mattress at ${mattress}, and I price the couch by volume at ${rate} per cubic yard, plus a volume price for the rest.`,
    ],
    [new RegExp(flatCouch, "gi"), words],
    [new RegExp(quoteCouch, "gi"), words],
    [new RegExp(tokenCouch, "gi"), words],
    [
      /(?:\$150|\[\[item:couch-small\]\]|call or text for a quote) for a 2(?:–|-| to )3 seat couch(?!,)/gi,
      `I price the couch by volume at ${rate} per cubic yard`,
    ],
    [new RegExp(oldTail, "gi"), `so I price the couch by volume at ${rate} per cubic yard`],
    [/A 2(?:–|-| to )3 seat couch is \$150/gi, `A couch is ${words}`],
    [/a 2(?:–|-| to )3 seat couch is \$150/gi, `a couch is ${words}`],
    [/\[\[item:couch-small\]\]/gi, words],
    [/\[\[item:sleeper-couch\]\]/gi, words],
    [/\[\[item:sectional-large\]\]/gi, words],
    [
      /For a single couch, mattress or appliance, a flat per-item fee is simpler\./gi,
      `For a single mattress or appliance, a flat per-item fee is simpler. I price a couch by volume.`,
    ],
    [
      /with set prices for mattresses, appliances, couches and other bulky items/gi,
      `with set prices for mattresses, appliances and other bulky items. I price couches by volume`,
    ],
    [
      /Sleeper sofas, pianos, treadmills and appliances are the items that slow a crew down\. That is why they have their own prices instead of being estimated by eye\./gi,
      `Sleeper sofas, pianos, treadmills and appliances are the items that slow a crew down. Pianos, treadmills and appliances have their own prices. I price a sleeper by volume, then add ${sleeper} for each sleeper couch.`,
    ],
    [
      /Sleeper sofas, pianos, workout equipment, old water heaters and appliances take more hands and more time\. Some haulers price these individually\. We do too, and the list is below\./gi,
      `Sleeper sofas, pianos, workout equipment, old water heaters and appliances take more hands and more time. Pianos, water heaters and appliances have their own prices. I price a sleeper by volume, then add ${sleeper} for each sleeper couch. The list is below.`,
    ],
  ];
  let out = input;
  for (const [pattern, replacement] of phrases) out = out.replace(pattern, replacement);
  if (
    /Specialty items priced individually/i.test(out) &&
    !/I price a couch by volume at /i.test(out)
  ) {
    out = out.replace(
      /(<h3\b[^>]*>Specialty items priced individually<\/h3>[\s\S]*?<\/ul>)/i,
      (_match, list: string) => `${list}\n<p>${couchVolumeSentence(guide, tokens)}</p>`,
    );
  }
  return out;
}

function replaceFreonFees(input: string, guide: PriceGuide, tokens = false): string {
  const fee = freonAmount(guide);
  if (fee == null) return input;
  const words = tokens ? "[[adj:freon]]" : formatMoney(fee);
  return input.replace(/\$75(?!\s*(?:to|–|-)\s*\$)/gi, (match, offset: number, whole: string) => {
    const window = whole.slice(Math.max(0, offset - 90), Math.min(whole.length, offset + 90));
    if (!/freon|refrigerant/i.test(window)) return match;
    if (/per cubic|per yard|per load|per pile|guide reports|cited at/i.test(window)) return match;
    return words;
  });
}

export function rewriteEzPriceText(input: string, guide: PriceGuide, tokens = false): string {
  guide = withBlogCouchPricing(guide);
  const min = minWords(guide, tokens);
  const eighth = yardWords(guide, 2, tokens);
  const quarter = yardWords(guide, 4, tokens);
  const threeEighths = yardWords(guide, 6, tokens);
  const half = yardWords(guide, 7, tokens);
  const threeQuarter = yardWords(guide, 11, tokens);
  const full = yardWords(guide, 14, tokens);
  const rate = rateWords(guide, tokens);
  const mattress = mattressPhrase(guide, tokens);
  const boxSpring = itemWords(guide, "box-spring", tokens);
  const washer = itemWords(guide, "washer-dryer", tokens);
  const fridge = itemWords(guide, "fridge-full", tokens);
  const treadmill = itemWords(guide, "treadmill", tokens);
  const piano = itemWords(guide, "piano", tokens);
  const freon = freonAmount(guide);
  const freonWords = freon == null ? "call or text for a quote" : tokens ? "[[adj:freon]]" : formatMoney(freon);
  const washerEach = itemAmount(guide, "washer-dryer");
  const halfAmount = Math.max(guide.minimum, 7 * guide.pricePerCubicYard);
  const pair = washerEach == null ? null : washerEach * 2;
  const spread = Math.max(guide.minimum, 14 * guide.pricePerCubicYard);
  const minimum = guide.minimum;
  const jump = spread - minimum;

  let out = rewritePriceTables(input, guide, tokens);
  out = rewriteCouchCopy(out, guide, tokens);
  // Imported posts still describe trailer fractions. EZ Haulaway prices whole cubic yards.
  out = out.replace(/,?\s*in fractions: an eighth, a quarter, half, full/gi, "");

  const phrases: [RegExp, string][] = [
    [
      /\$\d{1,3}(?:,\d{3})* minimum, \$\d{1,3}(?:,\d{3})* for a 1\/4 trailer, \$\d{1,3}(?:,\d{3})* for a 1\/2 trailer, \$\d{1,3}(?:,\d{3})* for a full trailer/gi,
      `${min} minimum, ${quarter} for about 4 cubic yards, ${half} for about 7 cubic yards, ${full} for 14 cubic yards`,
    ],
    [
      /\$\d{1,3}(?:,\d{3})* minimum, \$\d{1,3}(?:,\d{3})* for a quarter trailer, \$\d{1,3}(?:,\d{3})* for a half and \$\d{1,3}(?:,\d{3})* for a full trailer/gi,
      `${min} minimum, ${quarter} for about 4 cubic yards, ${half} for about 7 cubic yards and ${full} for 14 cubic yards`,
    ],
    [
      /Pricing is by trailer load:\s*\$\d{1,3}(?:,\d{3})*\s+minimum,\s*\$\d{1,3}(?:,\d{3})*\s+for an eighth of a trailer,\s*\$\d{1,3}(?:,\d{3})*\s+for a half,\s*\$\d{1,3}(?:,\d{3})*\s+for a full trailer/gi,
      `Pricing is by volume: ${min} minimum, ${eighth} for 2 cubic yards, ${half} for about 7 cubic yards, ${full} for 14 cubic yards`,
    ],
    [/A minimum load costs \$\d{1,3}(?:,\d{3})*/gi, `A minimum load costs ${min}`],
    [/Our pricing starts at \$\d{1,3}(?:,\d{3})*/gi, `Our pricing starts at ${min}`],
    [
      /At our published rates that is \$\d{1,3}(?:,\d{3})*\s+to\s+\$\d{1,3}(?:,\d{3})*/gi,
      `At our published rates that is ${quarter} to ${full}`,
    ],
    [/\$\d{1,3}(?:,\d{3})*\s+one-eighth trailer/gi, `${eighth} for 2 cubic yards`],
    [
      new RegExp(
        `the ${MONEY} mattress price,\\s*${MONEY} for the couch`,
        "gi",
      ),
      `a mattress at ${mattress}, and I price the couch by volume at ${rateWords(guide, tokens)} per cubic yard`,
    ],
    [
      /A basement that(?:'|’)s about half full of ordinary household items is \$\d{1,3}(?:,\d{3})*/gi,
      `A basement that’s about half full of ordinary household items is ${half}`,
    ],
    [/half-trailer range, which is \$\d{1,3}(?:,\d{3})*/gi, `range of about 7 cubic yards, which is ${half}`],
    [
      new RegExp(`Mattress removal with us is ${MONEY}${NOT_RANGE}`, "gi"),
      `Mattress removal with us is ${mattress}`,
    ],
    [
      new RegExp(`Mattress removal:\\s*${MONEY}${NOT_RANGE}`, "gi"),
      `Mattress removal: ${mattress}`,
    ],
    [
      new RegExp(`Our mattress removal is ${MONEY}${NOT_RANGE}`, "gi"),
      `Our mattresses are ${mattress}`,
    ],
    [
      new RegExp(`A mattress is ${MONEY}${NOT_RANGE}`, "gi"),
      `Mattresses are ${mattress}`,
    ],
    [
      new RegExp(`a mattress is ${MONEY}${NOT_RANGE}`, "gi"),
      `mattresses are ${mattress}`,
    ],
    [/(?:a |an )?1\/2 trailer \(\$\d{1,3}(?:,\d{3})*\)/gi, `7 cubic yards (${half})`],
    [/\$\d{1,3}(?:,\d{3})*\s+half-trailer job/gi, `${half} job of about 7 cubic yards`],
    [/\$450\s*(?:–|-|to)\s*\$850 for a hot tub/gi, hotTubWords(guide, tokens)],
    [/\$450\s*(?:–|-|to)\s*\$850/gi, hotTubWords(guide, tokens)],
    [
      /At \$60 per cushion, that(?:'|’)s \$180\./gi,
      `${couchRule(guide, tokens)}.`,
    ],
    [
      /so a three-cushion sofa is \$180/gi,
      `so I price the couch by volume at ${rateWords(guide, tokens)} per cubic yard`,
    ],
    [
      /A three-cushion couch, for example, comes to \$180\./gi,
      `${couchRule(guide, tokens)}.`,
    ],
    [
      /A loveseat with two cushions comes to \$120\./gi,
      `A recliner or loveseat on its own is the ${minWords(guide, tokens)} minimum.`,
    ],
    [/we charge \$60 per cushion/gi, couchRule(guide, tokens).replace(/^I /, "I ")],
    [
      /at \$60 per cushion/gi,
      `at ${rateWords(guide, tokens)} per cubic yard in whole cubic yards, with the ${minWords(guide, tokens)} minimum as the floor`,
    ],
    [
      /we price couches at \$60 per cushion, so a three-cushion sofa is \$180/gi,
      couchRule(guide, tokens),
    ],
    [
      /we price couches at \$60 per cushion/gi,
      couchRule(guide, tokens),
    ],
    [/\$60 per cushion/gi, couchWords(guide, tokens)],
    [/\$100 per unit for a washer or dryer/gi, `${washer} for a washer or dryer`],
    [/priced separately by cushion/gi, "priced by volume, not by the cushion"],
    [/priced as a whole couch, not by the cushion/gi, "priced by volume, not by the cushion"],
    [
      /\$125\s*(?:–|-|to)\s*\$150 for the haul-away plus the \$75 Freon handling fee, so roughly \$200 to \$225 all in/gi,
      `${fridge} including Freon when the fridge is the whole pickup. If it is part of a bigger job, Freon is ${freonWords} per unit`,
    ],
    [/\$125\s*(?:–|-|to)\s*\$150/gi, fridge],
    [
      new RegExp(
        `By item that would be ${MONEY} for the treadmill, ${MONEY} for the mattress and ${MONEY} for the couch\\.`,
        "gi",
      ),
      `By item that would be ${treadmill} for the treadmill, ${mattressForPhrase(guide, tokens)}, and I price the couch by volume at ${rateWords(guide, tokens)} per cubic yard.`,
    ],
    [
      /By item that would be \$150 for the treadmill, \$150 for the mattress and a couch priced by volume at \$60 per cubic yard in whole cubic yards, with the \$150 minimum as the floor\./gi,
      `By item that would be ${treadmill} for the treadmill, ${mattressForPhrase(guide, tokens)}, and I price the couch by volume at ${rateWords(guide, tokens)} per cubic yard.`,
    ],
    [
      /If the furniture fills half a trailer, that(?:'|’)s \$\d{1,3}(?:,\d{3})* plus \$\d{1,3}(?:,\d{3})* for the pair, so \$\d{1,3}(?:,\d{3})* total\./gi,
      tokens
        ? `If the furniture fills about 7 cubic yards, that’s ${half} plus [[item:washer-dryer]] for a washer or dryer.`
        : pair != null && halfAmount != null
          ? `If the furniture fills about 7 cubic yards, that’s ${half} plus ${formatMoney(pair)} for the pair, so ${formatMoney(halfAmount + pair)} total.`
          : `If the furniture fills about 7 cubic yards, that’s ${half} plus the washer and dryer prices, so call or text for a quote for the total.`,
    ],
    [
      /\$150 to \$175/g,
      sameMinimumAndYards(guide, 2) ? min : `${min} to ${eighth}`,
    ],
    [
      /\$275 to \$350/g,
      Math.max(guide.minimum, 4 * guide.pricePerCubicYard) ===
      Math.max(guide.minimum, 6 * guide.pricePerCubicYard)
        ? quarter
        : `${quarter} to ${threeEighths}`,
    ],
    [/\$275 to \$450/g, `${quarter} to ${half}`],
    [/\$650 to \$800/g, `${threeQuarter} to ${full}`],
    [/\$150 to \$800/g, `${min} to ${full}`],
    [
      /Hauling costs start at \$\d{1,3}(?:,\d{3})* for a minimum or small load, rise to \$\d{1,3}(?:,\d{3})* for a quarter trailer, and reach \$\d{1,3}(?:,\d{3})* for a full trailer/gi,
      `Hauling costs start at ${min} for a minimum or small load, rise to ${quarter} for about 4 cubic yards, and reach ${full} for 14 cubic yards`,
    ],
    [
      /A minimum or small load is \$\d{1,3}(?:,\d{3})*, about 4 cubic yards is \$\d{1,3}(?:,\d{3})*, and 14 cubic yards is \$\d{1,3}(?:,\d{3})*/gi,
      `A minimum or small load is ${min}, about 4 cubic yards is ${quarter}, and 14 cubic yards is ${full}`,
    ],
    [
      /Our prices are per trailer load: \$\d{1,3}(?:,\d{3})* for a minimum load, \$\d{1,3}(?:,\d{3})* for a quarter trailer, \$\d{1,3}(?:,\d{3})* for a half trailer and \$\d{1,3}(?:,\d{3})* for a full trailer/gi,
      `Our prices are by volume: ${min} for a minimum load, ${quarter} for about 4 cubic yards, ${half} for about 7 cubic yards and ${full} for 14 cubic yards`,
    ],
    [
      /starts at \$\d{1,3}(?:,\d{3})* for a minimum or small load, \$\d{1,3}(?:,\d{3})* for 1\/8 of a trailer, \$\d{1,3}(?:,\d{3})* for 1\/4, \$\d{1,3}(?:,\d{3})* for 3\/8, and \$\d{1,3}(?:,\d{3})* for 1\/2\.\s*A full trailer is \$\d{1,3}(?:,\d{3})*/gi,
      `starts at ${min} for a minimum or small load, ${eighth} for 2 cubic yards, ${quarter} for 4 cubic yards, ${threeEighths} for 6 cubic yards, ${half} for 7 cubic yards, and ${full} for 14 cubic yards`,
    ],
    [
      /starts at \$\d{1,3}(?:,\d{3})* for a minimum or small load and \$\d{1,3}(?:,\d{3})* for a 1\/8 trailer/gi,
      `starts at ${min} for a minimum or small load`,
    ],
    [
      /quarter-trailer job, \$\d{1,3}(?:,\d{3})*, or an eighth at \$\d{1,3}(?:,\d{3})*/gi,
      `about 4 cubic yards, ${quarter}, or about 2 cubic yards at ${eighth}`,
    ],
    [
      /one quarter full of junk is \$\d{1,3}(?:,\d{3})*/gi,
      `one quarter full of junk is ${quarter}`,
    ],
    [/(?:a |an )?quarter trailer is \$\d{1,3}(?:,\d{3})*/gi, `about 4 cubic yards is ${quarter}`],
    [/minimum or small load is \$\d{1,3}(?:,\d{3})*/gi, `minimum or small load is ${min}`],
    [/minimum load is \$\d{1,3}(?:,\d{3})*/gi, `minimum load is ${min}`],
    [/minimum load at \$\d{1,3}(?:,\d{3})*/gi, `minimum load at ${min}`],
    [/starts at \$\d{1,3}(?:,\d{3})* for a minimum load/gi, `starts at ${min} for a minimum load`],
    [
      /Our loads start at \$\d{1,3}(?:,\d{3})* and run to \$\d{1,3}(?:,\d{3})* for a full trailer/gi,
      `Our loads start at ${min} and run to ${full} for 14 cubic yards`,
    ],
    [
      /A treadmill on its own is \$\d{1,3}(?:,\d{3})*, which is the same as our minimum load/gi,
      `A treadmill on its own is ${treadmill}. The minimum for a pickup is ${min}`,
    ],
    [
      new RegExp(`(?<!to\\s)${MONEY}\\s+for a mattress(?!, depending on size)`, "gi"),
      mattressForPhrase(guide, tokens),
    ],
    [/from \$\d{1,3}(?:,\d{3})*\s+for a piano/gi, `${piano} for a piano`],
    [
      /starts at a \$\d{1,3}(?:,\d{3})* minimum and goes up by trailer fraction to \$\d{1,3}(?:,\d{3})* for a full trailer/gi,
      `starts at a ${min} minimum and goes up by whole cubic yards to ${full} for 14 cubic yards`,
    ],
    [/from \$1[25]0 for a minimum load to/gi, `from ${min} for a minimum load to`],
    [/\$\d{1,3}(?:,\d{3})*\s+for a quarter trailer/gi, `${quarter} for about 4 cubic yards`],
    [/\$\d{1,3}(?:,\d{3})*\s+for a half trailer/gi, `${half} for about 7 cubic yards`],
    [/\$\d{1,3}(?:,\d{3})*\s+for a 1\/8(?: of a)? trailer/gi, `${eighth} for 2 cubic yards`],
    [/\$\d{1,3}(?:,\d{3})*\s+for 1\/8 of a trailer/gi, `${eighth} for 2 cubic yards`],
    [/\$\d{1,3}(?:,\d{3})*\s+for 1\/4(?![\d/])/gi, `${quarter} for 1/4`],
    [/\$\d{1,3}(?:,\d{3})*\s+for 3\/8/gi, `${threeEighths} for 3/8`],
    [/\$\d{1,3}(?:,\d{3})*\s+for 1\/2(?![\d/])/gi, `${half} for 1/2`],
    [
      /from \$\d{1,3}(?:,\d{3})* for a minimum(?:\s+trailer)? load to \$\d{1,3}(?:,\d{3})* for a full trailer/gi,
      `from ${min} for a minimum load to ${full} for 14 cubic yards`,
    ],
    [
      /starting at \$\d{1,3}(?:,\d{3})* for a minimum load up to \$\d{1,3}(?:,\d{3})* for a full trailer/gi,
      `starting at ${min} for a minimum load up to ${full} for 14 cubic yards`,
    ],
    [
      /starts at \$\d{1,3}(?:,\d{3})* \(minimum load\) and tops out at \$\d{1,3}(?:,\d{3})*(?: for a full trailer| for 14 cubic yards)?/gi,
      `starts at ${min} (minimum load) and tops out at ${full} for 14 cubic yards`,
    ],
  ];
  for (const [pattern, replacement] of phrases) out = replacePhrase(out, pattern, replacement);

  out = out.replace(
    /\$\d{1,3}(?:,\d{3})*\s+for a full trailer/gi,
    (match, offset: number, whole: string) => {
      const window = whole.slice(Math.max(0, offset - 140), Math.min(whole.length, offset + 80));
      if (
        /brand\s+[a-z0-9]|competitor|\bjunk king\b|1-800|\bcollege hunks\b|\bloadup\b|national|average|typical|homeowners pay|\bangi\b/i.test(
          window,
        ) &&
        !/ez haulaway|our |published|we price/i.test(window)
      ) {
        return match;
      }
      return `${full} for 14 cubic yards`;
    },
  );

  out = out.replace(
    /The jump from the minimum to (a full trailer|14 cubic yards) is \$\d{1,3}(?:,\d{3})*/gi,
    (_match, target: string) =>
      tokens
        ? `The jump from the minimum to ${target} is from ${min} to ${full}`
        : `The jump from the minimum to ${target} is ${formatMoney(jump)}`,
  );

  out = replaceLoadLabels(out, guide, tokens);
  out = replaceFreonFees(out, guide, tokens);
  out = rewritePerYardSentences(out, guide, { min, rate, quarter, half, full });

  out = out.replace(
    new RegExp(
      `(mattress(?:es)?(?:\\s+removal)?)(\\s*(?:<\\/td>\\s*<td[^>]*>|\\s+is|\\s+are|\\s+for|\\s+at|\\s*\\())\\s*(?:${MONEY})(?:\\s+each)?${NOT_RANGE}`,
      "gi",
    ),
    (match, label: string, gap: string, offset: number, whole: string) => {
      const window = whole.slice(Math.max(0, offset - 80), Math.min(whole.length, offset + match.length + 80));
      if (thirdPartyMattress(window)) return match;
      const sized = sizedMattressPrice(`${label} ${window}`, guide, tokens);
      const price = sized ?? mattress;
      const cleanGap = /\(\s*$/.test(gap) ? gap.replace(/\s+$/, "") : gap.replace(/\s*$/, " ");
      return `${label}${cleanGap}${price}`;
    },
  );
  out = out.replace(
    new RegExp(
      `(box springs?(?:\\s*\\(add-on\\))?)(\\s*(?:<\\/td>\\s*<td[^>]*>|\\s+is|\\s+are|\\s+for|\\s+at)\\s*)\\$75(?![\\d,])${NOT_RANGE}(?!\\s+as an add-on)`,
      "gi",
    ),
    (_m, label: string, gap: string) =>
      /<\/td>/i.test(gap) ? `${label}${gap}${boxSpring}` : `${label}${gap}${boxSpring} as an add-on`,
  );
  out = out.replace(
    /(washer or dryer(?:\s+removal)?)([^$<.]{0,24})\$100(\s+per unit|\s+each)?/gi,
    (_m, label: string, gap: string) => `${label}${gap.replace(/\s*$/, " ")}${washer}`,
  );
  out = out.replace(
    /\$50 per hour per crew member/gi,
    `${laborWords(guide, tokens)} per hour per crew member`,
  );
  out = out.replace(
    /additional labor is \$50 per hour/gi,
    `additional labor is ${laborWords(guide, tokens)} per hour`,
  );
  out = out.replace(
    /(minimum or small load is\s*(?:<a\b[^>]*>)?)\$\d+(?:,\d{3})*/gi,
    (_match, prefix: string) => `${prefix}${min}`,
  );
  out = out.replace(
    new RegExp(
      `mattress and bulky item removal(<\\/a>)?\\s+service handles them for ${MONEY}(?:\\s+each)?${NOT_RANGE}`,
      "gi",
    ),
    (_match, close: string | undefined) =>
      `mattress and bulky item removal${close ?? ""} service handles them for ${mattress}`,
  );
  out = out.replace(/fits the \$150 minimum/gi, `fits the ${min} minimum`);
  out = out.replace(/Ours is \$150 for a small load/gi, `Ours is ${min} for a small load`);
  out = out.replace(/the \$150 minimum/gi, (match) =>
    `${match.startsWith("The") ? "The" : "the"} ${min} minimum`,
  );
  out = out.replace(/a \$150 minimum load/gi, (match) =>
    `${match.startsWith("A") ? "A" : "a"} ${min} minimum load`,
  );
  out = out.replace(
    /starting at \$150(?!\s*(?:to|–|-)\s*\$)/gi,
    (match, offset: number, whole: string) => {
      const window = whole.slice(Math.max(0, offset - 120), Math.min(whole.length, offset + 80));
      if (!/trailer|haul|our |published|ez haulaway/i.test(window)) return match;
      if (/per foot|per ft|fence length|homeowners pay|according to|guide/i.test(window))
        return match;
      return `starting at ${min}`;
    },
  );
  out = out.replace(
    /from \$150(?!\s*(?:to|–|-)\s*\$)/gi,
    (match, offset: number, whole: string) => {
      const window = whole.slice(Math.max(0, offset - 120), Math.min(whole.length, offset + 80));
      if (!/trailer|haul/i.test(window)) return match;
      if (/per foot|guide reports|homeowners pay/i.test(window)) return match;
      return `from ${min}`;
    },
  );

  out = rewriteCouchCopy(out, guide, tokens);
  return rewriteTrailerWording(out, guide, tokens);
}

/** Visible pricing language only. Trailer-as-vehicle mentions stay. */
function rewriteTrailerWording(input: string, guide: PriceGuide, tokens = false): string {
  const threeQuarter = yardWords(guide, 11, tokens);
  const min = minWords(guide, tokens);
  const escapedMin = min.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  let out = input;
  const phrases: [RegExp, string][] = [
    [
      /three-quarters of a trailer or more, which is \$650 and up/gi,
      `about 11 cubic yards or more, which is ${threeQuarter} and up`,
    ],
    [/three-quarters of a trailer/gi, "about 11 cubic yards"],
    [/roughly a quarter to a full trailer load/gi, "roughly 4 to 14 cubic yards"],
    [/quarter to a full trailer load/gi, "about 4 to 14 cubic yards"],
    [/a quarter to 14 cubic yards load/gi, "about 4 to 14 cubic yards"],
    [/roughly about 4 to 14 cubic yards/gi, "roughly 4 to 14 cubic yards"],
    [/one-eighth trailer tier/gi, "2 cubic yard tier"],
    [
      /can fall under the \$1[25]0 minimum or the \$150 for 2 cubic yards tier/gi,
      `can fall under the ${min} minimum`,
    ],
    [/three-quarter to full trailer/gi, "about 11 to 14 cubic yards"],
    [/half to three-quarter trailer/gi, "about 7 to 11 cubic yards"],
    [/quarter to half trailer range/gi, "range of about 4 to 7 cubic yards"],
    [/quarter to half trailer/gi, "about 4 to 7 cubic yards"],
    [/under a quarter trailer/gi, "under about 4 cubic yards"],
    [/(?:\b(?:a|an)\s+)?1\/4 to 3\/8 trailer/gi, "4 to 6 cubic yards"],
    [/3\/4 to a full trailer/gi, "11 to 14 cubic yards"],
    [/a 1\/4, 1\/2 or full trailer/gi, "4, 7 or 14 cubic yards"],
    [/(?:\b(?:a|an)\s+)?1\/4 and a 1\/2 trailer/gi, "4 and 7 cubic yards"],
    [/half-trailer to full-trailer range/gi, "range of about 7 to 14 cubic yards"],
    [/half-trailer to full-trailer/gi, "about 7 to 14 cubic yards"],
    [/half to a full trailer/gi, "about 7 to 14 cubic yards"],
    [/half-full trailer/gi, "half-full 14-yard trailer"],
    [/quarter-trailer job/gi, "4 cubic yard job"],
    [/quarter of the trailer/gi, "about 4 cubic yards"],
    [/trailer-load pricing/gi, "cubic-yard pricing"],
    [/trailer-load prices/gi, "cubic-yard prices"],
    [/trailer-load price list/gi, "cubic-yard price list"],
    [/trailer-load table/gi, "cubic-yard table"],
    [/trailer-load quote/gi, "volume quote"],
    [/trailer-load tiers/gi, "cubic-yard tiers"],
    [/trailer-load size/gi, "volume"],
    [/trailer-load model/gi, "cubic-yard model"],
    [/trailer-load service/gi, "cubic-yard service"],
    [/trailer-load price/gi, "volume price"],
    [/trailer-space schedule/gi, "cubic-yard price list"],
    [/published prices for trailer loads/gi, "published cubic-yard prices"],
    [/pricing based on trailer load/gi, "pricing based on volume"],
    [/price it as one trailer load/gi, "price it as one volume-based load"],
    [/minimum trailer load/gi, "minimum pickup"],
    [/priced by how much of the trailer your stuff takes up/gi, "priced by how many cubic yards your stuff takes up"],
    [/priced by how much trailer it fills/gi, "priced by how many cubic yards it fills"],
    [/how our trailer tiers map/gi, "how our cubic-yard prices map"],
    [/our trailer pricing as published/gi, "our cubic-yard pricing as published"],
    [/as a share of a trailer/gi, "by volume"],
    [/a small trailer share/gi, "a volume price"],
    [/They fill part of a trailer, and you pay for the part they fill/gi, "They fill some cubic yards, and you pay for those yards"],
    [/the share of a trailer or truck your items fill/gi, "how many cubic yards your items fill"],
    [
      /This is how we price: you pay for the space your junk takes/gi,
      "This is how we price: you pay for the cubic yards your junk takes",
    ],
    [/trailer-space pricing/gi, "cubic-yard pricing"],
    [/trailer-fraction table/gi, "cubic-yard price list"],
    [/how many truckloads or trailer fractions/gi, "how many cubic yards"],
    [/What a typical pile looks like in trailer fractions/gi, "What a typical pile looks like in cubic yards"],
    [/the lower the trailer fraction/gi, "the lower the price"],
    [/the next trailer fraction costs less/gi, "the next few cubic yards cost less"],
    [/match it to a trailer fraction/gi, "match it to how many cubic yards the pile fills"],
    [/quoted by the fraction of the trailer it fills/gi, "quoted by how many cubic yards it fills"],
    [/fraction-of-a-trailer price/gi, "volume price"],
    [/priced by how much trailer space it fills/gi, "priced by how many cubic yards it fills"],
    [/how much trailer space the job fills/gi, "how many cubic yards the job fills"],
    [/how much trailer space your stuff takes up/gi, "how many cubic yards your stuff takes up"],
    [/trailer space your items need/gi, "cubic yards your items need"],
    [/by trailer space/gi, "by volume"],
    [/than by trailer space/gi, "than by volume"],
    [/trailer space/gi, "volume"],
    [/prices by trailer load/gi, "prices by volume"],
    [/price by trailer load/gi, "price by volume"],
    [/priced by trailer load/gi, "priced by volume"],
    [/priced per trailer load/gi, "priced by volume"],
    [/pricing is by trailer load/gi, "pricing is by volume"],
    [/pricing is per trailer load/gi, "pricing is by volume"],
    [/price them by trailer load/gi, "price them by volume"],
    [/quote the job by trailer load/gi, "quote the job by volume"],
    [/quote you by trailer load/gi, "quote you by volume"],
    [/we quote by trailer load/gi, "we quote by volume"],
    [/by trailer load or by/gi, "by volume or by"],
    [/by trailer load/gi, "by volume"],
    [/per trailer load/gi, "by volume"],
    [/price by the trailer load/gi, "price by volume"],
    [/price by the trailer\b/gi, "price by volume"],
    [/By trailer fraction or item/gi, "By volume or item"],
    [/Our Denver-area trailer-load pricing/gi, "Our Denver-area cubic-yard pricing"],
    [/what hauling costs by trailer load/gi, "what hauling costs by volume"],
    [/every trailer load and item price/gi, "every volume price and item price"],
    [/bundled trailer-load pricing/gi, "bundled volume pricing"],
    [/Trailer-load pricing/g, "Cubic-yard pricing"],
    [/by how much of our trailer your debris fills/gi, "by how many cubic yards your debris fills"],
    [/by how much of our trailer your material fills/gi, "by how many cubic yards your material fills"],
    [/by how much of the trailer your debris fills/gi, "by how many cubic yards your debris fills"],
    [/how much of the trailer the job fills/gi, "how many cubic yards the job fills"],
    [/how much of the trailer it will fill/gi, "how many cubic yards it will fill"],
    [/how much space the debris takes up in our trailer/gi, "how many cubic yards the debris takes"],
    [/how much space your items take up in our trailer/gi, "how many cubic yards your items take"],
    [/the space your items take up in the trailer/gi, "the cubic yards your items take"],
    [/the amount of space your items take in the trailer/gi, "how many cubic yards your items take"],
    [/the space it takes in the trailer/gi, "the cubic yards it takes"],
    [/from a minimal load up to a full trailer/gi, "from a minimum pickup up to 14 cubic yards"],
    [/a half or full trailer/gi, "about 7 to 14 cubic yards"],
    [/weighing the trailer sizes/gi, "comparing cubic-yard prices"],
    [/a trailer minimum/gi, "our minimum pickup"],
    [/how much space the debris takes in the trailer/gi, "how many cubic yards the debris takes"],
    [/The amount of space everything takes up in the trailer is the main factor/gi, "How many cubic yards everything takes is the main factor"],
    [/goes up by trailer fraction/gi, "goes up by whole cubic yards"],
    [/priced by the trailer fraction it fills/gi, "priced by how many cubic yards it fills"],
    [/which trailer fraction your shed is likely to fill/gi, "about how many cubic yards your shed is likely to fill"],
    [/quote the trailer fraction/gi, "quote the cubic yards"],
    [/the about /gi, "about "],
    [
      /we charge by how much of our trailer your debris fills/gi,
      "we charge by how many cubic yards your debris fills",
    ],
    [
      /We price by how much of the trailer your material fills/gi,
      "We price by how many cubic yards your material fills",
    ],
    [
      /priced by how much of the trailer your stuff takes up/gi,
      "priced by how many cubic yards your stuff takes up",
    ],
    [
      /We price by how much space your items take in (?:our |the )?trailer/gi,
      "We price by how many cubic yards your items take",
    ],
    [
      /priced by how much space your items take in our trailer/gi,
      "priced by how many cubic yards your items take",
    ],
    [
      /We price by how much space the load takes up in our trailer/gi,
      "We price by how many cubic yards the load takes",
    ],
    [
      /We price by how much space your items fill in our trailer/gi,
      "We price by how many cubic yards your items fill",
    ],
    [
      /We price by how much space your material takes up in our trailer/gi,
      "We price by how many cubic yards your material takes",
    ],
    [
      /we price fence haul-away by the space it fills in (?:our |the )?trailer/gi,
      "we price fence haul-away by how many cubic yards it fills",
    ],
    [
      /prices fence haul-away by the space it fills in the trailer/gi,
      "prices fence haul-away by how many cubic yards it fills",
    ],
    [
      /We price by the space the items take in our trailer/gi,
      "We price by how many cubic yards the items take",
    ],
    [/falls in the quarter to half trailer range/gi, "is about 4 to 7 cubic yards"],
    [/in the range of about 4 to 7 cubic yards range/gi, "about 4 to 7 cubic yards"],
    [/often falls in the range of about 4 to 7 cubic yards/gi, "is often about 4 to 7 cubic yards"],
    [/falls in the range of about 4 to 7 cubic yards/gi, "is about 4 to 7 cubic yards"],
    [/might land in the range of about 7 cubic yards/gi, "might be about 7 cubic yards"],
    [/(?:falls|lands?) in the range of about 7 cubic yards/gi, "is about 7 cubic yards"],
    [/in the range of about 7 cubic yards/gi, "about 7 cubic yards"],
    [/a small volume charge/gi, "a volume price"],
    [new RegExp(`,?\\s*with loads from (?=${escapedMin}\\b)`, "gi"), ", from "],
    [new RegExp(`from ${escapedMin} for a minimum load up to`, "gi"), `from ${min} for a minimum pickup up to`],
    [/how much of the trailer the pile fills/gi, "how many cubic yards the pile fills"],
    [
      /How many cubic yards, or how much of a trailer, the pile fills/gi,
      "How many cubic yards the pile fills",
    ],
    [/how much of a trailer, the pile fills/gi, "how many cubic yards the pile fills"],
    [/no two sheds fill the same amount of trailer/gi, "no two sheds take the same number of cubic yards"],
    [/can take a much larger share of the trailer(?![\w'’]|\s+bed\b)/gi, "can take many more cubic yards"],
    [/fills more of the trailer(?![\w'’]|\s+bed\b)/gi, "takes more cubic yards"],
    [/fills more of a trailer(?![\w'’]|\s+bed\b)/gi, "takes more cubic yards"],
    [/A single trailer load is usually cheaper than several separate small pickups/gi, "One combined pickup is usually cheaper than several separate small pickups"],
    [/can share one trailer load/gi, "can share one pickup"],
    [
      new RegExp(`Our published loads run from ${escapedMin} for a minimum load`, "gi"),
      `Our published prices run from ${min} for a minimum pickup`,
    ],
    [/often more trailer loads to haul everything away/gi, "often more than one trip to haul everything away"],
    [/like a second trailer load/gi, "like a second trip"],
    [/an extra trailer load/gi, "an extra trip"],
    [/tight access, trailer loads,/gi, "tight access, extra trips,"],
    [/fit trailer loads efficiently/gi, "fit the haul efficiently"],
    [/takes more of the trailer(?![\w'’]|\s+bed\b)/gi, "takes more cubic yards"],
    [/>Full trailer</g, ">14 cubic yards<"],
    [/\ba about /g, "about "],
    [/\bA about /g, "About "],
  ];
  for (const [pattern, replacement] of phrases) out = replacePhrase(out, pattern, replacement);
  out = rewritePricedFractions(out);
  return tokens ? out : collapseRepeatedMinimumYards(out, guide);
}

/** 1 and 2 cubic yards currently share the minimum, so do not print that price twice. */
function collapseRepeatedMinimumYards(input: string, guide: PriceGuide): string {
  const min = formatMoney(guide.minimum);
  const two = yardPrice(guide, 2);
  if (min !== two) return input;
  const escaped = min.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  let out = input;
  out = out.replace(
    new RegExp(
      `starts at ${escaped} for a minimum or small load, ${escaped} for 2 cubic yards, `,
      "gi",
    ),
    `starts at a ${min} minimum, `,
  );
  out = replaceKeepingLeadCase(
    out,
    new RegExp(`A minimum or small load is ${escaped}, and 2 cubic yards is ${escaped}`, "gi"),
    `A minimum pickup, including 2 cubic yards, is ${min}`,
  );
  out = replaceKeepingLeadCase(
    out,
    new RegExp(`The minimum load is ${escaped} and 2 cubic yards is ${escaped}`, "gi"),
    `The minimum pickup, including 2 cubic yards, is ${min}`,
  );
  out = out.replace(
    new RegExp(
      `((?:The|the) minimum pickup, including 2 cubic yards, is ${escaped}), and both are listed`,
      "g",
    ),
    "$1, and it is listed",
  );
  out = out.replace(
    new RegExp(`${escaped} minimum, ${escaped} for 2 cubic yards, `, "gi"),
    `${min} minimum, `,
  );
  return out;
}

function rewritePricedFractions(input: string): string {
  const labels: [RegExp, string][] = [
    [/(?:\b(?:a|an)\s+)?7\/8 trailer/gi, "13 cubic yards"],
    [/(?:\b(?:a|an)\s+)?5\/8 trailer/gi, "9 cubic yards"],
    [/(?:\b(?:a|an)\s+)?3\/8 trailer/gi, "6 cubic yards"],
    [/(?:\b(?:a|an)\s+)?3\/4 trailer/gi, "11 cubic yards"],
    [/(?:\b(?:a|an)\s+)?1\/2 trailer/gi, "7 cubic yards"],
    [/(?:\b(?:a|an)\s+)?1\/4 trailer/gi, "4 cubic yards"],
    [/(?:\b(?:a|an)\s+)?1\/8(?: of a)? trailer/gi, "2 cubic yards"],
    [/(?:\b(?:a|an)\s+)?eighth of a trailer/gi, "2 cubic yards"],
    [/(?:\b(?:a|an)\s+)?quarter trailer/gi, "about 4 cubic yards"],
    [/(?:\b(?:a|an)\s+)?half trailer(?!\s+of\b)/gi, "about 7 cubic yards"],
    [/(?:\b(?:a|an)\s+)?full trailer(?=\s+(?:is|at|load\b)|,|\.|$)/gi, "14 cubic yards"],
  ];
  let out = input;
  for (const [pattern, replacement] of labels) {
    out = out.replace(pattern, (match, offset: number, whole: string) => {
      const window = whole.slice(Math.max(0, offset - 48), Math.min(whole.length, offset + match.length + 48));
      if (
        /brand\s+[a-z0-9]|competitor|\bjunk king\b|1-800|\bcollege hunks\b|\bloadup\b|national average|homeowners pay/i.test(
          window,
        ) &&
        !/ez haulaway|our |published|we price/i.test(window)
      ) {
        return match;
      }
      if (
        !/\$\d/.test(window) &&
        !window.includes("[[") &&
        !/price|priced|pricing|minimum|load size|published|rate/i.test(window)
      ) {
        return match;
      }
      return replacement;
    });
  }
  return out;
}

function rewritePerYardSentences(
  input: string,
  guide: PriceGuide,
  prices: { min: string; rate: string; quarter: string; half: string; full: string },
): string {
  const { min, rate, quarter, half, full } = prices;
  const volume = `${rate} per cubic yard in whole yards with a ${min} minimum`;
  let out = input;
  const phrases: [RegExp, string][] = [
    [
      /from \$1[25]0 for a minimum load to \$840 for a full trailer/gi,
      `from ${min} for a minimum pickup to ${full} for 14 cubic yards`,
    ],
    [
      /Our published rates run from \$1[25]0 for a minimum load to \$840 for a full trailer/gi,
      `Our published rates run from ${min} for a minimum pickup to ${full} for 14 cubic yards`,
    ],
    [
      /can fall under the \$1[25]0 minimum or the \$1[257]0 one-eighth trailer tier/gi,
      `can fall under the ${min} minimum`,
    ],
    [
      /from \$1[25]0 to \$840 per full trailer/gi,
      `from ${min} to ${full} for 14 cubic yards`,
    ],
    [
      /\$1[25]0 minimum, \$240 for a 1\/4 trailer, \$420 for a 1\/2 trailer, \$840 for a full trailer/gi,
      `${min} minimum, ${quarter} for about 4 cubic yards, ${half} for about 7 cubic yards, ${full} for 14 cubic yards`,
    ],
    [
      /prices run from \$1[25]0 for a minimum load to \$840 for a full trailer/gi,
      `prices run from ${min} for a minimum pickup to ${full} for 14 cubic yards`,
    ],
    [
      /from \$1[25]0 for a small load to \$840 for a full trailer/gi,
      `from ${min} for a small load to ${full} for 14 cubic yards`,
    ],
    [
      /Larger gyms are priced by trailer load: \$1[25]0 minimum, \$240 for a quarter trailer, \$420 for a half and \$840 for a full trailer/gi,
      `Larger gyms are priced by volume: ${min} minimum, ${quarter} for about 4 cubic yards, ${half} for about 7 cubic yards and ${full} for 14 cubic yards`,
    ],
    [
      /starting at \$\d{1,3}(?:,\d{3})* for a small load and \$\d{1,3}(?:,\d{3})* for (?:(?:a )?1\/8 trailer|2 cubic yards)/gi,
      `starting at ${min} for a small load`,
    ],
    [
      /Our published loads run from \$1[25]0 for a minimum load to \$840 for a full trailer/gi,
      `Our published loads run from ${min} for a minimum pickup to ${full} for 14 cubic yards`,
    ],
    [
      /loads from \$1[25]0 for a minimum load up to \$840 for a full trailer/gi,
      `from ${min} for a minimum pickup up to ${full} for 14 cubic yards`,
    ],
    [
      /Our Denver-area pricing is by trailer load: \$1[25]0 minimum, \$\d{1,3}(?:,\d{3})* for a 1\/4 trailer, \$\d{1,3}(?:,\d{3})* for a 1\/2 trailer, \$\d{1,3}(?:,\d{3})* for a full trailer/gi,
      `Our Denver-area pricing is ${volume}`,
    ],
    [
      /\$1[25]0 minimum, \$\d{1,3}(?:,\d{3})* for a 1\/4 trailer, \$\d{1,3}(?:,\d{3})* for a 1\/2 trailer, \$\d{1,3}(?:,\d{3})* for a full trailer/gi,
      `${min} minimum, ${quarter} for about 4 cubic yards, ${half} for about 7 cubic yards, ${full} for 14 cubic yards`,
    ],
    [
      /pricing starts at a \$1[25]0 minimum and goes up by trailer fraction to \$840 for a full trailer/gi,
      `pricing starts at a ${min} minimum and goes up by whole cubic yards to ${full} for 14 cubic yards`,
    ],
    [/\$150 to \$120/g, min],
    [/\$120 to \$150/g, min],
    [
      /fits on the scale from \$1[25]0 to \$840/gi,
      `fits on the scale from ${min} to ${full}`,
    ],
    [
      /prices from \$1[25]0 to \$840/gi,
      `prices from ${min} to ${full}`,
    ],
    [/priced from \$1[25]0(?!\s*(?:to|–|-)\s*\$)/gi, `priced from ${min}`],
    [
      /from \$1[25]0 for a small load to \$840 for a full 14-yard trailer/gi,
      `from ${min} for a small load to ${full} for a full 14-yard trailer`,
    ],
    [/Small loads start at \$1[25]0/gi, `Small loads start at ${min}`],
    [/Small jobs start at \$1[25]0/gi, `Small jobs start at ${min}`],
    [/Haulaway starts at \$1[25]0/gi, `Haulaway starts at ${min}`],
    [/jobs start at \$1[25]0/gi, `jobs start at ${min}`],
  ];
  for (const [pattern, replacement] of phrases) out = replacePhrase(out, pattern, replacement);

  out = out.replace(
    /starting at \$1[25]0(?!\s*(?:to|–|-)\s*\$)/gi,
    (match, offset: number, whole: string) => {
      const window = whole.slice(Math.max(0, offset - 120), Math.min(whole.length, offset + 80));
      if (/per foot|per ft|fence length|homeowners pay|according to|guide reports/i.test(window)) {
        return match;
      }
      if (!/trailer|haul|our |published|ez haulaway|denver/i.test(window)) return match;
      return `starting at ${min}`;
    },
  );

  out = out.replace(/\$120(?!\d)/g, (match, offset: number, whole: string) => {
    const window = whole.slice(Math.max(0, offset - 120), Math.min(whole.length, offset + 120));
    if (/\$120\s+to\s+\$300/.test(window)) return match;
    const before = whole.slice(Math.max(0, offset - 24), offset);
    const ezStartingPrice =
      /(?:start(?:s|ing)? at|priced from|prices from)\s*$/i.test(before) &&
      /small load|small job|haulaway|jobs |trailer|our |denver|ez haulaway|published/i.test(window);
    if (
      !ezStartingPrice &&
      /national|guide|homeowners pay|\bangi\b|near me|typical|average|fence|dump fee/i.test(window)
    ) {
      return match;
    }
    if (
      /brand\s+[a-z0-9]|competitor|\bjunk king\b|1-800|\bcollege hunks\b|\bloadup\b|\bparker junk\b|\bjolly junk\b|\baltitude hauling\b|another company|other compan/i.test(
        window,
      ) &&
      !/ez haulaway/i.test(window)
    ) {
      return match;
    }
    if (/minimum|small load|pickup|ez haulaway|our |published|trailer|scale from/i.test(window)) {
      return min;
    }
    return match;
  });

  out = out.replace(
    /(\$\d{1,3}(?:,\d{3})*)\s+to\s+(\$\d{1,3}(?:,\d{3})*)/g,
    (match, left: string, right: string, offset: number, whole: string) => {
      const a = Number(left.replace(/[$,]/g, ""));
      const b = Number(right.replace(/[$,]/g, ""));
      if (!(a > b)) return match;
      const window = whole.slice(Math.max(0, offset - 90), Math.min(whole.length, offset + 90));
      if (!/ez haulaway|our |published|minimum|trailer|cubic yard|pickup/i.test(window)) return match;
      if (/national|guide reports|homeowners pay|\bangi\b/i.test(window)) return match;
      return a === guide.minimum ? min : `${min} to ${full}`;
    },
  );
  return out;
}

export function rewriteEzPriceJson(value: unknown, guide: PriceGuide, tokens = false): unknown {
  if (typeof value === "string") return rewriteEzPriceText(value, guide, tokens);
  if (Array.isArray(value)) return value.map((entry) => rewriteEzPriceJson(entry, guide, tokens));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      out[key] = rewriteEzPriceJson(entry, guide, tokens);
    }
    return out;
  }
  return value;
}

/** Rewrite stale dollar copy into price tokens so a later live guide can fill them. */
export function rewriteEzPriceTokens(input: string, guide: PriceGuide): string {
  return rewriteEzPriceText(input, guide, true);
}

export function rewriteEzPriceJsonTokens(value: unknown, guide: PriceGuide): unknown {
  return rewriteEzPriceJson(value, guide, true);
}

/**
 * Rewrite couch tokens and stale couch prices before missing couch items
 * become the quote fallback, then fill the remaining tokens and rewrite again.
 */
export function fillBlogPriceText(value: string, guide: PriceGuide): string {
  const blogGuide = withBlogCouchPricing(guide);
  const rewritten = rewriteEzPriceText(value, blogGuide, true);
  return rewriteEzPriceText(priceText(rewritten, blogGuide), blogGuide);
}

export function fillBlogPriceJson(value: unknown, guide: PriceGuide): unknown {
  const blogGuide = withBlogCouchPricing(guide);
  if (typeof value === "string") return fillBlogPriceText(value, blogGuide);
  if (Array.isArray(value)) return value.map((entry) => fillBlogPriceJson(entry, guide));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) out[key] = fillBlogPriceJson(entry, guide);
    return out;
  }
  return value;
}
