import { describe, expect, it } from "vitest";
import { applyEstimatePriceRules, sanitizeSpecialItemNote } from "@/lib/estimate-price-rules";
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
    expect(ruled.special_items[0]?.note).toBe("fridge in a bigger load, $100 Freon fee");
    expect(ruled.special_items[0]?.note).not.toContain("$200");
  });

  it("does not rewrite a box spring add-on as a standalone minimum", () => {
    expect(sanitizeSpecialItemNote("Box spring (add-on)", "$75 add-on", SNAPSHOT_GUIDE)).toBe(
      "$75 add-on",
    );
  });

  it("raises a washer-only note to the minimum pickup", () => {
    expect(sanitizeSpecialItemNote("Washer / dryer (each)", "$100 each", SNAPSHOT_GUIDE)).toContain(
      "$150",
    );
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
