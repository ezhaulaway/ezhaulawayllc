import {
  formatMoney,
  ITEM_CATALOG,
  priceText,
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

function itemWords(guide: PriceGuide, token: string): string {
  return priceText(`[[item:${token}]]`, guide);
}

function freonAmount(guide: PriceGuide): number | null {
  return guide.adjustments.find((adjustment) => adjustment.id === "freon")?.amountNumber ?? null;
}

function hotTubWords(guide: PriceGuide): string {
  return `${itemWords(guide, "hot-tub-small")} for a small tub, ${itemWords(guide, "hot-tub-standard")} for a standard spa (4–6 people), and ${itemWords(guide, "hot-tub-large")} for a large spa or swim spa`;
}

function couchWords(guide: PriceGuide): string {
  return `${itemWords(guide, "couch-small")} for a 2–3 seat couch, ${itemWords(guide, "sleeper-couch")} for a sleeper, and ${itemWords(guide, "sectional-large")} for a large sectional`;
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

function replaceLoadLabels(input: string, guide: PriceGuide): string {
  let out = input;
  for (const { pattern, eighths } of LOAD_LABELS) {
    const re = new RegExp(
      `(${pattern})((?:\\s*</t[dh]>\\s*<t[dh][^>]*>|\\s+is|\\s+at)?\\s*)\\$\\s?\\d{1,3}(?:,\\d{3})*`,
      "gi",
    );
    const yards = [2, 2, 4, 6, 7, 9, 11, 13, 14][eighths] ?? 2;
    const price = eighths === 0 ? formatMoney(guide.minimum) : yardPrice(guide, yards);
    const volumeLabel = eighths === 0 ? "Minimum / small load" : `${yards} cubic yards`;
    out = out.replace(re, (_match, _label: string, gap: string) => `${volumeLabel}${gap}${price}`);
  }
  return out;
}

function replacePhrase(input: string, pattern: RegExp, replacement: string): string {
  return input.replace(pattern, () => replacement);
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

function priceForRowLabel(label: string, guide: PriceGuide): string | null {
  const text = label.replace(/\s+/g, " ").trim();
  const volume = volumeRow(text);
  if (volume) return volume.yards == null ? formatMoney(guide.minimum) : yardPrice(guide, volume.yards);
  if (/^couches?(\s+removal)?$/i.test(text)) return couchWords(guide);
  if (/^mattress(?:es)?\b/i.test(text)) return itemWords(guide, "mattress");
  if (/^washer or dryer(\s+removal)?$/i.test(text)) return itemWords(guide, "washer-dryer");
  if (/^refrigerators?(\s+removal)?$/i.test(text)) return itemWords(guide, "fridge-full");
  if (/^treadmills?(\s+removal)?$/i.test(text)) return itemWords(guide, "treadmill");
  if (/^pianos?(\s+removal)?$/i.test(text)) return itemWords(guide, "piano");
  if (/^hot tubs?(\s+removal)?$/i.test(text)) return hotTubWords(guide);
  if (/freon/i.test(text)) {
    const fee = freonAmount(guide);
    return fee == null ? null : formatMoney(fee);
  }
  return null;
}

function rewritePriceTables(input: string, guide: PriceGuide): string {
  return input.replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi, (row) => {
    const cells = [...row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)];
    if (cells.length !== 2) return row;
    const label = plainCell(cells[0]?.[1] ?? "");
    const price = cells[1]?.[1] ?? "";
    if (!/\$/.test(price)) return row;
    const next = priceForRowLabel(label, guide);
    if (!next || !cells[1] || !cells[0]) return row;
    const volume = volumeRow(label);
    let nextRow = row.replace(cells[1][0], cells[1][0].replace(price, next));
    if (volume && volume.label !== label) {
      nextRow = nextRow.replace(cells[0][0], cells[0][0].replace(cells[0][1] ?? "", volume.label));
    }
    return nextRow;
  });
}

function replaceFreonFees(input: string, guide: PriceGuide): string {
  const fee = freonAmount(guide);
  if (fee == null) return input;
  const words = formatMoney(fee);
  return input.replace(/\$75(?!\s*(?:to|–|-)\s*\$)/gi, (match, offset: number, whole: string) => {
    const window = whole.slice(Math.max(0, offset - 90), Math.min(whole.length, offset + 90));
    if (!/freon|refrigerant/i.test(window)) return match;
    if (/per cubic|per yard|per load|per pile|guide reports|cited at/i.test(window)) return match;
    return words;
  });
}

export function rewriteEzPriceText(input: string, guide: PriceGuide): string {
  const min = formatMoney(guide.minimum);
  const eighth = yardPrice(guide, 2);
  const quarter = yardPrice(guide, 4);
  const threeEighths = yardPrice(guide, 6);
  const half = yardPrice(guide, 7);
  const threeQuarter = yardPrice(guide, 11);
  const full = yardPrice(guide, 14);
  const rate = formatMoney(guide.pricePerCubicYard);
  const mattress = itemWords(guide, "mattress");
  const washer = itemWords(guide, "washer-dryer");
  const fridge = itemWords(guide, "fridge-full");
  const treadmill = itemWords(guide, "treadmill");
  const piano = itemWords(guide, "piano");
  const freon = freonAmount(guide);
  const freonWords = freon == null ? "call or text for a quote" : formatMoney(freon);
  const washerEach = itemAmount(guide, "washer-dryer");
  const halfAmount = Math.max(guide.minimum, 7 * guide.pricePerCubicYard);
  const pair = washerEach == null ? null : washerEach * 2;
  const spread = Math.max(guide.minimum, 14 * guide.pricePerCubicYard);
  const minimum = guide.minimum;
  const jump = spread - minimum;

  let out = rewritePriceTables(input, guide);

  const couchSmall = itemWords(guide, "couch-small");
  const phrases: [RegExp, string][] = [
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
      /the \$\d{1,3}(?:,\d{3})* mattress price,\s*\$\d{1,3}(?:,\d{3})* for the couch/gi,
      `the ${mattress} mattress price, ${couchSmall} for the couch`,
    ],
    [
      /A basement that(?:'|’)s about half full of ordinary household items is \$\d{1,3}(?:,\d{3})*/gi,
      `A basement that’s about half full of ordinary household items is ${half}`,
    ],
    [/half-trailer range, which is \$\d{1,3}(?:,\d{3})*/gi, `about 7 cubic yards, which is ${half}`],
    [
      /Mattress removal with us is \$\d{1,3}(?:,\d{3})*/gi,
      `Mattress removal with us is ${mattress}`,
    ],
    [
      /Mattress removal:\s*\$\d{1,3}(?:,\d{3})*(?!\s*(?:to|–|-)\s*\$)/gi,
      `Mattress removal: ${mattress}`,
    ],
    [/1\/2 trailer \(\$\d{1,3}(?:,\d{3})*\)/gi, `7 cubic yards (${half})`],
    [/\$\d{1,3}(?:,\d{3})*\s+half-trailer job/gi, `${half} job of about 7 cubic yards`],
    [/\$450\s*(?:–|-|to)\s*\$850 for a hot tub/gi, hotTubWords(guide)],
    [/\$450\s*(?:–|-|to)\s*\$850/gi, hotTubWords(guide)],
    [
      /At \$60 per cushion, that(?:'|’)s \$180\./gi,
      `A 2–3 seat couch is ${itemWords(guide, "couch-small")}. A sleeper couch is ${itemWords(guide, "sleeper-couch")}. A large sectional is ${itemWords(guide, "sectional-large")}.`,
    ],
    [
      /so a three-cushion sofa is \$180/gi,
      `so a 2–3 seat couch is ${itemWords(guide, "couch-small")}, a sleeper is ${itemWords(guide, "sleeper-couch")}, and a large sectional is ${itemWords(guide, "sectional-large")}`,
    ],
    [
      /A three-cushion couch, for example, comes to \$180\./gi,
      `A 2–3 seat couch is ${itemWords(guide, "couch-small")}. A sleeper couch is ${itemWords(guide, "sleeper-couch")}. A large sectional is ${itemWords(guide, "sectional-large")}.`,
    ],
    [
      /A loveseat with two cushions comes to \$120\./gi,
      `A recliner or loveseat is ${itemWords(guide, "recliner")}.`,
    ],
    [/\$60 per cushion for a couch/gi, couchWords(guide)],
    [/\$60 per cushion/gi, couchWords(guide)],
    [/\$100 per unit for a washer or dryer/gi, `${washer} for a washer or dryer`],
    [/priced separately by cushion/gi, "priced as a whole couch, not by the cushion"],
    [
      /\$125\s*(?:–|-|to)\s*\$150 for the haul-away plus the \$75 Freon handling fee, so roughly \$200 to \$225 all in/gi,
      `${fridge} for the haul-away plus the ${freonWords} Freon handling fee, so ${
        itemAmount(guide, "fridge-full") != null && freon != null
          ? formatMoney((itemAmount(guide, "fridge-full") ?? 0) + freon)
          : "call or text for a quote"
      } all in`,
    ],
    [/\$125\s*(?:–|-|to)\s*\$150/gi, fridge],
    [
      /By item that would be \$\d{1,3}(?:,\d{3})* for the treadmill, \$\d{1,3}(?:,\d{3})* for the mattress and \$\d{1,3}(?:,\d{3})* for the couch\./gi,
      `By item that would be ${treadmill} for the treadmill, ${mattress} for the mattress and ${itemWords(guide, "couch-small")} for a 2–3 seat couch.`,
    ],
    [
      /If the furniture fills half a trailer, that(?:'|’)s \$\d{1,3}(?:,\d{3})* plus \$\d{1,3}(?:,\d{3})* for the pair, so \$\d{1,3}(?:,\d{3})* total\./gi,
      pair != null && halfAmount != null
        ? `If the furniture fills about 7 cubic yards, that’s ${half} plus ${formatMoney(pair)} for the pair, so ${formatMoney(halfAmount + pair)} total.`
        : `If the furniture fills about 7 cubic yards, that’s ${half} plus the washer and dryer prices, so call or text for a quote for the total.`,
    ],
    [/\$150 to \$175/g, min === eighth ? min : `${min} to ${eighth}`],
    [/\$275 to \$350/g, quarter === threeEighths ? quarter : `${quarter} to ${threeEighths}`],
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
      /starts at \$\d{1,3}(?:,\d{3})* for a minimum or small load, \$\d{1,3}(?:,\d{3})* for 1\/8 of a trailer, \$\d{1,3}(?:,\d{3})* for 1\/4, \$\d{1,3}(?:,\d{3})* for 3\/8, and \$\d{1,3}(?:,\d{3})* for 1\/2/gi,
      `starts at ${min} for a minimum or small load, ${eighth} for 2 cubic yards, ${quarter} for 4, ${threeEighths} for 6, and ${half} for 7`,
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
    [/quarter trailer is \$\d{1,3}(?:,\d{3})*/gi, `about 4 cubic yards is ${quarter}`],
    [/minimum or small load is \$\d{1,3}(?:,\d{3})*/gi, `minimum or small load is ${min}`],
    [/minimum load is \$\d{1,3}(?:,\d{3})*/gi, `minimum load is ${min}`],
    [/minimum load at \$\d{1,3}(?:,\d{3})*/gi, `minimum load at ${min}`],
    [/starts at \$\d{1,3}(?:,\d{3})* for a minimum load/gi, `starts at ${min} for a minimum load`],
    [
      /\$\d{1,3}(?:,\d{3})* minimum, \$\d{1,3}(?:,\d{3})* for a quarter trailer, \$\d{1,3}(?:,\d{3})* for a half and \$\d{1,3}(?:,\d{3})* for a full trailer/gi,
      `${min} minimum, ${quarter} for about 4 cubic yards, ${half} for about 7 cubic yards and ${full} for 14 cubic yards`,
    ],
    [
      /Our loads start at \$\d{1,3}(?:,\d{3})* and run to \$\d{1,3}(?:,\d{3})* for a full trailer/gi,
      `Our loads start at ${min} and run to ${full} for 14 cubic yards`,
    ],
    [
      /A treadmill on its own is \$\d{1,3}(?:,\d{3})*, which is the same as our minimum load/gi,
      `A treadmill on its own is ${treadmill}. The minimum for a pickup is ${min}`,
    ],
    [/\$\d{1,3}(?:,\d{3})*\s+for a mattress/gi, `${mattress} for a mattress`],
    [/from \$\d{1,3}(?:,\d{3})*\s+for a piano/gi, `${piano} for a piano`],
    [/\$\d{1,3}(?:,\d{3})*\s+for a full trailer/gi, `${full} for 14 cubic yards`],
    [/\$\d{1,3}(?:,\d{3})*\s+for a quarter trailer/gi, `${quarter} for about 4 cubic yards`],
    [/\$\d{1,3}(?:,\d{3})*\s+for a half trailer/gi, `${half} for about 7 cubic yards`],
    [/\$\d{1,3}(?:,\d{3})*\s+for a 1\/8(?: of a)? trailer/gi, `${eighth} for 2 cubic yards`],
    [/\$\d{1,3}(?:,\d{3})*\s+for 1\/8 of a trailer/gi, `${eighth} for 2 cubic yards`],
    [/\$\d{1,3}(?:,\d{3})*\s+for 1\/4(?![\d/])/gi, `${quarter} for 1/4`],
    [/\$\d{1,3}(?:,\d{3})*\s+for 3\/8/gi, `${threeEighths} for 3/8`],
    [/\$\d{1,3}(?:,\d{3})*\s+for 1\/2(?![\d/])/gi, `${half} for 1/2`],
    [
      /starts at a \$\d{1,3}(?:,\d{3})* minimum and goes up by trailer fraction to \$\d{1,3}(?:,\d{3})* for a full trailer/gi,
      `starts at a ${min} minimum and goes up by whole cubic yards to ${full} for 14 cubic yards`,
    ],
    [
      /from \$\d{1,3}(?:,\d{3})* for a minimum(?:\s+trailer)? load to \$\d{1,3}(?:,\d{3})* for a full trailer/gi,
      `from ${min} for a minimum load to ${full} for 14 cubic yards`,
    ],
    [
      /starting at \$\d{1,3}(?:,\d{3})* for a minimum load up to \$\d{1,3}(?:,\d{3})* for a full trailer/gi,
      `starting at ${min} for a minimum load up to ${full} for 14 cubic yards`,
    ],
    [
      /starts at \$\d{1,3}(?:,\d{3})* \(minimum load\) and tops out at \$\d{1,3}(?:,\d{3})* for a full trailer/gi,
      `starts at ${min} (minimum load) and tops out at ${full} for 14 cubic yards`,
    ],
    [
      /\$\d{1,3}(?:,\d{3})* minimum, \$\d{1,3}(?:,\d{3})* for a 1\/4 trailer, \$\d{1,3}(?:,\d{3})* for a 1\/2 trailer, \$\d{1,3}(?:,\d{3})* for a full trailer/gi,
      `${min} minimum, ${quarter} for 4 cubic yards, ${half} for 7 cubic yards, ${full} for 14 cubic yards`,
    ],
  ];
  for (const [pattern, replacement] of phrases) out = replacePhrase(out, pattern, replacement);

  out = out.replace(
    /The jump from the minimum to (a full trailer|14 cubic yards) is \$\d{1,3}(?:,\d{3})*/gi,
    (_match, target: string) =>
      `The jump from the minimum to ${target} is ${formatMoney(jump)}`,
  );

  out = replaceLoadLabels(out, guide);
  out = replaceFreonFees(out, guide);
  out = rewritePerYardSentences(out, guide, { min, rate, quarter, half, full });

  out = out.replace(
    /(mattress(?:es)?(?:\s+removal)?)(\s*(?:<\/td>\s*<td[^>]*>|\s+is|\s+are|\s+for|\s+at|\s*\())\s*\$100(?!\s*(?:to|–|-)\s*\$)/gi,
    (_m, label: string, gap: string) => `${label}${gap.replace(/\s*$/, " ")}${mattress}`,
  );
  out = out.replace(
    /(washer or dryer(?:\s+removal)?)([^$<.]{0,24})\$100(\s+per unit|\s+each)?/gi,
    (_m, label: string, gap: string) => `${label}${gap.replace(/\s*$/, " ")}${washer}`,
  );
  out = out.replace(
    /\$50 per hour per crew member/gi,
    `${formatMoney(guide.laborRate)} per hour per crew member`,
  );
  out = out.replace(
    /additional labor is \$50 per hour/gi,
    `additional labor is ${formatMoney(guide.laborRate)} per hour`,
  );
  out = out.replace(
    /(minimum or small load is\s*(?:<a\b[^>]*>)?)\$\d+(?:,\d{3})*/gi,
    (_match, prefix: string) => `${prefix}${min}`,
  );
  out = out.replace(
    /mattress and bulky item removal(<\/a>)?\s+service handles them for \$\d{1,3}(?:,\d{3})* each/gi,
    (_match, close: string | undefined) =>
      `mattress and bulky item removal${close ?? ""} service handles them for ${mattress} each`,
  );
  out = out.replace(/fits the \$150 minimum/gi, `fits the ${min} minimum`);
  out = out.replace(/Ours is \$150 for a small load/gi, `Ours is ${min} for a small load`);
  out = out.replace(/the \$150 minimum/gi, `the ${min} minimum`);
  out = out.replace(/a \$150 minimum load/gi, `a ${min} minimum load`);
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

  return rewriteTrailerWording(out, guide);
}

/** Visible pricing language only. Trailer-as-vehicle mentions stay. */
function rewriteTrailerWording(input: string, guide: PriceGuide): string {
  const threeQuarter = yardPrice(guide, 11);
  const min = formatMoney(guide.minimum);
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
    [/quarter to half trailer/gi, "about 4 to 7 cubic yards"],
    [/under a quarter trailer/gi, "under about 4 cubic yards"],
    [/1\/4 to 3\/8 trailer/gi, "4 to 6 cubic yards"],
    [/3\/4 to a full trailer/gi, "11 to 14 cubic yards"],
    [/a 1\/4, 1\/2 or full trailer/gi, "4, 7 or 14 cubic yards"],
    [/1\/4 and a 1\/2 trailer/gi, "4 and 7 cubic yards"],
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
    [/price it as one trailer load/gi, "price it as one volume"],
    [/minimum trailer load/gi, "minimum pickup"],
    [/priced by how much of the trailer your stuff takes up/gi, "priced by how many cubic yards your stuff takes up"],
    [/priced by how much trailer it fills/gi, "priced by how many cubic yards it fills"],
    [/how our trailer tiers map/gi, "how our cubic-yard prices map"],
    [/our trailer pricing as published/gi, "our cubic-yard pricing as published"],
    [/as a share of a trailer/gi, "by volume"],
    [/a small trailer share/gi, "a small volume charge"],
    [/They fill part of a trailer, and you pay for the part they fill/gi, "They fill some cubic yards, and you pay for those yards"],
    [/the share of a trailer or truck your items fill/gi, "how many cubic yards your items fill"],
    [
      /This is how we price: you pay for the space your junk takes/gi,
      "This is how we price: you pay for the cubic yards your junk takes",
    ],
    [/trailer-space pricing/gi, "cubic-yard pricing"],
    [/trailer-fraction table/gi, "cubic-yard price list"],
    [/trailer fractions/gi, "cubic yards"],
    [/trailer fraction/gi, "cubic yard volume"],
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
    [/every trailer load and item price/gi, "every volume and item price"],
    [/bundled trailer-load pricing/gi, "bundled volume pricing"],
    [/Trailer-load pricing/g, "Cubic-yard pricing"],
    [/7\/8 trailer/gi, "13 cubic yards"],
    [/5\/8 trailer/gi, "9 cubic yards"],
    [/3\/8 trailer/gi, "6 cubic yards"],
    [/3\/4 trailer/gi, "11 cubic yards"],
    [/1\/2 trailer/gi, "7 cubic yards"],
    [/1\/4 trailer/gi, "4 cubic yards"],
    [/1\/8(?: of a)? trailer/gi, "2 cubic yards"],
    [/eighth of a trailer/gi, "2 cubic yards"],
    [/quarter trailer/gi, "about 4 cubic yards"],
    [/half trailer/gi, "about 7 cubic yards"],
    [/for a full trailer/gi, "for 14 cubic yards"],
    [/a full trailer is/gi, "14 cubic yards is"],
    [/to a full trailer/gi, "to 14 cubic yards"],
    [/full trailer at/gi, "14 cubic yards at"],
    [/or a full trailer/gi, "or 14 cubic yards"],
    [/half or full trailer/gi, "about 7 to 14 cubic yards"],
    [/>Full trailer</g, ">14 cubic yards<"],
    [/\ba about\b/gi, "about"],
    [/in the about /gi, "in the range of about "],
    [/might be a about /gi, "might be about "],
    [/>cubic-yard pricing</g, ">Cubic-yard pricing<"],
  ];
  for (const [pattern, replacement] of phrases) out = replacePhrase(out, pattern, replacement);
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
      /starting at \$1[25]0 for a small load and \$1[25]0 for a 1\/8 trailer/gi,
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
      /Our Denver-area pricing is by trailer load: \$1[25]0 minimum, \$240 for a 1\/4 trailer, \$420 for a 1\/2 trailer, \$840 for a full trailer/gi,
      `Our Denver-area pricing is ${volume}`,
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
      /national|guide|homeowners pay|angi|near me|typical|average|fence|dump fee/i.test(window)
    ) {
      return match;
    }
    if (
      /brand\s+[a-z0-9]|competitor|junk king|1-800|college hunks|loadup|parker junk|jolly junk|altitude hauling|another company|other compan/i.test(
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
      if (/national|guide reports|homeowners pay|angi/i.test(window)) return match;
      return a === Number(min.replace(/[$,]/g, "")) ? min : `${min} to ${full}`;
    },
  );
  return out;
}

export function rewriteEzPriceJson(value: unknown, guide: PriceGuide): unknown {
  if (typeof value === "string") return rewriteEzPriceText(value, guide);
  if (Array.isArray(value)) return value.map((entry) => rewriteEzPriceJson(entry, guide));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) out[key] = rewriteEzPriceJson(entry, guide);
    return out;
  }
  return value;
}

/** Price tokens first, then the same stale-dollar rewrite imported posts already use. */
export function fillBlogPriceText(value: string, guide: PriceGuide): string {
  return rewriteEzPriceText(priceText(value, guide), guide);
}

export function fillBlogPriceJson(value: unknown, guide: PriceGuide): unknown {
  if (typeof value === "string") return fillBlogPriceText(value, guide);
  if (Array.isArray(value)) return value.map((entry) => fillBlogPriceJson(entry, guide));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) out[key] = fillBlogPriceJson(entry, guide);
    return out;
  }
  return value;
}
