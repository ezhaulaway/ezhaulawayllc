import { describe, expect, it } from "vitest";
import {
  applyEstimatePriceRules,
  isFreonOnlyJob,
  sanitizeSpecialItemNote,
} from "@/lib/estimate-price-rules";
import { composeEstimateDescription } from "@/lib/estimate-job";
import { SNAPSHOT_GUIDE } from "@/lib/price-guide";
import { isReachablePhone } from "@/lib/phone";

describe("estimate price rules", () => {
  it("raises a fridge-only quote to the standalone Freon-included price", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 150,
        price_high: 150,
        summary: "One fridge.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$150" }],
      },
      SNAPSHOT_GUIDE,
      { description: "Just a fridge", details: { freonAppliance: "fridge" } },
    );
    expect(ruled.price_low).toBe(200);
    expect(ruled.price_high).toBe(200);
    expect(ruled.special_items[0]?.note).toContain("$200");
  });

  it("rewrites a lone-appliance $250 note to the $200 standalone total", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 250,
        price_high: 250,
        summary: "One fridge.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$250" }],
      },
      SNAPSHOT_GUIDE,
      { description: "Just a fridge", details: { freonAppliance: "fridge" } },
    );
    expect(ruled.price_low).toBe(200);
    expect(ruled.special_items[0]?.note).toBe("$200");
  });

  it("keeps the Freon fee on a fridge note in a mixed load", () => {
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

  it("does not cut a couch and fridge quoted at $250 down to $200", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 250,
        price_high: 250,
        summary: "Couch and fridge.",
        items_identified: ["Couch", "Fridge"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$100 Freon fee" }],
      },
      SNAPSHOT_GUIDE,
      { description: "Couch and a fridge", details: { freonAppliance: "fridge" } },
    );
    expect(
      isFreonOnlyJob("Couch and a fridge", { freonAppliance: "fridge" }, ["Couch", "Fridge"]),
    ).toBe(false);
    expect(ruled.price_low).toBe(250);
    expect(ruled.price_high).toBe(250);
  });

  it("treats fridge and a table, and just plus a mixed load, as mixed", () => {
    expect(
      isFreonOnlyJob("fridge and table", { freonAppliance: "fridge" }, ["Fridge", "Dining table"]),
    ).toBe(false);
    expect(
      isFreonOnlyJob("I just need my couch and fridge gone", { freonAppliance: "fridge" }, [
        "Fridge",
      ]),
    ).toBe(false);
    const ruled = applyEstimatePriceRules(
      {
        price_low: 250,
        price_high: 250,
        summary: "Fridge and a BBQ grill.",
        items_identified: ["Fridge", "BBQ grill"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$150 for the fridge" }],
      },
      SNAPSHOT_GUIDE,
      { description: "fridge and a BBQ grill", details: { freonAppliance: "fridge" } },
    );
    expect(ruled.price_low).toBe(250);
    expect(ruled.special_items[0]?.note).toContain("volume plus $100 Freon");
    expect(ruled.special_items[0]?.note).not.toContain("$150");
  });

  it("keeps the curbside discount on a standalone fridge note and price", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 200,
        price_high: 200,
        summary: "One fridge at the curb.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$200 minus $50 curbside" }],
      },
      SNAPSHOT_GUIDE,
      {
        description: "Just a fridge",
        details: { freonAppliance: "fridge", placement: "curbside" },
      },
    );
    expect(ruled.special_items[0]?.note).toBe("$200 minus $50 curbside");
    expect(ruled.price_low).toBe(150);
  });

  it("does not rewrite a box spring add-on as a standalone minimum", () => {
    expect(sanitizeSpecialItemNote("Box spring (add-on)", "$75 add-on", SNAPSHOT_GUIDE)).toBe(
      "$75 add-on",
    );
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
