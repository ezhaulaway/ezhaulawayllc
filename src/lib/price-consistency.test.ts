import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cityFaqs } from "@/content/city-faqs";
import { services } from "@/content/services";
import { locations } from "@/content/locations";
import { LIVE_CITIES } from "@/content/live-pages";
import { locations as navLocations } from "@/content/navigation";
import { SERVICE_AREAS } from "@/content/service-areas";
import { BUSINESS_ID, PHONE } from "@/content/site";
import { buildLlmsText } from "@/lib/llms-text";
import {
  buildEstimatorInstructions,
  displayAdjustmentLabel,
  eighthPrice,
  formatDiscount,
  formatMoney,
  heavyYardAmount,
  ITEM_CATALOG,
  normalizeFeed,
  priceText,
  publicPricing,
  QUOTE_ONLY,
  sleeperCouchAmount,
  SNAPSHOT_GUIDE,
  travelPhrase,
  type PriceGuide,
} from "@/lib/price-guide";
import { setGuide } from "@/lib/price-store";
import snapshotJson from "@/content/price-snapshot.json";

function walkFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "routeTree.gen.ts") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walkFiles(path, out);
    else if (/\.(ts|tsx)$/.test(name) && !name.endsWith(".test.ts")) out.push(path);
  }
  return out;
}

function stamp(base: PriceGuide): PriceGuide {
  const guide: PriceGuide = structuredClone(base);
  guide.version = "fixture-price-guide";
  guide.live = false;
  guide.source = "snapshot";
  guide.minimum = 11111;
  guide.laborRate = 22222;
  guide.pricePerCubicYard = 33333;
  for (const load of guide.loads) load.price = 30000 + load.eighths;
  guide.specialty.forEach((item, index) => {
    item.amount = 40000 + index;
    item.price = formatMoney(item.amount);
  });
  guide.adjustments.forEach((adjustment, index) => {
    adjustment.amountNumber = 50000 + index;
    adjustment.amount = formatMoney(adjustment.amountNumber);
  });
  const travel = guide.adjustments.find((adjustment) =>
    /distance fee|travel fee/i.test(adjustment.label),
  );
  if (!travel) throw new Error("fixture has no travel adjustment");
  travel.label = "Distance fee — job more than 42 miles from Parker";
  travel.amountNumber = 50077;
  travel.amount = formatMoney(50077);
  guide.discounts.forEach((discount, index) => {
    discount.amountNumber = 60000 + index;
    discount.amount = formatMoney(discount.amountNumber);
  });
  return guide;
}

const PRICE_TOKEN = /\[\[(?:min|labor|rate|travel|yd:[^\]]+|load:[^\]]+|item:[^\]]+|adj:[^\]]+|heavy:min)\]\]/g;

function renderedSite(guide: PriceGuide): string {
  setGuide(guide);
  const fromSource = walkFiles("src").flatMap(
    (path) => readFileSync(path, "utf8").match(PRICE_TOKEN) ?? [],
  );
  return [
    priceText(fromSource.join("\n"), guide),
    buildLlmsText(guide),
    buildEstimatorInstructions(guide),
    JSON.stringify(publicPricing(guide)),
    priceText(
      cityFaqs("Monument")
        .map((row) => row.join(" "))
        .join("\n"),
      guide,
    ),
    locations
      .map(
        (location) =>
          `${location.city} ${location.intro} ${(location.content ?? []).map((section) => section.paragraphs.join(" ")).join(" ")}`,
      )
      .join("\n"),
  ].join("\n");
}

describe("one price guide", () => {
  const fixture = stamp(SNAPSHOT_GUIDE);

  it("rejects a feed that does not name its own prices", () => {
    expect(normalizeFeed(null, { live: true, source: "ez-crew" })).toBeNull();
    expect(
      normalizeFeed(
        { minimum: 120, laborRate: 50, loads: [{ label: "Mystery", price: 999 }] },
        { live: true, source: "ez-crew" },
      ),
    ).toBeNull();
    const reversed = {
      ...(snapshotJson as object),
      loads: [...(snapshotJson as { loads: unknown[] }).loads].reverse(),
    };
    const guide = normalizeFeed(reversed, { live: true, source: "ez-crew" });
    expect(guide?.loads.find((load) => load.eighths === 1)?.price).toBe(150);
    expect(guide?.loads.find((load) => load.eighths === 2)?.label).toMatch(/1\/4/);
    expect(eighthPrice(guide!, 2)).toBe("$240");
    expect(eighthPrice(guide!, 1)).not.toBe(eighthPrice(guide!, 2));
  });

  it("uses the validated snapshot when the feed is missing, with no hand-kept ladder", () => {
    expect(SNAPSHOT_GUIDE.minimum).toBe(150);
    expect(SNAPSHOT_GUIDE.pricePerCubicYard).toBe(60);
    expect(SNAPSHOT_GUIDE.loads.find((load) => load.eighths === 8)?.price).toBe(840);
    expect(SNAPSHOT_GUIDE.specialty.map((item) => item.item)).toContain(
      "Fridge / Freezer (full size)",
    );
    expect(
      SNAPSHOT_GUIDE.specialty.find((item) => item.item === "Fridge / Freezer (full size)")?.amount,
    ).toBe(200);
    expect(SNAPSHOT_GUIDE.specialty.find((item) => item.item === "AC unit")?.amount).toBe(200);
    expect(priceText("[[item:fridge-full]]", SNAPSHOT_GUIDE)).toBe("$200");
    expect(SNAPSHOT_GUIDE.specialty.map((item) => item.item)).toEqual(
      expect.arrayContaining([
        "Mattress — twin / twin XL",
        "Mattress — full",
        "Mattress — queen",
        "Mattress — king / cal king",
        "Box spring (add-on)",
      ]),
    );
    expect(SNAPSHOT_GUIDE.specialty.map((item) => item.item)).not.toContain("Mattress");
    expect(SNAPSHOT_GUIDE.specialty.map((item) => item.item)).not.toContain("Box spring");
    expect(SNAPSHOT_GUIDE.specialty.map((item) => item.item)).not.toContain("Couch");
    expect(SNAPSHOT_GUIDE.specialty.map((item) => item.item)).not.toContain("Couch small (2-3 seat)");
    expect(SNAPSHOT_GUIDE.specialty.map((item) => item.item)).not.toContain("Sleeper Couch");
    expect(SNAPSHOT_GUIDE.specialty.map((item) => item.item)).not.toContain(
      "Sectional couch large (6+ seats)",
    );
    expect(
      SNAPSHOT_GUIDE.adjustments.find((adjustment) => adjustment.id === "sleeper-couch-add-on-each-5")
        ?.amountNumber,
    ).toBe(100);
    expect(
      priceText("[[min]] [[rate]] [[yd:3]] [[yd:7]] [[yd:14]] [[load:8]] [[heavy:min]] [[item:Couch]] [[item:Hot tub]] [[adj:freon]] [[adj:heavy]]", SNAPSHOT_GUIDE),
    ).toBe("$150 $60 $180 $420 $840 $840 $200 call or text for a quote call or text for a quote $100 $100");
  });

  it("propagates one fixture through pages, schema text, llms, the estimator, and the pricing tool", () => {
    const text = renderedSite(fixture);
    expect(text).toContain(formatMoney(fixture.minimum));
    expect(text).toContain(formatMoney(33333));
    expect(text).toContain(formatMoney(466662));
    expect(text).toContain("42 miles");
    expect(text).toContain(formatMoney(50077));
    expect(text).toContain(formatMoney(22222));
    expect(text).toContain("fixture-price-guide");
    expect(publicPricing(fixture).version).toBe("fixture-price-guide");
    expect(buildEstimatorInstructions(fixture)).toContain(formatMoney(fixture.minimum));
    expect(buildEstimatorInstructions(fixture)).not.toMatch(
      /\+\/-\s*\$50|\$150 minimum|\$60 per cushion/,
    );
    expect(text).not.toContain("per cushion");
    expect(text).not.toMatch(PRICE_TOKEN);
    const source = walkFiles("src")
      .filter(
        (path) => !path.endsWith("blog-ez-prices.ts") && !path.endsWith("blog-ez-prices.test.ts"),
      )
      .map((path) => readFileSync(path, "utf8"))
      .join("\n");
    for (const banned of ["$800", "per cushion", "$60 per", "pricing#instant-estimate", "?? 800"]) {
      expect(source, banned).not.toContain(banned);
    }
    const scanned = text.replaceAll("min 4 bags / $120", "min 4 bags");
    const dollars = [...scanned.matchAll(/\$\d[\d,]*/g)].map((match) =>
      Number(match[0].replace(/[$,]/g, "")),
    );
    const allowed = new Set<number>([
      fixture.minimum,
      fixture.laborRate,
      fixture.pricePerCubicYard,
      ...Array.from({ length: 14 }, (_, index) => Math.max(fixture.minimum, (index + 1) * fixture.pricePerCubicYard)),
      ...Array.from({ length: 14 }, (_, index) => {
        const rate = fixture.adjustments.find((adjustment) => adjustment.id === "heavy")?.amountNumber ?? 0;
        return Math.max(fixture.minimum, (index + 1) * rate);
      }),
      ...Array.from({ length: 14 }, (_, index) => {
        const rate =
          fixture.adjustments.find((adjustment) => adjustment.id === "wood-flooring-siding-4")
            ?.amountNumber ?? 0;
        return Math.max(fixture.minimum, (index + 1) * rate);
      }),
      (fixture.adjustments.find((adjustment) => adjustment.id === "heavy")?.amountNumber ?? 0) +
        2 * fixture.pricePerCubicYard,
      (fixture.adjustments.find((adjustment) => adjustment.id === "heavy")?.amountNumber ?? 0) +
        fixture.pricePerCubicYard,
      Math.max(fixture.minimum, 2 * fixture.pricePerCubicYard) +
        (fixture.adjustments.find((adjustment) => adjustment.id === "sleeper-couch-add-on-each-5")
          ?.amountNumber ?? 0),
      Math.max(fixture.minimum, 3 * fixture.pricePerCubicYard) +
        (fixture.adjustments.find((adjustment) => adjustment.id === "sleeper-couch-add-on-each-5")
          ?.amountNumber ?? 0),
      ...fixture.loads.map((load) => load.price),
      ...fixture.specialty.map((item) => item.amount ?? -1),
      ...fixture.adjustments.map((adjustment) => adjustment.amountNumber ?? -1),
      ...fixture.discounts.map((discount) => discount.amountNumber ?? -1),
      100, // promo threshold Ben still needs to confirm
      1_000_000,
      2_000_000,
    ]);
    const unexpected = [...new Set(dollars.filter((amount) => !allowed.has(amount)))];
    expect(unexpected).toEqual([]);
  });

  it("keeps units on explicit items and does not fuzzy-match money", () => {
    expect(priceText("A standard spa is [[item:hot-tub-standard]].", SNAPSHOT_GUIDE)).toBe(
      "A standard spa is $500 flat rate.",
    );
    expect(priceText("[[item:washer-dryer]]", SNAPSHOT_GUIDE)).toBe("$100 each");
    expect(priceText("[[item:piano]]", SNAPSHOT_GUIDE)).toBe("starting at $375");
    const renderedCopy = walkFiles("src")
      .map((path) => priceText(readFileSync(path, "utf8"), SNAPSHOT_GUIDE))
      .join("\n");
    expect(renderedCopy).not.toMatch(/starting at starting at/i);
    expect(renderedCopy).not.toMatch(/\bstart at starting at\b/i);
    const furniture = services.find((service) => service.slug === "furniture-removal");
    const taken = furniture?.sections.find(
      (section) => section.heading === "What furniture we take",
    );
    expect(taken?.text).toMatch(/Pianos are starting at \$[\d,]+\./);
    expect(taken?.text).not.toMatch(/starting at starting at/i);
    expect(priceText("[[item:couch-small]]", SNAPSHOT_GUIDE)).toContain(
      "priced by volume at $60 per cubic yard",
    );
    expect(priceText("[[item:couch-small]]", SNAPSHOT_GUIDE)).not.toBe("$150");
    expect(priceText("[[item:sleeper-couch]]", SNAPSHOT_GUIDE)).toContain("$100");
    expect(priceText("[[item:sectional-large]]", SNAPSHOT_GUIDE)).not.toBe("$350");
    expect(priceText("[[item:couch-small]]", SNAPSHOT_GUIDE)).not.toContain("cushion");
    expect(priceText("[[adj:sleeper-couch-add-on-each-5]]", SNAPSHOT_GUIDE)).toBe("$100");
    expect(priceText("[[item:mattress-twin]]", SNAPSHOT_GUIDE)).toBe("$150");
    expect(priceText("[[item:mattress-full]]", SNAPSHOT_GUIDE)).toBe("$165");
    expect(priceText("[[item:mattress-queen]]", SNAPSHOT_GUIDE)).toBe("$175");
    expect(priceText("[[item:mattress-king]]", SNAPSHOT_GUIDE)).toBe("$200");
    expect(priceText("[[item:box-spring]]", SNAPSHOT_GUIDE)).toBe("$75");
    expect(priceText("[[item:mattress]]", SNAPSHOT_GUIDE)).toBe("$150 to $200 depending on size");
    expect(priceText("[[item:Mattress]]", SNAPSHOT_GUIDE)).toBe(QUOTE_ONLY);
    expect(priceText("[[item:Box spring]]", SNAPSHOT_GUIDE)).toBe(QUOTE_ONLY);
    expect(ITEM_CATALOG["box-spring"]?.feedItem).toBe("Box spring (add-on)");
    expect(Object.values(ITEM_CATALOG).map((entry) => entry.feedItem)).not.toContain("Mattress");
    expect(Object.values(ITEM_CATALOG).map((entry) => entry.feedItem)).not.toContain("Box spring");
    expect(
      priceText(
        "[[item:Couch]] [[item:Refrigerator (full size)]] [[item:not-listed]] [[load:99]]",
        SNAPSHOT_GUIDE,
      ),
    ).toBe(`${QUOTE_ONLY} ${QUOTE_ONLY} ${QUOTE_ONLY} ${QUOTE_ONLY}`);
    expect(Object.keys(ITEM_CATALOG)).toContain("fridge-full");
  });

  it("states the military discount as dollars off and hides the retired TV promo", () => {
    const military = SNAPSHOT_GUIDE.discounts.find((discount) => /military/i.test(discount.label));
    expect(military).toBeTruthy();
    expect(formatDiscount(military!).amount).toBe("$25 off");
    expect(SNAPSHOT_GUIDE.discounts.some((discount) => /tv|computer/i.test(discount.label))).toBe(
      false,
    );
    expect(buildLlmsText(SNAPSHOT_GUIDE)).not.toMatch(/free tv/i);
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).toContain("$25 off");
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).not.toMatch(/free tv|over \$100/i);
  });

  it("explains the instant-estimate range with guide prices and Ben's Nov 30 examples", async () => {
    setGuide(SNAPSHOT_GUIDE);
    const source = readFileSync("src/routes/instant-estimate.tsx", "utf8");
    const rendered = priceText(source, SNAPSHOT_GUIDE);
    expect(source).toContain("How we set your range");
    expect(rendered).toContain("starts at our $150 minimum");
    expect(rendered).toContain("does not go under our $150 minimum");
    expect(rendered).toContain("leaves a cushion in the range");
    expect(rendered).toContain("usually lands in the middle");
    expect(rendered).toContain("A recliner or loveseat on its own is $150");
    expect(rendered).not.toContain("a recliner or loveseat is $125");
    expect(rendered).toContain("Couches, sofas, and sectionals are priced by volume at $60 per cubic yard");
    expect(rendered).toContain("A 2 cubic yard sleeper is the $150 minimum plus $100");
    expect(rendered).toContain("a 3 cubic yard sleeper is $180 plus $100");
    expect(rendered).toContain("We apply the $150 minimum first, then add the sleeper charge");
    expect(rendered).not.toContain("The floor applies before the add-on");
    expect(rendered).not.toContain("Example: a 2 cubic yard sleeper");
    expect(rendered).not.toMatch(/a small couch \(2 to 3 seats\) is \$150/i);
    expect(rendered).not.toContain("A large sectional on the list is $350");
    expect(rendered).not.toContain("about $60 a cushion");
    expect(rendered).toContain("not a binding final price");
    expect(rendered).toContain("before we load anything");
    expect(rendered).not.toContain("[[");
    expect(source).not.toContain("per cushion");
    expect(source).not.toContain("$60 per");
    const { Route } = await import("@/routes/instant-estimate");
    const head = Route.options.head;
    if (typeof head !== "function") throw new Error("instant-estimate head is missing");
    const result = (await head({} as never)) as { scripts?: Array<{ children?: unknown }> };
    const graph = JSON.parse(String(result.scripts?.[0]?.children)) as {
      "@graph": Array<{
        "@type"?: string;
        mainEntity?: Array<{ name?: string; acceptedAnswer?: { text?: string } }>;
      }>;
    };
    const faq = graph["@graph"].find((node) => node["@type"] === "FAQPage");
    const answer = faq?.mainEntity?.find(
      (item) => item.name === "How do you set the low and high on the estimate?",
    )?.acceptedAnswer?.text;
    expect(answer).toContain("$150");
    expect(answer).toContain("leaves a cushion in the range");
    expect(answer).toContain("Couches, sofas, and sectionals are priced by volume at $60 per cubic yard");
    expect(answer).toContain("A 2 cubic yard sleeper is the $150 minimum plus $100");
    expect(answer).toContain("a 3 cubic yard sleeper is $180 plus $100");
    expect(answer).toContain("We apply the $150 minimum first, then add the sleeper charge");
    expect(answer).not.toContain("The floor applies before the add-on");
    expect(answer).not.toContain("About $60 a cushion");
    expect(answer).not.toContain("[[");
  });

  it("prices heavy material on its own, with the job minimum as the floor", () => {
    expect(priceText("[[heavy:min]]", SNAPSHOT_GUIDE)).toBe("$200");
    expect(SNAPSHOT_GUIDE.adjustments.find((adjustment) => adjustment.id === "heavy")?.label).not.toMatch(
      /2 yd/,
    );
    expect(heavyYardAmount(SNAPSHOT_GUIDE, 1)).toBe(150);
    expect(heavyYardAmount(SNAPSHOT_GUIDE, 2)).toBe(200);
    expect(heavyYardAmount(SNAPSHOT_GUIDE, 3)).toBe(300);
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).toContain(
      "A fridge, freezer, or AC picked up by itself is $200, and that price includes Freon removal",
    );
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).not.toMatch(
      /Two or more of those units alone are \$200 each/i,
    );
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).toContain(
      "add $100 Freon per unit",
    );
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).toContain(
      "a job that is only this item is $150",
    );
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).toContain(
      "Box spring (add-on): $75",
    );
    expect(sleeperCouchAmount(SNAPSHOT_GUIDE, 2)).toBe(250);
    expect(sleeperCouchAmount(SNAPSHOT_GUIDE, 3)).toBe(280);
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).toContain(
      "Example: a 2 cubic yard sleeper is $150 + $100 = $250",
    );
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).toContain(
      "Example: a 3 cubic yard sleeper is $180 + $100 = $280",
    );
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).toContain(
      "The sleeper add-on is not a standalone item",
    );
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).not.toContain("Couch small (2-3 seat)");
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).not.toContain("Sleeper Couch:");
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).not.toContain(
      "Sectional couch large (6+ seats)",
    );
    expect(buildLlmsText(SNAPSHOT_GUIDE)).not.toContain("Small couch (2–3 seats): $150");
    expect(buildLlmsText(SNAPSHOT_GUIDE)).not.toContain("Sleeper couch: $250");
    expect(buildLlmsText(SNAPSHOT_GUIDE)).not.toContain("Large sectional: $350");
    expect(buildLlmsText(SNAPSHOT_GUIDE)).toContain(
      "Couches, sofas, and sectionals: priced by volume at $60 per cubic yard",
    );
    expect(buildLlmsText(SNAPSHOT_GUIDE)).toContain(
      "We apply the $150 minimum first, then add the sleeper charge",
    );
    expect(buildLlmsText(SNAPSHOT_GUIDE)).toContain(
      "A 2 cubic yard sleeper is the $150 minimum plus $100, and a 3 cubic yard sleeper is $180 plus $100",
    );
    expect(buildLlmsText(SNAPSHOT_GUIDE)).not.toContain("The floor applies before the add-on");
    expect(buildLlmsText(SNAPSHOT_GUIDE)).not.toContain("The sleeper add-on is not a standalone item");
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE, { city: "Castle Rock" })).toContain(
      "CUSTOMER CITY: Castle Rock",
    );
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).toContain(
      "1 cubic yard of heavy material alone is $150",
    );
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).toContain(
      "2 cubic yards of heavy material: $200",
    );
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).not.toMatch(
      /2 cubic yard minimum|2 yd³ minimum|2-yard minimum/i,
    );
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).toMatch(
      /Heavy materials and wood, flooring, and siding are not add-ons on top of the regular volume price/,
    );
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).toContain(
      "apply the $150 minimum once to the job total",
    );
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).toContain(
      "1 cubic yard of heavy material plus 2 cubic yards of ordinary junk is $100 + $120 = $220",
    );
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).toContain(
      "1 cubic yard of concrete plus 1 cubic yard of junk is $100 + $60 = $160",
    );
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).toContain(
      "Price wood, flooring, and siding debris on their own at $80 per cubic yard",
    );
    expect(buildEstimatorInstructions(SNAPSHOT_GUIDE)).toContain("2 cubic yards alone are $160");
    expect(
      displayAdjustmentLabel(
        "Heavy materials (concrete, dirt, rock, tile, shingles) — per cubic yard, 2 yd³ minimum, priced on their own",
      ),
    ).toBe(
      "Heavy materials (concrete, dirt, rock, tile, shingles) — per cubic yard, priced on their own",
    );
    expect(
      displayAdjustmentLabel(
        "Heavy materials (concrete, dirt, rock, tile, shingles) — per cubic yard, priced on their own",
      ),
    ).toBe(
      "Heavy materials (concrete, dirt, rock, tile, shingles) — per cubic yard, priced on their own",
    );
    const rendered = [
      priceText(
        readFileSync("src/content/blog-links.ts", "utf8") +
          readFileSync("src/content/scheduled-posts.ts", "utf8"),
        SNAPSHOT_GUIDE,
      ),
      buildLlmsText(SNAPSHOT_GUIDE),
      JSON.stringify(publicPricing(SNAPSHOT_GUIDE)),
    ].join("\n");
    expect(rendered).not.toMatch(/2 yd³ minimum|2-yard minimum/i);
    expect(rendered).toContain("1 cubic yard of heavy material is $150");
    expect(buildLlmsText(SNAPSHOT_GUIDE)).not.toContain("2 yd³ minimum");
  });

  it("drops retired flat couch items and never falls back to the old prices", () => {
    const stale = {
      ...(snapshotJson as object),
      specialty: [
        ...((snapshotJson as { specialty: unknown[] }).specialty ?? []),
        { item: "Couch small (2-3 seat)", price: 150 },
        { item: "Sleeper Couch", price: 250 },
        { item: "Sectional couch large (6+ seats)", price: 350 },
      ],
    };
    const guide = normalizeFeed(stale, { live: true, source: "ez-crew" });
    expect(guide).toBeTruthy();
    expect(guide?.specialty.map((item) => item.item)).not.toContain("Couch small (2-3 seat)");
    expect(guide?.specialty.map((item) => item.item)).not.toContain("Sleeper Couch");
    expect(guide?.specialty.map((item) => item.item)).not.toContain(
      "Sectional couch large (6+ seats)",
    );
    expect(priceText("[[item:couch-small]]", guide!)).not.toBe("$150");
    expect(priceText("[[item:sleeper-couch]]", guide!)).not.toBe("$250");
    expect(priceText("[[item:sectional-large]]", guide!)).not.toBe("$350");
    expect(publicPricing(guide!).specialty.map((item) => item.item)).not.toContain(
      "Couch small (2-3 seat)",
    );
    const instructions = buildEstimatorInstructions(guide!);
    expect(instructions).not.toMatch(/Couch small \(2-3 seat\): \$150/);
    expect(instructions).not.toMatch(/Sleeper Couch: \$250/);
    expect(instructions).toContain("Sleeper couch add-on (each): $100");
    expect(instructions).toContain("not a standalone item");
  });

  it("reads the travel fee from the guide", () => {
    expect(travelPhrase(SNAPSHOT_GUIDE)).toBe(
      "a $50 travel fee for jobs more than 30 miles from Parker",
    );
    expect(travelPhrase(fixture)).toBe(
      "a $50,077 travel fee for jobs more than 42 miles from Parker",
    );
    const without = structuredClone(SNAPSHOT_GUIDE);
    without.adjustments = without.adjustments.filter(
      (adjustment) => !/distance|travel/i.test(adjustment.label),
    );
    expect(travelPhrase(without)).toBe(QUOTE_ONLY);
  });
});

describe("one service area and one business", () => {
  it("publishes Monument from the same city list everywhere", () => {
    const content = locations.map((location) => ({
      slug: location.slug,
      city: location.city,
      county: location.county,
    }));
    expect(content).toEqual(
      SERVICE_AREAS.map((area) => ({ slug: area.slug, city: area.city, county: area.county })),
    );
    expect(navLocations.map((location) => location.slug)).toEqual(
      SERVICE_AREAS.map((area) => area.slug),
    );
    expect([...LIVE_CITIES]).toEqual(SERVICE_AREAS.map((area) => area.slug));
    expect(SERVICE_AREAS.map((area) => area.city)).toContain("Monument");
    const sitemap = readFileSync("public/sitemap.xml", "utf8");
    expect(sitemap).toContain("https://www.ezhaulawayllc.com/service-areas/monument");
    expect(buildLlmsText(SNAPSHOT_GUIDE)).toContain("/service-areas/monument");
    expect(buildLlmsText(SNAPSHOT_GUIDE)).toContain("/instant-estimate");
    expect(buildLlmsText(SNAPSHOT_GUIDE)).not.toContain("pricing#instant-estimate");
  });

  it("keeps a single business id and a single phone literal", () => {
    expect(BUSINESS_ID).toBe("https://www.ezhaulawayllc.com/#localbusiness");
    const files = walkFiles("src");
    const phoneFiles = files.filter((path) => readFileSync(path, "utf8").includes("720-743-4425"));
    expect(phoneFiles.map((path) => path.replaceAll("\\", "/"))).toEqual(["src/content/site.ts"]);
    expect(PHONE).toBe("720-743-4425");
  });
});
