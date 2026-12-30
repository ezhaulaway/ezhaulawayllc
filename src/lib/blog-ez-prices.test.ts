import { describe, expect, it } from "vitest";
import {
  fillBlogPriceJson,
  fillBlogPriceText,
  rewriteEzPriceText,
  rewriteEzPriceTokens,
  withBlogCouchPricing,
} from "@/lib/blog-ez-prices";
import couchForms from "@/lib/blog-couch-forms.fixture.json";
import { prepareBlogSource } from "@/lib/blog-source";
import { scheduledPostForSlug } from "@/content/scheduled-posts";
import { formatMoney, SNAPSHOT_GUIDE, type PriceGuide } from "@/lib/price-guide";

const guide = SNAPSHOT_GUIDE;

describe("blog EZ price rewrite", () => {
  it("updates EZ ladder, item, and hot tub claims from the guide", () => {
    const input = [
      "Our Denver-area prices run from $150 for a minimum load to $800 for a full trailer.",
      "<tr><td>Minimum / small load</td><td>$150</td></tr>",
      "<tr><td>Couch</td><td>$60 per cushion</td></tr>",
      "Couches are $60 per cushion.",
      "Hot tub removal with EZ Haulaway costs $450 to $850 in the Denver metro area.",
      "Refrigerators run $125 to $150, and Freon carry a $75 per-unit handling fee.",
      "A mattress is $100.",
      "Additional labor is $50 per hour per crew member.",
    ].join(" ");
    const out = rewriteEzPriceText(input, guide);
    expect(out).toContain("from $150 for a minimum load to $840 for 14 cubic yards");
    expect(out).toContain("<td>$150</td>");
    expect(out).not.toContain("$60 per cushion");
    expect(out).toContain("I price couches by volume at $60 per cubic yard");
    expect(out).toContain("I price this by volume at $60 per cubic yard");
    expect(out).toContain("Each sleeper couch adds $100 on top of the volume price.");
    expect(out).not.toContain("$450 to $850");
    expect(out).toContain("$500 flat rate");
    expect(out).toContain("$150");
    expect(out).toContain("$100");
    expect(out).not.toContain("$75");
    expect(out).not.toContain("$800");
    expect(out).not.toContain("$120");
  });
  it("drops the trailer-fraction sentence and rewrites a leftover $800 full-trailer line", () => {
    const input =
      "The company measures how much space your items occupy in the truck or trailer, in fractions: an eighth, a quarter, half, full. Volume is the main way companies price. Our published rates run from $150 for a minimum load to $800 for a full trailer.";
    const out = rewriteEzPriceText(input, guide);
    expect(out).not.toContain("in fractions: an eighth, a quarter, half, full");
    expect(out).not.toContain("$800 for a full trailer");
    expect(out).toContain("$840 for 14 cubic yards");
  });

  it("updates a minimum quoted as 'at $150' and leaves specialty item prices", () => {
    const input =
      'A 2–3 seat couch is $150. If you also have a couple of boxes and a lamp, the minimum load at $150 would cover the boxes and lamp. A mattress is $150. Our <a href="/services/mattress-and-bulky-item-removal">mattress and bulky item removal</a> service handles them for $100 each.';
    const out = rewriteEzPriceText(input, guide);
    expect(out).toContain("A couch is priced by volume at $60 per cubic yard");
    expect(out).not.toContain("A 2–3 seat couch is $150.");
    expect(out).toContain("the minimum load at $150");
    expect(out).toContain("Mattresses are $150 to $200 depending on size.");
    expect(out).toContain(
      '<a href="/services/mattress-and-bulky-item-removal">mattress and bulky item removal</a> service handles them for $150 to $200 depending on size',
    );
    expect(out).not.toContain("for $100 each");
  });

  it("updates other EZ minimum wording without touching a fence-guide minimum", () => {
    const input = [
      "In the Denver area, our haul-away pricing starts at $150 for a minimum load.",
      'A minimum or small load is <a href="/pricing">$150, a quarter trailer is $240 and a full trailer is $840</a>.',
      "Larger gyms are priced by trailer load: $150 minimum, $240 for a quarter trailer, $450 for a half and $800 for a full trailer.",
      "Our loads start at $150 and run to $800 for a full trailer.",
      "A treadmill on its own is $150, which is the same as our minimum load.",
      "Fence removal has a minimum charge of roughly $150 to $400 on short runs.",
    ].join(" ");
    const out = rewriteEzPriceText(input, guide);
    expect(out).toContain("starts at $150 for a minimum load");
    expect(out).toContain('<a href="/pricing">$150, about 4 cubic yards is $240');
    expect(out).toContain(
      "$150 minimum, $240 for about 4 cubic yards, $420 for about 7 cubic yards and $840 for 14 cubic yards",
    );
    expect(out).toContain("Our loads start at $150 and run to $840 for 14 cubic yards");
    expect(out).toContain("A treadmill on its own is $150. The minimum for a pickup is $150");
    expect(out).toContain("minimum charge of roughly $150 to $400");
    expect(out).not.toContain("$800 for a full trailer");
    expect(out).not.toContain("$120");
  });

  it("updates basement load prices without eating the comma after the amount", () => {
    const out = rewriteEzPriceText(
      "A garage that’s one quarter full of junk is $275, and a full garage purge might be a half. A packed basement might take a full trailer at $800, or more than one trip.",
      guide,
    );
    expect(out).toContain("is $240, and");
    expect(out).toContain("14 cubic yards at $840, or");
    expect(out).not.toContain("$275");
    expect(out).not.toContain("$800");
  });

  it("leaves national averages, fence math, dump fees, and third-party fees alone", () => {
    const samples = [
      "Junk removal usually costs between about $100 and $800 per job.",
      "Nationally, one cost guide reports a range of about $300 to $2,500, with an average near $900.",
      "It also reports volume-based rates of $75 to $150 per cubic yard.",
      "Fence length Low estimate ($3/ft) High estimate ($8/ft) 50 ft $150 $400 100 ft $300 $800.",
      "On very short runs the minimum charge applies, which is why 50 feet rarely costs less than $150.",
      "Most homeowners pay somewhere between $150 and $600 to have yard waste hauled away.",
      "QuotrPro reports dump fees commonly adding $50 to $200 per load.",
      "A typical tip is about $10 to $20 per crew member.",
      "The Xcel refrigerator recycling program offers a $50 rebate.",
      "Denver residents get one at-your-door appointment per calendar year, with a $15 copayment.",
      "A local 2025 guide reports $300 to $1,500 for a small wood shed, and $800 to $3,000 for a larger shed.",
      "One guide lists rush fees of $25 to $150.",
    ];
    for (const sample of samples) {
      expect(rewriteEzPriceText(sample, guide)).toBe(sample);
    }
  });

  it("updates the crawl's stale EZ prices and leaves cited ranges", () => {
    const samples = [
      "A minimum load costs $150, and a quarter trailer is $240.",
      "Our pricing starts at $150.",
      "Pricing is by trailer load: $150 minimum, $175 for an eighth of a trailer, $450 for a half, $840 for a full trailer.",
      "Mattress removal with us is $100.",
      "At our published rates that is $275 to $800.",
      "can fall under the $120 minimum or the $175 one-eighth trailer tier.",
      "would involve the $100 mattress price, $180 for the couch, and a small trailer share",
      "A basement that's about half full of ordinary household items is $450.",
      "might land in the half-trailer range, which is $450.",
      "Mattress removal: $100",
      "Washer or dryer: $100 each",
      "commonly a 1/2 trailer ($450).",
      "If you've budgeted a $450 half-trailer job, a $20 tip per crew member is a small addition.",
      "puts a quarter truckload at $150 to $275, a half truckload at $250 to $400 and a full truckload at $600 to $800",
    ];
    const out = rewriteEzPriceText(samples.join("\n"), guide);
    expect(out).toContain("A minimum load costs $150, and about 4 cubic yards is $240.");
    expect(out).toContain("Our pricing starts at $150.");
    expect(out).toContain(
      "Pricing is by volume: $150 minimum, $420 for about 7 cubic yards, $840 for 14 cubic yards.",
    );
    expect(out).toContain("Mattress removal with us is $150 to $200 depending on size.");
    expect(out).toContain("At our published rates that is $240 to $840.");
    expect(out).toContain("the $150 minimum");
    expect(out).toContain("a mattress at $150 to $200 depending on size, and I price the couch by volume at $60 per cubic yard");
    expect(out).toContain("about half full of ordinary household items is $420.");
    expect(out).toContain("might be about 7 cubic yards, which is $420.");
    expect(out).toContain("Mattress removal: $150 to $200 depending on size");
    expect(out).toContain("Washer or dryer: $100 each");
    expect(out).toContain("commonly 7 cubic yards ($420).");
    expect(out).not.toContain("commonly a 7 cubic yards");
    expect(out).toContain("a $420 job of about 7 cubic yards");
    expect(out).toContain("quarter truckload at $150 to $275");
    expect(out).toContain("full truckload at $600 to $800");
    expect(out).not.toContain("$175");
    expect(out).not.toContain("$180");
    expect(out).not.toContain("$275 to $800");
    expect(out).not.toContain("$120");
    expect(out).not.toContain("$150 to $120");
  });

  it("rewrites the imported $120 and backwards-range sentences from the live posts", () => {
    const samples = [
      "In the Denver area, EZ Haulaway prices by trailer load, from $120 for a minimum load to $840 for a full trailer, and you can send a photo to get a quote before anyone drives out.",
      "A small job, such as a few bags, a chair and a bookcase, can fall under the $120 minimum or the $120 one-eighth trailer tier.",
      "At our rates the job is priced by trailer load, from $120 to $840 per full trailer, plus item fees for things like mattresses and appliances.",
      "Our Denver-area pricing is per trailer load: $120 minimum, $240 for a 1/4 trailer, $420 for a 1/2 trailer, $840 for a full trailer.",
      "In the Denver metro area, we price by trailer load, from $120 for a minimum load to $840 for a full trailer, with labor, loading, haul-away and cleanup included.",
      "A mixed gym of racks, benches, weights and cardio machines is priced by how much trailer space it fills, from $120 for a small load to $840 for a full trailer.",
      "We price by trailer space. Our published loads run from $120 for a minimum load to $840 for a full trailer, and a photo gets you a quote.",
      "With us, pricing starts at a $120 minimum and goes up by trailer fraction to $840 for a full trailer.",
      "Our published rates run from $150 to $120.",
      "You send us a picture, we tell you where the pile fits on the scale from $120 to $840, and the crew does the lifting, loading and cleanup.",
    ];
    const out = rewriteEzPriceText(samples.join("\n"), guide);
    expect(out).not.toContain("$120");
    expect(out).not.toContain("$150 to $120");
    expect(out).toContain("fits on the scale from $150 to $840");
    expect(out).toContain("$150");
    expect(out).toContain("$840");
  });

  it("leaves a competitor $120 minimum and an equal dollar range alone", () => {
    expect(rewriteEzPriceText("Brand X's minimum is $120.", guide)).toBe("Brand X's minimum is $120.");
    expect(rewriteEzPriceText("Brand X charges $800 for a full trailer.", guide)).toBe(
      "Brand X charges $800 for a full trailer.",
    );
    expect(
      rewriteEzPriceTokens(
        "trailer-load tiers ranging from $150 for a minimum load to $800 for a full trailer",
        guide,
      ),
    ).toBe("cubic-yard tiers ranging from [[min]] for a minimum load to [[yd:14]] for 14 cubic yards");
    expect(
      rewriteEzPriceText(
        "Our Denver-area trailer-load pricing starts at $150 (minimum load) and tops out at $800 for a full trailer.",
        guide,
        true,
      ),
    ).toBe(
      "Our Denver-area cubic-yard pricing starts at [[min]] (minimum load) and tops out at [[yd:14]] for 14 cubic yards.",
    );
    expect(
      rewriteEzPriceText(
        "Our Denver-area trailer-load pricing starts at $150 (minimum load) and tops out at $840.",
        guide,
        true,
      ),
    ).toBe(
      "Our Denver-area cubic-yard pricing starts at [[min]] (minimum load) and tops out at [[yd:14]] for 14 cubic yards.",
    );
    expect(rewriteEzPriceText("The $150 minimum still applies.", guide)).toBe(
      "The $150 minimum still applies.",
    );
    expect(rewriteEzPriceText("Our published range is $500 to $500.", guide)).toBe(
      "Our published range is $500 to $500.",
    );
  });

  it("rewrites the leftover $120 sentences on the seven imported posts", () => {
    const min = formatMoney(guide.minimum);
    const junkCard =
      "What junk removal costs in 2026: national ranges, Denver-area trailer-load prices from $120 to $840, item fees, and how to get an exact quote.";
    const deckSchema =
      "Deck removal cost depends on size, height, material, and access. Denver-area haul-away of the debris is priced from $120, with loading included.";
    const basementSchema =
      "Average basement cleanout cost runs from $120 for a small load to $840 for a full 14-yard trailer; a half trailer (about 7 cubic yards) is $420.";
    const estateBody =
      "Small loads start at $120, half a trailer is about $420 and a full trailer is about $840. Loading, hauling and dump fees are in that number.";
    const estateClose = "Small jobs start at $120.";
    const estateFaq =
      "We price by trailer space. Small loads start at $120, half a trailer is about $420 and a full trailer is about $840, with loading, hauling and dump fees included.";
    const fenceBody =
      "In the Denver area, we price fence haul-away by the space it fills in our trailer, starting at $120, and you can get a quote from a photo.";
    const kitchenBody = "Haulaway starts at $120.";
    const donationFaq = "A 2 to 3 seat couch is $150, and jobs start at $120.";

    expect(fillBlogPriceText(junkCard, guide)).toBe(
      junkCard
        .replace("trailer-load prices", "cubic-yard prices")
        .replace("prices from $120 to $840", `prices from ${min} to $840`),
    );
    expect(fillBlogPriceText("Denver-area trailer-load prices from $120 to $840", guide)).toBe(
      `Denver-area cubic-yard prices from ${min} to $840`,
    );
    expect(fillBlogPriceText(deckSchema, guide)).toContain(`priced from ${min}`);
    expect(fillBlogPriceText(deckSchema, guide)).not.toContain("$120");
    expect(fillBlogPriceText(basementSchema, guide)).toContain(`from ${min} for a small load`);
    expect(fillBlogPriceText(basementSchema, guide)).not.toContain("$120");
    expect(fillBlogPriceText(estateBody, guide)).toContain(`Small loads start at ${min}`);
    expect(fillBlogPriceText(estateBody, guide)).toContain("dump fees");
    expect(fillBlogPriceText(estateBody, guide)).not.toContain("$120");
    expect(fillBlogPriceText(estateClose, guide)).toBe(`Small jobs start at ${min}.`);
    expect(fillBlogPriceText(estateFaq, guide)).toContain(`Small loads start at ${min}`);
    expect(fillBlogPriceText(estateFaq, guide)).not.toContain("$120");
    expect(fillBlogPriceText(fenceBody, guide)).toContain(`starting at ${min}`);
    expect(fillBlogPriceText(fenceBody, guide)).not.toContain("$120");
    expect(fillBlogPriceText(kitchenBody, guide)).toBe(`Haulaway starts at ${min}.`);
    expect(fillBlogPriceText(donationFaq, guide)).toContain(`jobs start at ${min}`);
    expect(fillBlogPriceText(donationFaq, guide)).toContain("priced by volume at $60 per cubic yard");
    expect(fillBlogPriceText(donationFaq, guide)).not.toContain("$120");
    expect(fillBlogPriceText(donationFaq, guide)).not.toContain("A 2 to 3 seat couch is $150");

    const junkPosting = fillBlogPriceJson(
      { "@type": "BlogPosting", description: junkCard },
      guide,
    ) as { description: string };
    expect(junkPosting.description).toContain(`cubic-yard prices from ${min} to $840`);
    expect(junkPosting.description).not.toContain("$120");

    const deckPosting = fillBlogPriceJson(
      { "@type": "BlogPosting", description: deckSchema },
      guide,
    ) as { description: string };
    expect(deckPosting.description).toContain(`priced from ${min}`);
    expect(deckPosting.description).not.toContain("$120");

    const basementPosting = fillBlogPriceJson(
      { "@type": "BlogPosting", description: basementSchema },
      guide,
    ) as { description: string };
    expect(basementPosting.description).toContain(`from ${min} for a small load`);
    expect(basementPosting.description).not.toContain("$120");

    const estateFaqPage = fillBlogPriceJson(
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "How much does an estate cleanout cost in Parker?",
            acceptedAnswer: { "@type": "Answer", text: estateFaq },
          },
        ],
      },
      guide,
    ) as { mainEntity: Array<{ acceptedAnswer: { text: string } }> };
    expect(estateFaqPage.mainEntity[0]?.acceptedAnswer.text).toContain(`Small loads start at ${min}`);
    expect(estateFaqPage.mainEntity[0]?.acceptedAnswer.text).not.toContain("$120");

    const donationFaqPage = fillBlogPriceJson(
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "Do you charge less if my furniture gets donated?",
            acceptedAnswer: { "@type": "Answer", text: donationFaq },
          },
        ],
      },
      guide,
    ) as { mainEntity: Array<{ acceptedAnswer: { text: string } }> };
    expect(donationFaqPage.mainEntity[0]?.acceptedAnswer.text).toContain(`jobs start at ${min}`);
    expect(donationFaqPage.mainEntity[0]?.acceptedAnswer.text).not.toContain("$120");
  });

  it("leaves the yard-waste $120 to $300 source price and competitor $120 mentions alone", () => {
    const yardWaste = "Leaf-only cleanup | $120 to $300 | Design Transition Studio";
    expect(rewriteEzPriceText(yardWaste, guide)).toBe(yardWaste);
    expect(fillBlogPriceText(yardWaste, guide)).toBe(yardWaste);
    expect(rewriteEzPriceText("Brand X's minimum is $120.", guide)).toBe("Brand X's minimum is $120.");
    expect(rewriteEzPriceText("Junk King starts at $120 for a small load.", guide)).toBe(
      "Junk King starts at $120 for a small load.",
    );
  });

  it("rewrites the stored junk-removal jump from the minimum to a full trailer", () => {
    const stored = "The jump from the minimum to a full trailer is $650";
    const jump = Math.max(guide.minimum, 14 * guide.pricePerCubicYard) - guide.minimum;
    expect(rewriteEzPriceText(stored, guide)).toBe(
      `The jump from the minimum to 14 cubic yards is ${formatMoney(jump)}`,
    );
    expect(formatMoney(jump)).toBe("$690");
    expect(rewriteEzPriceText("The jump from the minimum to 14 cubic yards is $650", guide)).toBe(
      `The jump from the minimum to 14 cubic yards is ${formatMoney(jump)}`,
    );
  });

  it("resolves price tokens before the stale-dollar rewrite", () => {
    expect(fillBlogPriceText("Brush piles in Parker.", guide)).toBe("Brush piles in Parker.");
    expect(fillBlogPriceText("Small piles start at [[min]].", guide)).toBe(
      `Small piles start at ${formatMoney(guide.minimum)}.`,
    );
    expect(fillBlogPriceText("Volume is [[rate]] per cubic yard.", guide)).toBe(
      "Volume is $60 per cubic yard.",
    );
  });

  it("rewrites leftover trailer-fraction pricing language and the home-gym mattress row", () => {
    const out = rewriteEzPriceText(
      [
        "<tr><td>1/4 trailer</td><td>$275</td></tr>",
        "<tr><td>Full trailer</td><td>$800</td></tr>",
        "<tr><td>Mattress (a guest bed in the old workout room)</td><td>$100</td></tr>",
        "Our Denver-area trailer-load pricing starts at $150.",
        "A fully furnished unit can need three-quarters of a trailer or more, which is $650 and up.",
        "This is how we price: you pay for the space your junk takes, not for the number of items.",
      ].join(" "),
      guide,
    );
    expect(out).toContain("<td>4 cubic yards</td>");
    expect(out).toContain("<td>$240</td>");
    expect(out).toContain("<td>14 cubic yards</td>");
    expect(out).toContain("<td>$840</td>");
    expect(out).toContain("<td>$150 to $200 depending on size</td>");
    expect(out).toContain("cubic-yard pricing");
    expect(out).toContain("about 11 cubic yards or more, which is $660 and up");
    expect(out).toContain("you pay for the cubic yards your junk takes");
    expect(out).not.toContain("1/4 trailer");
    expect(out).not.toContain("trailer-load pricing");
    expect(out).not.toContain("$650");
    expect(out).not.toContain("$100");
  });

  it("updates the yard-waste trailer-fraction list prices and keeps the wording readable", () => {
    const stored =
      "Our Denver-area pricing is by trailer load: $150 minimum, $275 for a 1/4 trailer, $450 for a 1/2 trailer, $840 for a full trailer.";
    const out = rewriteEzPriceText(stored, guide);
    expect(out).toContain("$150 minimum, $240 for about 4 cubic yards, $420 for about 7 cubic yards, $840 for 14 cubic yards");
    expect(out).not.toContain("$275");
    expect(out).not.toContain("$450");
    expect(out).not.toContain("a 4 cubic yards");
    expect(out).not.toContain("1/4 trailer");
  });

  it("drops the article in front of cubic-yard ranges", () => {
    const out = rewriteEzPriceText(
      "often around a 1/4 to 3/8 trailer ($275 to $350). A loose pile often lands between a 1/4 and a 1/2 trailer ($275 to $450).",
      guide,
    );
    expect(out).toContain("often around 4 to 6 cubic yards");
    expect(out).toContain("lands between 4 and 7 cubic yards");
    expect(out).not.toContain("around a 4 to 6 cubic yards");
    expect(out).not.toContain("between a 4 and 7 cubic yards");
  });

  it("keeps the original first letter when a pricing phrase starts a sentence or list item", () => {
    const out = rewriteEzPriceText(
      [
        "Pricing is by trailer load or by item, so grouping your items helps.",
        "We quote by trailer load, starting at $150 for a small load.",
        "<li><strong>Under a quarter trailer:</strong> a mattress and box spring.</li>",
        "<li><strong>Quarter to half trailer:</strong> a couch and a dresser.</li>",
        "<li><strong>Half to three-quarter trailer:</strong> a furnished one-bedroom.</li>",
        "<li><strong>Three-quarter to full trailer:</strong> a furnished two-bedroom.</li>",
      ].join(" "),
      guide,
    );
    expect(out).toContain("Pricing is by volume or by item");
    expect(out).toContain("We quote by volume");
    expect(out).toContain("Under about 4 cubic yards:");
    expect(out).toContain("About 4 to 7 cubic yards:");
    expect(out).toContain("About 7 to 11 cubic yards:");
    expect(out).toContain("About 11 to 14 cubic yards:");
    expect(out).not.toContain(". pricing is by volume");
    expect(out).not.toContain(". we quote by volume");
  });

  it("does not capitalize inline cubic-yard pricing link text", () => {
    const out = rewriteEzPriceText(
      'See our <a href="/pricing">trailer-load pricing</a>, or send us photos.',
      guide,
    );
    expect(out).toContain(">cubic-yard pricing</a>");
    expect(out).not.toContain(">Cubic-yard pricing</a>");
    expect(rewriteEzPriceText("<h3>Trailer-load pricing</h3>", guide)).toBe("<h3>Cubic-yard pricing</h3>");
  });

  it("collapses the repeated home-gym small-load and eighth-trailer price", () => {
    const out = rewriteEzPriceText(
      "Larger gyms are priced by volume, starting at $120 for a small load and $120 for a 1/8 trailer.",
      guide,
    );
    expect(out).toContain("starting at $150 for a small load.");
    expect(out).not.toContain("$150 for 2 cubic yards");
  });

  it("rewrites the awkward cubic-yard phrases without changing their prices or sentence case", () => {
    const out = rewriteEzPriceText(
      [
        "EZ Haulaway prices fence haul-away by the space it fills in the trailer, and you can request a quote.",
        "In the Denver area, we price fence haul-away by the space it fills in our trailer, starting at $150.",
        "With us a pile of limbs is priced by the trailer fraction it fills.",
        "With us, a limb pile is quoted by the fraction of the trailer it fills.",
        "Because we price by the amount of space your items take in the trailer, a pool table costs less.",
        "We price by the space the items take in our trailer, with loads from $150.",
        "Volume. The amount of space everything takes up in the trailer is the main factor.",
        "Our published pricing starts at $150 for a minimum or small load, $175 for 1/8 of a trailer, $275 for 1/4, $350 for 3/8, and $450 for 1/2. A full trailer is $800.",
        "we can price it as one trailer load or by item, depending on which is simpler for you.",
        "Our pricing page shows every trailer load and item price.",
        "send us a photo of the pile so we can match it to a trailer fraction.",
      ].join(" "),
      guide,
    );
    expect(out).toContain("prices fence haul-away by how many cubic yards it fills");
    expect(out).toContain("we price fence haul-away by how many cubic yards it fills");
    expect(out).toContain("priced by how many cubic yards it fills");
    expect(out).toContain("quoted by how many cubic yards it fills");
    expect(out).toContain("we price by how many cubic yards your items take");
    expect(out).toContain("We price by how many cubic yards the items take");
    expect(out).toContain("How many cubic yards everything takes is the main factor.");
    expect(out).toContain("starts at a $150 minimum, $240 for 4 cubic yards, $360 for 6 cubic yards, $420 for 7 cubic yards, and $840 for 14 cubic yards");
    expect(out).toContain("price it as one volume-based load or by item");
    expect(out).toContain("shows every volume price and item price");
    expect(out).toContain("match it to how many cubic yards the pile fills");
    expect(out).not.toContain("by the cubic yards it fills");
    expect(out).not.toContain("by the cubic yards your items take");
    expect(out).not.toContain("by the cubic yards the items take");
    expect(out).not.toContain("The cubic yards everything takes");
    expect(out).not.toContain("$420 for 7. 14 cubic yards is $840");
    expect(out).not.toContain("one volume or by item");
    expect(out).not.toContain("every volume and item price");
    expect(out).not.toContain("cubic-yard volume");
  });

  it("smooths leftover cubic-yard rewrite phrases and repeated minimum prices", () => {
    const out = rewriteEzPriceText(
      [
        "The published pricing starts at $150 for a minimum or small load, $175 for 1/8 of a trailer, $275 for 1/4, $350 for 3/8, and $450 for 1/2. A full trailer is $800.",
        "A minimum or small load is $150, and a 1/8 trailer is $175.",
        "The minimum load is $150 and 2 cubic yards is $150, and both are listed on our pricing page.",
        "How many cubic yards, or how much of a trailer, the pile fills.",
        "Pricing is by trailer load: $150 minimum, $175 for an eighth of a trailer, $450 for a half, $840 for a full trailer.",
        "We price by the space the items take in our trailer, with loads from $150 for a minimum load up to $840 for a full trailer.",
        "a basement might land in the half-trailer range, which is $450.",
        "A lightly furnished one-bedroom often falls in the quarter to half trailer range, which is $240 to $420 at our published rates.",
        "would involve the $100 mattress price, $180 for the couch, and a small trailer share for the rest.",
        "For a typical yard cleanup, the question is usually how much of the trailer the pile fills, and that is something we can read from a photo.",
        "We do not publish a flat price for a shed, because no two sheds fill the same amount of trailer.",
        "A single trailer load is usually cheaper than several separate small pickups.",
        "A pool table with a couch, a mattress or other furniture can share one trailer load.",
        "Our published loads run from $150 for a minimum load to $840 for 14 cubic yards, and a photo gets you a quote.",
        "Quotes rise with attached decking, buried rails, tight access, trailer loads, and separate Freon handling.",
        "it takes more labor hours and often more trailer loads to haul everything away.",
        "like a second trailer load or an appliance that needs separate Freon handling.",
        "A whole demolished deck with joists, posts and railing takes more of the trailer.",
      ].join(" "),
      guide,
    );
    expect(out).toContain(
      "The published pricing starts at a $150 minimum, $240 for 4 cubic yards, $360 for 6 cubic yards, $420 for 7 cubic yards, and $840 for 14 cubic yards.",
    );
    expect(out).toContain("A minimum pickup, including 2 cubic yards, is $150.");
    expect(out).toContain(
      "The minimum pickup, including 2 cubic yards, is $150, and it is listed on our pricing page.",
    );
    expect(out).toContain("How many cubic yards the pile fills.");
    expect(out).not.toContain("cubic yards, or how many cubic yards");
    expect(out).toContain("Pricing is by volume: $150 minimum, $420 for about 7 cubic yards, $840 for 14 cubic yards.");
    expect(out).toContain(
      "We price by how many cubic yards the items take, from $150 for a minimum pickup up to $840 for 14 cubic yards.",
    );
    expect(out).toContain("might be about 7 cubic yards, which is $420.");
    expect(out).toContain("is often about 4 to 7 cubic yards, which is $240 to $420");
    expect(out).not.toContain("often is often");
    expect(out).toContain("plus a volume price for the rest.");
    expect(out).toContain("how many cubic yards the pile fills");
    expect(out).toContain("no two sheds take the same number of cubic yards");
    expect(out).toContain("One combined pickup is usually cheaper than several separate small pickups.");
    expect(out).toContain("can share one pickup.");
    expect(out).toContain(
      "Our published prices run from $150 for a minimum pickup to $840 for 14 cubic yards",
    );
    expect(out).toContain("tight access, extra trips,");
    expect(out).toContain("often more than one trip to haul everything away.");
    expect(out).toContain("like a second trip or an appliance");
    expect(out).toContain("takes more cubic yards.");
    expect(out).not.toContain("trailer loads");
    expect(out).not.toContain("trailer load");
    expect(out).not.toContain("$150 for a minimum or small load, $150 for 2 cubic yards");
    expect(out).not.toContain("small volume charge");
    expect(out).not.toContain("in the range of about");
    expect(out).not.toContain("loads from $150");
    expect(out).not.toContain("1/8");
  });

  it("keeps audit follow-up rewrites narrow and grammatical", () => {
    expect(rewriteEzPriceText("A basement falls in the half-trailer range, which is $450.", guide)).toBe(
      "A basement is about 7 cubic yards, which is $420.",
    );
    expect(rewriteEzPriceText("A garage lands in the half-trailer range, which is $450.", guide)).toBe(
      "A garage is about 7 cubic yards, which is $420.",
    );
    expect(
      rewriteEzPriceText("We price by the space the items take in our trailer, with loads from $150.", guide),
    ).toBe("We price by how many cubic yards the items take, from $150.");
    expect(rewriteEzPriceText("We deal with loads from contractors on remodel jobs.", guide)).toBe(
      "We deal with loads from contractors on remodel jobs.",
    );
    expect(rewriteEzPriceText("Brand X, with loads from $199, quotes by the truck.", guide)).toBe(
      "Brand X, with loads from $199, quotes by the truck.",
    );
    expect(rewriteEzPriceText("A packed load fills more of the trailer's weight limit.", guide)).toBe(
      "A packed load fills more of the trailer's weight limit.",
    );
    expect(rewriteEzPriceText("Boards fill more of a trailer bed than boxes do.", guide)).toBe(
      "Boards fill more of a trailer bed than boxes do.",
    );
    expect(rewriteEzPriceText("Concrete takes more of the trailer bed than couches.", guide)).toBe(
      "Concrete takes more of the trailer bed than couches.",
    );
    expect(rewriteEzPriceText("A hot tub fills more of the trailer.", guide)).toBe(
      "A hot tub takes more cubic yards.",
    );
    expect(
      rewriteEzPriceText(
        "A small pickup works, so a minimum or small load is $150, and 2 cubic yards is $150.",
        guide,
      ),
    ).toBe("A small pickup works, so a minimum pickup, including 2 cubic yards, is $150.");
    expect(
      rewriteEzPriceText("Ask for the chart, because the minimum load is $150 and 2 cubic yards is $150.", guide),
    ).toBe("Ask for the chart, because the minimum pickup, including 2 cubic yards, is $150.");
    expect(
      rewriteEzPriceText(
        "The minimum load is $150 and 2 cubic yards is $150, and both are listed on our pricing page.",
        guide,
      ),
    ).toBe(
      "The minimum pickup, including 2 cubic yards, is $150, and it is listed on our pricing page.",
    );
    expect(
      rewriteEzPriceText(
        "Ask first, because the minimum load is $150 and 2 cubic yards is $150, and both are listed on our pricing page.",
        guide,
      ),
    ).toBe(
      "Ask first, because the minimum pickup, including 2 cubic yards, is $150, and it is listed on our pricing page.",
    );
    expect(rewriteEzPriceText("Two prices are listed, and both are listed on the page.", guide)).toBe(
      "Two prices are listed, and both are listed on the page.",
    );
    const dirt = rewriteEzPriceText(
      "Volume. How many cubic yards, or how much of a trailer, the pile fills.",
      guide,
    );
    expect(dirt).toBe("Volume. How many cubic yards the pile fills.");
    expect(dirt).not.toContain("cubic yards, or how many cubic yards");
  });

  it("rewrites leftover construction-debris trailer pricing and a flat mattress price", () => {
    const stored = [
      "In the Denver metro area, we price by trailer load, from $120 for a minimum load to $840 for a full trailer, with labor, loading, haul-away and cleanup included.",
      "Our Denver-area pricing is per trailer load: $120 minimum, $240 for a 1/4 trailer, $420 for a 1/2 trailer, $840 for a full trailer.",
      "Instead of per-yard math, we charge by how much of our trailer your debris fills.",
      "<tr><td>Minimum / small load</td><td>$120</td></tr>",
      "<tr><td>1/8 trailer</td><td>$120</td></tr>",
      "<tr><td>1/4 trailer</td><td>$240</td></tr>",
      "Our mattress removal is $150, and washers and dryers are $100 per unit.",
    ].join(" ");
    const out = rewriteEzPriceText(stored, guide);
    expect(out).toContain("from $150 for a minimum load to $840 for 14 cubic yards");
    expect(out).toContain("$150 minimum");
    expect(out).toContain("about 4 cubic yards");
    expect(out).toContain("how many cubic yards your debris fills");
    expect(out).toContain("<td>$150</td>");
    expect(out).toContain("<td>2 cubic yards</td>");
    expect(out).toContain("Our mattresses are $150 to $200 depending on size");
    expect(out).not.toContain("$120");
    expect(out).not.toContain("1/4 trailer");
    expect(out).not.toContain("how much of our trailer");
    expect(out).not.toContain("full trailer");
  });

  it("rewrites mattress and box-spring prices once and leaves a second pass unchanged", () => {
    const samples = [
      "A box spring is $75 as an add-on.",
      "A box spring is $75.",
      "<tr><td>Box spring</td><td>$75</td></tr>",
      "Mattress removal: $150",
      "Mattress removal with us is $150.",
      "A mattress is $150.",
      "A mattress is $150 to $200",
      "would involve the $150 mattress price, $150 for the couch, and a small trailer share",
      "Our mattress and bulky item removal service handles them for $150 each.",
      "We take mattresses for $150 each.",
      "A frame plus a mattress ($150 on its own) and a dresser",
      "By item that would be $150 for the treadmill, $150 for the mattress and $150 for the couch.",
      "$150 for a mattress",
      "Most dumps charge mattresses at $150 or more",
      "A twin mattress is $150",
      "A king mattress is $150",
    ];
    for (const sample of samples) {
      const once = rewriteEzPriceText(sample, guide);
      expect(rewriteEzPriceText(once, guide), sample).toBe(once);
    }
    expect(rewriteEzPriceText("A box spring is $75 as an add-on.", guide)).toBe(
      "A box spring is $75 as an add-on.",
    );
    expect(rewriteEzPriceText("<tr><td>Box spring</td><td>$75</td></tr>", guide)).toBe(
      "<tr><td>Box spring</td><td>$75</td></tr>",
    );
    expect(rewriteEzPriceText("Mattress removal: $150 to $200 depending on size", guide)).toBe(
      "Mattress removal: $150 to $200 depending on size",
    );
    expect(rewriteEzPriceText("A mattress is $150 to $200", guide)).toBe("A mattress is $150 to $200");
    expect(rewriteEzPriceText("$150 for a mattress", guide)).toBe(
      "$150 to $200 for a mattress, depending on size",
    );
    expect(
      rewriteEzPriceText(
        "By item that would be $150 for the treadmill, $150 for the mattress and $150 for the couch.",
        guide,
      ),
    ).toBe(
      "By item that would be $150 for the treadmill, $150 to $200 for a mattress, depending on size, and I price the couch by volume at $60 per cubic yard.",
    );
    expect(rewriteEzPriceText("We take mattresses for $150 each.", guide)).toBe(
      "We take mattresses for $150 to $200 depending on size.",
    );
    expect(rewriteEzPriceText("A frame plus a mattress ($150 on its own) and a dresser", guide)).toBe(
      "A frame plus a mattress ($150 to $200 depending on size on its own) and a dresser",
    );
    expect(rewriteEzPriceText("Most dumps charge mattresses at $150 or more", guide)).toBe(
      "Most dumps charge mattresses at $150 or more",
    );
    expect(rewriteEzPriceText("A twin mattress is $150", guide)).toBe("A twin mattress is $150");
    expect(rewriteEzPriceText("A king mattress is $150", guide)).toBe("A king mattress is $200");
    expect(fillBlogPriceText("A box spring is [[item:box-spring]] as an add-on.", guide)).toBe(
      "A box spring is $75 as an add-on.",
    );
  });

  it("rewrites the real stored couch sentences without breaking lists or leaving old flats", () => {
    const snapshotFallback: typeof guide = {
      ...guide,
      adjustments: guide.adjustments.filter((adjustment) => adjustment.id !== "sleeper-couch-add-on-each-5"),
    };
    const liveLike: typeof guide = {
      ...snapshotFallback,
      specialty: snapshotFallback.specialty.filter(
        (item) => !/^(Couch small|Sleeper Couch|Sectional couch)/.test(item.item),
      ),
      adjustments: [
        ...snapshotFallback.adjustments,
        {
          id: "sleeper-couch-add-on-each-5",
          label: "Sleeper couch add-on (each)",
          amount: "$100",
          amountNumber: 100,
        },
      ],
    };
    const sentences = [
      "We price couches at $60 per cushion, so a three-cushion sofa is $180, and you can see that on our pricing page.",
      "We price couches at $150 for a 2–3 seat couch, $250 for a sleeper, and $350 for a large sectional, so a 2–3 seat couch is $150, a sleeper is $250, and a large sectional is $350, and you can see that on our pricing page.",
      "We price couches at call or text for a quote for a 2–3 seat couch, call or text for a quote for a sleeper, and call or text for a quote for a large sectional, so a 2–3 seat couch is call or text for a quote, a sleeper is call or text for a quote, and a large sectional is call or text for a quote, and you can see that on our pricing page.",
      "For reference, our published prices are $60 per cushion for a couch, $100 for a mattress, from $375 for a piano, $150 for a treadmill, and $450 to $850 for a hot tub.",
      "would involve the $100 mattress price, $180 for the couch, and a small trailer share for the rest.",
      "A couch is $150 for a 2–3 seat couch, $250 for a sleeper, and $350 for a large sectional and a mattress is $150 with us.",
      "With us, a single couch is $60 per cushion and a mattress is $100, and larger loads are priced by trailer space.",
      "<tr><td>Couch</td><td>$150 for a 2–3 seat couch, $250 for a sleeper, and $350 for a large sectional</td></tr>",
    ];
    for (const sampleGuide of [snapshotFallback, liveLike]) {
      for (const sentence of sentences) {
        const out = fillBlogPriceText(rewriteEzPriceTokens(sentence, sampleGuide), sampleGuide);
        expect(out, sentence).not.toMatch(/\$250|\$350|\$60 per cushion|2–3 seat couch|call or text for a quote for a 2/);
        expect(out, sentence).not.toMatch(/volume price, \$|floor for a couch|floor and mattresses/);
        expect(out, sentence).toMatch(/I price|priced by volume/);
        expect(rewriteEzPriceText(out, sampleGuide), sentence).toBe(out);
      }
      expect(
        fillBlogPriceText(
          "We price couches at $60 per cushion, so a three-cushion sofa is $180, and you can see that on our pricing page.",
          sampleGuide,
        ),
      ).toContain("Each sleeper couch adds $100");
      expect(
        fillBlogPriceText(
          "For reference, our published prices are $60 per cushion for a couch, $100 for a mattress, from $375 for a piano, $150 for a treadmill, and $450 to $850 for a hot tub.",
          sampleGuide,
        ),
      ).toContain("Mattresses are $150 to $200 depending on size");
      expect(
        fillBlogPriceText(
          "For reference, our published prices are $60 per cushion for a couch, $100 for a mattress, from $375 for a piano, $150 for a treadmill, and $450 to $850 for a hot tub.",
          sampleGuide,
        ),
      ).toContain("a piano starts at $375");
      expect(
        fillBlogPriceText(
          "For reference, our published prices are $60 per cushion for a couch, $100 for a mattress, from $375 for a piano, $150 for a treadmill, and $450 to $850 for a hot tub.",
          sampleGuide,
        ),
      ).not.toContain("a piano is starting at");
      expect(fillBlogPriceText("Each sleeper couch adds [[adj:sleeper-couch-add-on-each-5]].", sampleGuide)).toBe(
        "Each sleeper couch adds $100.",
      );
    }
  });

  it("rewrites couch flats, sleeper add-ons, and leftover couch tokens to volume pricing", () => {
    const samples = [
      "<tr><td>Couch</td><td>$60 per cushion</td></tr>",
      "Couches are $60 per cushion.",
      "A 2–3 seat couch is $150. A sleeper couch is $250. A large sectional is $350.",
      "Couch $150 for a 2–3 seat couch, $250 for a sleeper, and $350 for a large sectional",
      "a couch is call or text for a quote for a 2–3 seat couch, call or text for a quote for a sleeper, and call or text for a quote for a large sectional.",
      "For a single couch, mattress or appliance, a flat per-item fee is simpler.",
      "Sleeper sofas, pianos, treadmills and appliances are the items that slow a crew down. That is why they have their own prices instead of being estimated by eye.",
      "Sleeper sofas, pianos, workout equipment, old water heaters and appliances take more hands and more time. Some haulers price these individually. We do too, and the list is below.",
    ];
    for (const sample of samples) {
      const once = rewriteEzPriceText(sample, guide);
      expect(once, sample).toMatch(/by volume at \$60 per cubic yard|I price a sleeper by volume|I price a couch by volume/);
      if (/Couch<\/td>|sleeper couch is \$250|We price couches/i.test(sample)) {
        expect(once, sample).toContain("$100");
      }
      expect(once, sample).not.toContain("$250");
      expect(once, sample).not.toContain("$350");
      expect(once, sample).not.toContain("$60 per cushion");
      expect(once, sample).not.toContain("call or text for a quote for a 2");
      expect(rewriteEzPriceText(once, guide), sample).toBe(once);
    }
    expect(rewriteEzPriceTokens("A small couch is [[item:couch-small]].", guide)).toContain(
      "[[rate]]",
    );
    expect(rewriteEzPriceTokens("A small couch is [[item:couch-small]].", guide)).not.toContain(
      "[[item:couch-small]]",
    );
    expect(fillBlogPriceText("Each sleeper couch adds [[adj:sleeper-couch-add-on-each-5]].", guide)).toBe(
      "Each sleeper couch adds $100.",
    );
    expect(
      rewriteEzPriceText(
        "Brand X charges $250 for a sleeper and $350 for a large sectional.",
        guide,
      ),
    ).toBe("Brand X charges $250 for a sleeper and $350 for a large sectional.");
  });

  it("keeps couch volume pricing out of specialty lists and in first person", () => {
    const dirt = rewriteEzPriceText(
      "Specific items are priced on their own: a mattress is $100, a washer or dryer is $100 per unit, a treadmill is $150, and a couch is $60 per cushion.",
      guide,
    );
    expect(dirt).toContain("a treadmill is $150.");
    expect(dirt).toContain("I price a couch by volume at $60 per cubic yard");
    expect(dirt).not.toMatch(/priced on their own:[^.]*couch/i);

    const eco = rewriteEzPriceText(
      "Specialty items are priced separately: hot tub removal runs $450 to $850, couch removal is $60 per cushion, and piano removal starts from $375.",
      guide,
    );
    expect(eco).toContain("piano removal starts from $375.");
    expect(eco).toContain("I price a couch by volume at $60 per cubic yard");
    expect(eco).not.toMatch(/priced separately:[^.]*couch/i);

    const basement = rewriteEzPriceText(
      '<h3 id="specialty-items-priced-individually">Specialty items priced individually</h3><p>Some basement regulars have their own prices:</p><ul><li>Couch removal: $60 per cushion</li><li>Mattress removal: $100</li><li>Additional labor: $50 per hour per crew member</li></ul>',
      guide,
    );
    expect(basement).not.toContain("Couch removal:");
    expect(basement).toContain("<li>Mattress removal:");
    expect(basement).toContain("I price a couch by volume at $60 per cubic yard");
    expect(rewriteEzPriceText(basement, guide)).toBe(basement);

    expect(rewriteEzPriceText("Couches are $60 per cushion.", guide)).toBe(
      "I price couches by volume at $60 per cubic yard, with the $150 minimum as the floor.",
    );
    expect(
      rewriteEzPriceText(
        "the minimum load at $150 would cover the boxes and lamp but the couch is priced separately by cushion, so ask us to quote the combination from a photo.",
        guide,
      ),
    ).toContain("I price the couch by volume, not by the cushion");
    expect(rewriteEzPriceText("<tr><td>Couch</td><td>$60 per cushion</td></tr>", guide)).toContain(
      "Each sleeper couch adds $100 on top of the volume price.",
    );
  });

  it("renders stored couch sentences through the production blog path", () => {
    const liveLike: PriceGuide = {
      ...guide,
      specialty: guide.specialty.filter((item) => !/^(Couch small|Sleeper Couch|Sectional couch)/.test(item.item)),
      adjustments: [
        ...guide.adjustments.filter((adjustment) => adjustment.id !== "sleeper-couch-add-on-each-5"),
        {
          id: "sleeper-couch-add-on-each-5",
          label: "Sleeper couch add-on (each)",
          amount: "$100",
          amountNumber: 100,
        },
      ],
    };
    const stored = [
      "For reference, our published prices are $60 per cushion for a couch, $100 for a mattress, from $375 for a piano, $150 for a treadmill, and $450 to $850 for a hot tub.",
      "With us, a single couch is $60 per cushion and a mattress is $100, and larger loads are priced by trailer space.",
      "If you need it gone quickly, a hauler can remove it, and we charge $60 per cushion.",
      "A 2–3 seat couch is $150. A sleeper couch is $250. A large sectional is $350.",
      "Couches are $60 per cushion.",
      "would involve the $100 mattress price, $180 for the couch, and a small trailer share for the rest.",
      "By item that would be $150 for the treadmill, $100 for the mattress and $180 for the couch.",
      'We also publish per-item prices for things like a <a href="https://ezhaulawayllc.com/pricing">couch</a> at $60 per cushion or a mattress at $100, which are often on the same pile after the holidays.',
      "A couch is $150 for a 2–3 seat couch, $250 for a sleeper, and $350 for a large sectional and a mattress is $150 with us.",
    ];
    const tokenForms = [
      "For reference, our published prices are [[item:couch-small]] for a 2–3 seat couch, [[item:sleeper-couch]] for a sleeper, and [[item:sectional-large]] for a large sectional, [[item:mattress-twin]] to [[item:mattress-king]] for a mattress, depending on size, starting at $375 for a piano, $150 for a treadmill, and $400 flat rate for a small tub, $500 flat rate for a standard spa (4–6 people), and $700 flat rate for a large spa or swim spa.",
      "With us, a single couch is [[item:couch-small]] for a 2–3 seat couch, [[item:sleeper-couch]] for a sleeper, and [[item:sectional-large]] for a large sectional and mattresses are [[item:mattress-twin]] to [[item:mattress-king]] depending on size, and larger loads are priced by volume.",
      "If you need it gone quickly, a hauler can remove it, and we charge [[item:couch-small]] for a 2–3 seat couch, [[item:sleeper-couch]] for a sleeper, and [[item:sectional-large]] for a large sectional.",
      "A 2–3 seat couch is [[item:couch-small]]. A sleeper couch is [[item:sleeper-couch]]. A large sectional is [[item:sectional-large]].",
      "and [[item:couch-small]] for the couch, and a volume price for the rest.",
      "and [[item:couch-small]] for a 2–3 seat couch.",
    ];
    const quoteForms = [
      "A 2–3 seat couch is call or text for a quote. A sleeper couch is call or text for a quote. A large sectional is call or text for a quote.",
      "we charge call or text for a quote for a 2–3 seat couch, call or text for a quote for a sleeper, and call or text for a quote for a large sectional.",
      "and call or text for a quote for the couch, and a volume price for the rest.",
    ];

    const render = (html: string, sampleGuide: PriceGuide) => {
      const post = prepareBlogSource(
        {
          meta_description: html,
          content_html: `<p>${html}</p>`,
          json_ld: null,
          faq_json_ld: null,
          faqs: null,
        },
        sampleGuide,
      );
      return fillBlogPriceText(post.content_html ?? "", sampleGuide);
    };

    for (const sampleGuide of [guide, liveLike]) {
      for (const sentence of [...stored, ...tokenForms, ...quoteForms]) {
        const out = render(sentence, sampleGuide);
        expect(out, sentence).toMatch(/I price/);
        expect(out, sentence).not.toMatch(
          /call or text for a quote for a 2|our published prices are priced|we charge priced|as the floor and mattresses|\$60 per cushion|\$250 for a sleeper|\$350 for a large sectional|\[\[item:(?:couch-small|sleeper-couch|sectional-large)\]\]/,
        );
        expect(fillBlogPriceText(out, sampleGuide), sentence).toBe(out);
      }
      expect(fillBlogPriceText(tokenForms[0]!, sampleGuide)).toContain("a piano starts at $375");
      expect(fillBlogPriceText(tokenForms[1]!, sampleGuide)).toContain(
        "I price a single couch by volume at $60 per cubic yard",
      );
      expect(fillBlogPriceText(tokenForms[2]!, sampleGuide)).toContain(
        "I price couches, including sectionals, by volume",
      );
    }
  });

  it("rewrites stored, main-loader token, and quote forms for every affected blog post", () => {
    const liveLike: PriceGuide = {
      ...guide,
      specialty: guide.specialty.filter((item) => !/^(Couch small|Sleeper Couch|Sectional couch)/.test(item.item)),
      adjustments: [
        ...guide.adjustments.filter((adjustment) => adjustment.id !== "sleeper-couch-add-on-each-5"),
        {
          id: "sleeper-couch-add-on-each-5",
          label: "Sleeper couch add-on (each)",
          amount: "$100",
          amountNumber: 100,
        },
      ],
    };
    const broken = [
      /at priced by volume/i,
      /charge priced/i,
      /prices[\s\S]{0,80}are priced by volume/i,
      /\[\[item:(?:couch-small|sleeper-couch|sectional-large)\]\]/,
      /(?:couch|sleeper|sectional)[^.]{0,100}call or text for a quote/i,
      /call or text for a quote[^.]{0,80}(?:couch|sleeper|sectional|2–3 seat)/i,
      /\$60 per cushion/i,
      /\$250 for a sleeper/i,
      /\$350 for a large sectional/i,
    ];
    const render = (html: string, sampleGuide: PriceGuide) => {
      const post = prepareBlogSource(
        {
          meta_description: html,
          content_html: html,
          json_ld: null,
          faq_json_ld: null,
          faqs: null,
        },
        sampleGuide,
      );
      return `${fillBlogPriceText(post.content_html ?? "", sampleGuide)}\n${fillBlogPriceText(post.meta_description ?? "", sampleGuide)}`;
    };

    expect(Object.keys(couchForms).length).toBeGreaterThan(10);
    expect(couchForms["bed-frame-disposal"].token).toContain("[[item:couch-small]]");
    expect(couchForms["bed-frame-disposal"].token).toContain("We price couches at");

    for (const sampleGuide of [guide, liveLike]) {
      for (const [slug, forms] of Object.entries(couchForms)) {
        for (const form of ["stored", "token", "quote"] as const) {
          const out = render(forms[form], sampleGuide);
          for (const pattern of broken) {
            expect(out, `${slug} ${form}`).not.toMatch(pattern);
          }
        }
      }
      for (const slug of ["photo-quote-how-to", "what-can-be-donated"]) {
        const post = scheduledPostForSlug(slug, Date.parse("2026-12-30T18:00:00Z"));
        expect(post, slug).not.toBeNull();
        const prepared = prepareBlogSource(post!, sampleGuide);
        const out = `${fillBlogPriceText(prepared.content_html ?? "", sampleGuide)}\n${(prepared.faqs ?? [])
          .map((item) => fillBlogPriceText(item.answer, sampleGuide))
          .join("\n")}`;
        for (const pattern of broken) {
          expect(out, slug).not.toMatch(pattern);
        }
        expect(out, slug).toMatch(/I price a couch|I price couches/);
      }
    }

    const bedFrame = render(couchForms["bed-frame-disposal"].token, guide);
    expect(bedFrame).toContain("I price couches, including sectionals, by volume");
    expect(bedFrame).not.toContain("We price couches at priced by volume");
  });

  it("reads the sleeper add-on from the shared snapshot instead of the blog fallback", () => {
    const snapshotAddOn = SNAPSHOT_GUIDE.adjustments.find(
      (adjustment) => adjustment.id === "sleeper-couch-add-on-each-5",
    );
    expect(snapshotAddOn?.amountNumber).toBe(100);
    expect(withBlogCouchPricing(SNAPSHOT_GUIDE)).toBe(SNAPSHOT_GUIDE);

    const mutated: PriceGuide = {
      ...SNAPSHOT_GUIDE,
      adjustments: SNAPSHOT_GUIDE.adjustments.map((adjustment) =>
        adjustment.id === "sleeper-couch-add-on-each-5"
          ? { ...adjustment, amount: "$137", amountNumber: 137 }
          : adjustment,
      ),
    };
    const couchRow = "<tr><td>Couch</td><td>$60 per cushion</td></tr>";
    expect(fillBlogPriceText(couchRow, SNAPSHOT_GUIDE)).toContain(
      "Each sleeper couch adds $100 on top of the volume price.",
    );
    expect(fillBlogPriceText(couchRow, mutated)).toContain(
      "Each sleeper couch adds $137 on top of the volume price.",
    );
    expect(fillBlogPriceText(couchRow, mutated)).not.toContain("$100");
    expect(fillBlogPriceText("Each sleeper couch adds [[adj:sleeper-couch-add-on-each-5]].", mutated)).toBe(
      "Each sleeper couch adds $137.",
    );

    const missingAddOn: PriceGuide = {
      ...SNAPSHOT_GUIDE,
      adjustments: SNAPSHOT_GUIDE.adjustments.filter(
        (adjustment) => adjustment.id !== "sleeper-couch-add-on-each-5",
      ),
    };
    expect(fillBlogPriceText(couchRow, missingAddOn)).toContain(
      "Each sleeper couch adds $100 on top of the volume price.",
    );
  });

  it("leaves trailer-as-vehicle mentions and third-party mattress rows unchanged", () => {
    const samples = [
      "We parked the full trailer at the dump.",
      "We hauled it to a full trailer yard.",
      "A half trailer of concrete weighs way more than a half trailer of couches.",
      "<tr><td>Mattresses (national average)</td><td>$50 to $150</td></tr>",
      "<tr><td>Mattress and box spring</td><td>$200</td></tr>",
    ];
    for (const sample of samples) {
      expect(rewriteEzPriceText(sample, guide)).toBe(sample);
    }
  });
});
