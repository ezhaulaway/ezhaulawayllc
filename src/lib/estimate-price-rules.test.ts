import { describe, expect, it } from "vitest";
import { applyEstimatePriceRules, sanitizeSpecialItemNote } from "@/lib/estimate-price-rules";
import { composeEstimateDescription } from "@/lib/estimate-job";
import { SNAPSHOT_GUIDE } from "@/lib/price-guide";
import { isReachablePhone } from "@/lib/phone";

describe("estimate price rules", () => {
  it("does not rewrite a box spring add-on as a standalone minimum", () => {
    expect(sanitizeSpecialItemNote("Box spring (add-on)", "$75 add-on", SNAPSHOT_GUIDE)).toBe(
      "$75 add-on",
    );
  });

  it("does not raise a sleeper couch add-on to the single-item minimum", () => {
    expect(
      sanitizeSpecialItemNote(
        "Sleeper couch add-on (each)",
        "$100 add-on",
        SNAPSHOT_GUIDE,
        { singleItemJob: true },
      ),
    ).toBe("$100 add-on");
    const ruled = applyEstimatePriceRules(
      {
        price_low: 250,
        price_high: 250,
        summary: "One sleeper couch.",
        items_identified: ["Sleeper couch"],
        special_items: [{ item: "Sleeper couch add-on (each)", note: "$100 add-on" }],
      },
      SNAPSHOT_GUIDE,
      { description: "Just a sleeper couch" },
    );
    expect(ruled.special_items[0]?.note).toBe("$100 add-on");
    expect(ruled.special_items[0]?.note).not.toContain("$150");
    expect(ruled.price_low).toBe(250);
  });

  it("raises a washer-only note to the minimum pickup", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 100,
        price_high: 100,
        summary: "One washer.",
        items_identified: ["Washer"],
        special_items: [{ item: "Washer / dryer (each)", note: "$100 each" }],
      },
      SNAPSHOT_GUIDE,
      { description: "Just a washer" },
    );
    expect(ruled.price_low).toBe(150);
    expect(ruled.special_items[0]?.note).toContain("$150");
  });

  it("raises a washer note when the customer uses an ordinary sentence", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 100,
        price_high: 100,
        summary: "One washer.",
        items_identified: ["Washer"],
        special_items: [{ item: "Washer / dryer (each)", note: "$100 each" }],
      },
      SNAPSHOT_GUIDE,
      { description: "Need my old washer hauled away" },
    );
    expect(ruled.price_low).toBe(150);
    expect(ruled.special_items[0]?.note).toContain("$150");
  });

  it("keeps a dresser list price when the dresser is not the whole job", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 235,
        price_high: 235,
        summary: "Couch and dresser.",
        items_identified: ["Couch", "Dresser"],
        special_items: [{ item: "Dresser", note: "$85" }],
      },
      SNAPSHOT_GUIDE,
      { description: "Couch and a dresser" },
    );
    expect(ruled.special_items[0]?.note).toBe("$85");
    expect(ruled.price_low).toBe(235);
  });

  it("keeps a dresser list price when the description names another item", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 235,
        price_high: 235,
        summary: "Couch and dresser.",
        items_identified: ["Dresser"],
        special_items: [{ item: "Dresser", note: "$85" }],
      },
      SNAPSHOT_GUIDE,
      { description: "couch and dresser" },
    );
    expect(ruled.special_items[0]?.note).toBe("$85");
    expect(ruled.price_low).toBe(235);
  });

  it("floors a lone water heater or BBQ grill note to the minimum", () => {
    const heater = applyEstimatePriceRules(
      {
        price_low: 125,
        price_high: 125,
        summary: "One water heater.",
        items_identified: ["Water heater"],
        special_items: [{ item: "Water heater", note: "$125" }],
      },
      SNAPSHOT_GUIDE,
      { description: "Old water heater" },
    );
    expect(heater.price_low).toBe(150);
    expect(heater.special_items[0]?.note).toContain("$150");

    const grill = applyEstimatePriceRules(
      {
        price_low: 75,
        price_high: 75,
        summary: "One BBQ grill.",
        items_identified: ["BBQ grill"],
        special_items: [{ item: "BBQ grill", note: "$75" }],
      },
      SNAPSHOT_GUIDE,
      { description: "Old BBQ grill" },
    );
    expect(grill.price_low).toBe(150);
    expect(grill.special_items[0]?.note).toContain("$150");
  });

  it("keeps a dresser list price when the description also names a nightstand", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 200,
        price_high: 200,
        summary: "Dresser and nightstand.",
        items_identified: ["Dresser"],
        special_items: [{ item: "Dresser", note: "$85" }],
      },
      SNAPSHOT_GUIDE,
      { description: "dresser and nightstand" },
    );
    expect(ruled.special_items[0]?.note).toBe("$85");
    expect(ruled.price_low).toBe(200);
  });

  it("shows Freon appliance prices and notes exactly as the model returned them", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 150,
        price_high: 250,
        summary: "One fridge.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$100 Freon" }],
      },
      SNAPSHOT_GUIDE,
      { description: "Just a fridge", details: { freonAppliance: "fridge" } },
    );
    expect(ruled.price_low).toBe(150);
    expect(ruled.price_high).toBe(250);
    expect(ruled.special_items[0]?.note).toBe("$100 Freon");
  });

  it("keeps a dresser list price when the job is a fridge and a dresser", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 235,
        price_high: 235,
        summary: "Fridge and dresser.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Dresser", note: "$85" }],
      },
      SNAPSHOT_GUIDE,
      { description: "fridge and dresser", details: { freonAppliance: "fridge" } },
    );
    expect(ruled.special_items[0]?.note).toBe("$85");
    expect(ruled.price_low).toBe(235);
  });

  it("leaves a Freon fee line at $100 per unit", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 280,
        price_high: 280,
        summary: "Fridge and dresser.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Freon fee", note: "$100 per unit" }],
      },
      SNAPSHOT_GUIDE,
      { description: "fridge and dresser", details: { freonAppliance: "fridge" } },
    );
    expect(ruled.special_items[0]?.note).toBe("$100 per unit");
    expect(
      sanitizeSpecialItemNote("Freon fee", "$100 per unit", SNAPSHOT_GUIDE, { singleItemJob: true }),
    ).toBe("$100 per unit");
  });

  it("floors a lone dresser note to the minimum pickup", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 85,
        price_high: 85,
        summary: "One dresser.",
        items_identified: ["Dresser"],
        special_items: [{ item: "Dresser", note: "$85" }],
      },
      SNAPSHOT_GUIDE,
      { description: "Just a dresser" },
    );
    expect(ruled.price_low).toBe(150);
    expect(ruled.special_items[0]?.note).toBe("$150 minimum pickup");
  });

  it("floors a lone recliner note to the minimum pickup", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 125,
        price_high: 125,
        summary: "One recliner.",
        items_identified: ["Recliner"],
        special_items: [{ item: "Recliner", note: "$125" }],
      },
      SNAPSHOT_GUIDE,
      { description: "Just a recliner" },
    );
    expect(ruled.price_low).toBe(150);
    expect(ruled.special_items[0]?.note).toBe("$150 minimum pickup");
  });

  it("rewrites only the item's own whole-dollar price", () => {
    expect(
      sanitizeSpecialItemNote("Dresser", "$850", SNAPSHOT_GUIDE, { singleItemJob: true }),
    ).toBe("$850");
    expect(
      sanitizeSpecialItemNote("Dresser", "$85 plus $25 labor", SNAPSHOT_GUIDE, {
        singleItemJob: true,
      }),
    ).toBe("$150 minimum pickup plus $25 labor");
    expect(
      sanitizeSpecialItemNote("Dresser", "$85.00", SNAPSHOT_GUIDE, { singleItemJob: true }),
    ).toBe("$150 minimum pickup");
    expect(
      sanitizeSpecialItemNote("Dresser", "$85.00,", SNAPSHOT_GUIDE, { singleItemJob: true }),
    ).toBe("$150 minimum pickup,");
    expect(
      sanitizeSpecialItemNote("Dresser", "$85-$100", SNAPSHOT_GUIDE, { singleItemJob: true }),
    ).toBe("$85-$100");
  });

  it("floors a pickup-fee note on a lone dresser and keeps a separate fee line", () => {
    expect(
      sanitizeSpecialItemNote("Dresser", "Pickup fee: $85", SNAPSHOT_GUIDE, { singleItemJob: true }),
    ).toBe("Pickup fee: $150 minimum pickup");
    expect(
      sanitizeSpecialItemNote("Dresser", "Travel fee: $50", SNAPSHOT_GUIDE, { singleItemJob: true }),
    ).toBe("Travel fee: $50");
    expect(
      sanitizeSpecialItemNote("Disposal fee", "$85", SNAPSHOT_GUIDE, { singleItemJob: true }),
    ).toBe("$85");
  });

  it("does not rewrite a Freon removal line", () => {
    expect(
      sanitizeSpecialItemNote("Freon removal", "$100 Freon", SNAPSHOT_GUIDE, {
        singleItemJob: true,
      }),
    ).toBe("$100 Freon");
    const ruled = applyEstimatePriceRules(
      {
        price_low: 150,
        price_high: 150,
        summary: "One fridge.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Freon removal", note: "$100 Freon" }],
      },
      SNAPSHOT_GUIDE,
      { description: "Just a fridge", details: { freonAppliance: "fridge" } },
    );
    expect(ruled.special_items[0]?.note).toBe("$100 Freon");
  });

  it("keeps a dresser list price when the description also names a microwave", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 200,
        price_high: 200,
        summary: "Dresser and microwave.",
        items_identified: ["Dresser"],
        special_items: [{ item: "Dresser", note: "$85" }],
      },
      SNAPSHOT_GUIDE,
      { description: "old dresser and microwave" },
    );
    expect(ruled.special_items[0]?.note).toBe("$85");
    expect(ruled.price_low).toBe(200);
  });

  it("does not turn a mixed-load Freon fee into the standalone appliance price", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 280,
        price_high: 280,
        summary: "Couch and fridge.",
        items_identified: ["Couch", "Fridge"],
        special_items: [
          { item: "Fridge / Freezer (full size)", note: "fridge in a bigger load, $100 Freon fee" },
        ],
      },
      SNAPSHOT_GUIDE,
      { description: "Couch and a fridge", details: { freonAppliance: "fridge" } },
    );
    expect(ruled.price_low).toBe(280);
    expect(ruled.special_items[0]?.note).toBe("fridge in a bigger load, $100 Freon fee");
    expect(ruled.special_items[0]?.note).not.toContain("$200");
  });
});

describe("estimate job details", () => {
  it("lets photos stand in for a written description", () => {
    expect(composeEstimateDescription("", { placement: "curbside" }, 2)).toContain(
      "No written description",
    );
    expect(composeEstimateDescription("", { placement: "curbside" }, 2)).toContain(
      "Pickup: Curbside",
    );
  });
});

describe("phone validation", () => {
  it("requires at least 10 digits", () => {
    expect(isReachablePhone("303-555-0100")).toBe(true);
    expect(isReachablePhone("555-0100")).toBe(false);
  });
});
