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
        freon_units: 1,
        other_items: false,
      },
      SNAPSHOT_GUIDE,
      { description: "Just a fridge", details: { freonAppliance: "fridge" } },
    );
    expect(ruled.price_low).toBe(200);
    expect(ruled.special_items[0]?.note).toBe("$200");
  });

  it("does not cut a lone-fridge quote above $200 unless the model confirms it", () => {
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
    expect(ruled.price_low).toBe(250);
    expect(ruled.special_items[0]?.note).toMatch(/volume/i);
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
      isFreonOnlyJob(
        "Couch and a fridge",
        { freonAppliance: "fridge" },
        ["Couch", "Fridge"],
        {},
        SNAPSHOT_GUIDE,
      ),
    ).toBe(false);
    expect(ruled.price_low).toBe(250);
    expect(ruled.price_high).toBe(250);
  });

  it("treats fridge and a table, and just plus a mixed load, as mixed", () => {
    expect(
      isFreonOnlyJob(
        "fridge and table",
        { freonAppliance: "fridge" },
        ["Fridge", "Dining table"],
        {},
        SNAPSHOT_GUIDE,
      ),
    ).toBe(false);
    expect(
      isFreonOnlyJob(
        "I just need my couch and fridge gone",
        { freonAppliance: "fridge" },
        ["Fridge"],
        {},
        SNAPSHOT_GUIDE,
      ),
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
    expect(ruled.special_items[0]?.note).toBe(
      "Fridge / Freezer: priced with the load by volume, plus a $100 Freon fee.",
    );
    expect(ruled.special_items[0]?.note).not.toContain("$150");
  });

  it("still treats a composed fridge-only description as standalone", () => {
    const details = { freonAppliance: "fridge" as const, material: "household" as const };
    const composed = composeEstimateDescription("Just a fridge", details, 0);
    expect(composed).toContain("Freon appliance: Fridge");
    expect(composed).toContain("Material: Household junk");
    const summary =
      "One fridge pickup. Freon removal is included in the standalone appliance price.";

    const fromFeed = applyEstimatePriceRules(
      {
        price_low: 150,
        price_high: 150,
        summary,
        items_identified: ["White refrigerator"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$200" }],
        only_freon_appliances: true,
      },
      SNAPSHOT_GUIDE,
      { description: composed, details },
    );
    expect(
      isFreonOnlyJob(
        composed,
        details,
        ["White refrigerator"],
        { freon_units: 1, other_items: false },
        SNAPSHOT_GUIDE,
      ),
    ).toBe(true);
    expect(fromFeed.price_low).toBe(200);
    expect(fromFeed.special_items[0]?.note).toBe("$200");

    const doubled = applyEstimatePriceRules(
      {
        price_low: 300,
        price_high: 300,
        summary,
        items_identified: ["Chest freezer"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$300" }],
        only_freon_appliances: true,
        freon_units: 1,
        other_items: false,
      },
      SNAPSHOT_GUIDE,
      { description: "Just a fridge", details },
    );
    expect(doubled.price_low).toBe(200);
    expect(doubled.special_items[0]?.note).toBe("$200");
  });

  it("treats a photo-only fridge and a descriptive appliance label as standalone", () => {
    const details = { freonAppliance: "fridge" as const };
    const composed = composeEstimateDescription("", details, 2);
    expect(composed).toContain("No written description");
    const ruled = applyEstimatePriceRules(
      {
        price_low: 150,
        price_high: 150,
        summary: "The photos show one refrigerator. Freon removal is included.",
        items_identified: ["French door refrigerator"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$150" }],
        only_freon_appliances: true,
      },
      SNAPSHOT_GUIDE,
      { description: "", details },
    );
    expect(
      isFreonOnlyJob(
        "",
        details,
        ["French door refrigerator"],
        { freon_units: 1, other_items: false },
        SNAPSHOT_GUIDE,
      ),
    ).toBe(true);
    expect(
      isFreonOnlyJob(
        composed,
        details,
        ["Window air conditioner"],
        { freon_units: 1, other_items: false },
        SNAPSHOT_GUIDE,
      ),
    ).toBe(true);
    expect(ruled.price_low).toBe(200);
    expect(ruled.special_items[0]?.note).toBe("$200");
  });

  it("keeps a composed fridge and table as a mixed load", () => {
    const details = { freonAppliance: "fridge" as const };
    const composed = composeEstimateDescription("fridge and table", details, 0);
    const ruled = applyEstimatePriceRules(
      {
        price_low: 250,
        price_high: 250,
        summary: "A fridge and a dining table. Freon is added on top of the volume price.",
        items_identified: ["Fridge", "Dining table"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$150 + $100 Freon" }],
        only_freon_appliances: false,
      },
      SNAPSHOT_GUIDE,
      { description: composed, details },
    );
    expect(
      isFreonOnlyJob(
        composed,
        details,
        ["Fridge", "Dining table"],
        { freon_units: 1, other_items: true },
        SNAPSHOT_GUIDE,
      ),
    ).toBe(false);
    expect(ruled.price_low).toBe(250);
    expect(ruled.special_items[0]?.note).toBe(
      "Fridge / Freezer: priced with the load by volume, plus a $100 Freon fee.",
    );
  });

  it("keeps the curbside discount on a standalone fridge note and price", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 200,
        price_high: 200,
        summary: "One fridge at the curb.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$200 minus $50 curbside" }],
        freon_units: 1,
        other_items: false,
      },
      SNAPSHOT_GUIDE,
      {
        description: "Just a fridge",
        details: { freonAppliance: "fridge", placement: "curbside" },
      },
    );
    expect(ruled.special_items[0]?.note).toBe("$200 minus $50 curbside");
    expect(ruled.price_low).toBe(150);

    const alreadyDiscounted = applyEstimatePriceRules(
      {
        price_low: 150,
        price_high: 150,
        summary: "One fridge at the curb. Freon removal is included.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$150 at the curb" }],
        only_freon_appliances: true,
      },
      SNAPSHOT_GUIDE,
      {
        description: composeEstimateDescription(
          "Just a fridge",
          {
            freonAppliance: "fridge",
            placement: "curbside",
          },
          0,
        ),
        details: { freonAppliance: "fridge", placement: "curbside" },
      },
    );
    expect(alreadyDiscounted.special_items[0]?.note).toBe("$150 at the curb");
    expect(alreadyDiscounted.price_low).toBe(150);

    const bareNote = applyEstimatePriceRules(
      {
        price_low: 200,
        price_high: 200,
        summary: "One curbside fridge.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$150" }],
        freon_units: 1,
        other_items: false,
      },
      SNAPSHOT_GUIDE,
      {
        description: "Just a fridge",
        details: { freonAppliance: "fridge", placement: "curbside" },
      },
    );
    expect(bareNote.special_items[0]?.note).toBe("$150");
    expect(bareNote.price_low).toBe(150);
  });

  it("holds two fridges alone at $200 each", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 300,
        price_high: 300,
        summary: "Two fridges. Freon removal is included.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$200" }],
        only_freon_appliances: true,
        freon_units: 2,
        other_items: false,
      },
      SNAPSHOT_GUIDE,
      { description: "two fridges", details: { freonAppliance: "fridge" } },
    );
    expect(
      isFreonOnlyJob(
        "two fridges",
        { freonAppliance: "fridge" },
        ["Fridge"],
        { freon_units: 2, other_items: false },
        SNAPSHOT_GUIDE,
      ),
    ).toBe(true);
    expect(ruled.price_low).toBe(400);
    expect(ruled.price_high).toBe(400);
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

  it("treats ordinary fridge sentences and brand labels as a lone appliance", () => {
    const cases = [
      {
        description: "Need my old fridge hauled away",
        items: ["Fridge"],
      },
      {
        description: "Old fridge in the basement",
        items: ["Fridge"],
      },
      {
        description: "Old freezer in the basement",
        items: ["Deep freezer"],
      },
      {
        description: "I have a freezer that needs to go",
        items: ["Freezer"],
      },
      {
        description: "Can you take my refrigerator?",
        items: ["Refrigerator"],
      },
      {
        description: "Need a fridge removed",
        items: ["Fridge"],
      },
      {
        description: "Please take my old refrigerator, it is in the kitchen.",
        items: ["Whirlpool refrigerator"],
      },
      {
        description: "can you take an old chest freezer from my garage",
        items: ["Chest freezer"],
      },
      {
        description: "broken window AC unit",
        items: ["Broken window AC"],
      },
      {
        description: "Samsung fridge, still works",
        items: ["Samsung fridge, still works"],
      },
    ];

    for (const sample of cases) {
      const ruled = applyEstimatePriceRules(
        {
          price_low: 150,
          price_high: 300,
          summary: "One appliance pickup. Freon removal is included.",
          items_identified: sample.items,
          special_items: [{ item: "Fridge / Freezer (full size)", note: "$200" }],
          freon_units: 1,
          other_items: false,
          only_freon_appliances: true,
        },
        SNAPSHOT_GUIDE,
        { description: sample.description },
      );
      expect(
        isFreonOnlyJob(
          sample.description,
          undefined,
          sample.items,
          { freon_units: 1, other_items: false },
          SNAPSHOT_GUIDE,
        ),
        sample.description,
      ).toBe(true);
      expect(ruled.price_low, sample.description).toBe(200);
      expect(ruled.special_items[0]?.note, sample.description).toContain("$200");
      expect(ruled.special_items[0]?.note, sample.description).not.toMatch(/volume/i);
    }
  });

  it("does not count feature numbers as extra appliance units", () => {
    const features = [
      "2 door fridge",
      "French door refrigerator",
      "side-by-side fridge",
      "5,000 BTU window AC",
      "10 cu ft freezer",
    ];
    for (const description of features) {
      const ruled = applyEstimatePriceRules(
        {
          price_low: 200,
          price_high: 200,
          summary: "One appliance.",
          items_identified: [description],
          special_items: [{ item: "Fridge / Freezer (full size)", note: "$200" }],
          freon_units: 2,
          other_items: false,
        },
        SNAPSHOT_GUIDE,
        { description },
      );
      expect(ruled.price_low, description).toBe(200);
      expect(ruled.price_high, description).toBe(200);
    }

    const twoUnits = applyEstimatePriceRules(
      {
        price_low: 200,
        price_high: 200,
        summary: "A fridge and a freezer.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$200" }],
        freon_units: 2,
        other_items: false,
      },
      SNAPSHOT_GUIDE,
      { description: "a fridge and a freezer" },
    );
    expect(twoUnits.price_low).toBe(400);
  });

  it("keeps mixed loads mixed and matches the fridge note to that total", () => {
    const mixed = [
      { description: "fridge and table", items: ["Fridge", "Dining table"] },
      { description: "couch and a fridge", items: ["Couch", "Fridge"] },
      { description: "fridge + BBQ", items: ["Fridge", "BBQ grill"] },
    ];
    for (const sample of mixed) {
      const ruled = applyEstimatePriceRules(
        {
          price_low: 250,
          price_high: 250,
          summary: "Mixed load with a fridge.",
          items_identified: sample.items,
          special_items: [{ item: "Fridge / Freezer (full size)", note: "$200" }],
          freon_units: 1,
          other_items: false,
        },
        SNAPSHOT_GUIDE,
        { description: sample.description, details: { freonAppliance: "fridge" } },
      );
      expect(
        isFreonOnlyJob(
          sample.description,
          { freonAppliance: "fridge" },
          sample.items,
          { freon_units: 1, other_items: false },
          SNAPSHOT_GUIDE,
        ),
        sample.description,
      ).toBe(false);
      expect(ruled.price_low, sample.description).toBe(250);
      expect(ruled.special_items[0]?.note, sample.description).toMatch(/volume/i);
      expect(ruled.special_items[0]?.note, sample.description).not.toContain("$200");
    }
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

  it("keeps fridge feature words from turning a lone appliance into a mixed load", () => {
    const cases = [
      {
        description: "Old fridge with a water dispenser",
        items: ["Refrigerator with water dispenser"],
      },
      {
        description: "fridge with ice maker",
        items: ["Fridge with ice maker"],
      },
    ];
    for (const sample of cases) {
      const ruled = applyEstimatePriceRules(
        {
          price_low: 150,
          price_high: 300,
          summary: "One fridge. Freon removal is included.",
          items_identified: sample.items,
          special_items: [{ item: "Fridge / Freezer (full size)", note: "$200" }],
          freon_units: 1,
          other_items: false,
        },
        SNAPSHOT_GUIDE,
        { description: sample.description },
      );
      expect(
        isFreonOnlyJob(
          sample.description,
          undefined,
          sample.items,
          { freon_units: 1, other_items: false },
          SNAPSHOT_GUIDE,
        ),
        sample.description,
      ).toBe(true);
      expect(ruled.price_low, sample.description).toBe(200);
      expect(ruled.special_items[0]?.note, sample.description).toContain("$200");
      expect(ruled.special_items[0]?.note, sample.description).not.toMatch(/volume/i);
    }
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

  it("keeps a water heater and fridge as a mixed load", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 250,
        price_high: 250,
        summary: "Water heater and fridge.",
        items_identified: ["Water heater", "Fridge"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$200" }],
        freon_units: 1,
        other_items: true,
      },
      SNAPSHOT_GUIDE,
      { description: "water heater and fridge" },
    );
    expect(
      isFreonOnlyJob(
        "water heater and fridge",
        undefined,
        ["Water heater", "Fridge"],
        { freon_units: 1, other_items: true },
        SNAPSHOT_GUIDE,
      ),
    ).toBe(false);
    expect(ruled.price_low).toBe(250);
    expect(ruled.special_items[0]?.note).toMatch(/volume/i);
    expect(ruled.special_items[0]?.note).toContain("$100");
    expect(ruled.special_items[0]?.note).not.toContain("$200");
  });

  it("does not treat a fridge-only item list as standalone when the model saw other items", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 250,
        price_high: 250,
        summary: "Fridge and other junk.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$200" }],
        freon_units: 1,
        other_items: true,
      },
      SNAPSHOT_GUIDE,
      { description: "" },
    );
    expect(
      isFreonOnlyJob(
        "",
        undefined,
        ["Fridge"],
        { freon_units: 1, other_items: true },
        SNAPSHOT_GUIDE,
      ),
    ).toBe(false);
    expect(ruled.price_low).toBe(250);
    expect(ruled.special_items[0]?.note).toMatch(/volume/i);
    expect(ruled.special_items[0]?.note).not.toContain("$200");

    const trash = applyEstimatePriceRules(
      {
        price_low: 250,
        price_high: 250,
        summary: "Fridge and trash.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$200, Freon included" }],
        freon_units: 1,
        other_items: true,
      },
      SNAPSHOT_GUIDE,
      { description: "Fridge and trash" },
    );
    expect(trash.price_low).toBe(250);
    expect(trash.special_items[0]?.note).toMatch(/volume/i);
    expect(trash.special_items[0]?.note).not.toContain("Freon included");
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

  it("keeps mixed loads mixed when the model lists only the fridge", () => {
    const descriptions = [
      "fridge and couches",
      "sofa and fridge",
      "fridge and dresser",
      "fridge and mattress",
      "fridge and mattresses",
      "fridge and TV",
      "fridge and a BBQ",
      "fridge and grill",
      "fridge and hot tub",
      "fridge and water heater",
    ];
    for (const description of descriptions) {
      const ruled = applyEstimatePriceRules(
        {
          price_low: 250,
          price_high: 250,
          summary: "Fridge plus another item.",
          items_identified: ["Fridge"],
          special_items: [{ item: "Fridge / Freezer (full size)", note: "$200" }],
          freon_units: 1,
          other_items: false,
        },
        SNAPSHOT_GUIDE,
        { description },
      );
      expect(
        isFreonOnlyJob(
          description,
          undefined,
          ["Fridge"],
          { freon_units: 1, other_items: false },
          SNAPSHOT_GUIDE,
        ),
        description,
      ).toBe(false);
      expect(ruled.price_low, description).toBe(250);
      expect(ruled.special_items[0]?.note, description).toMatch(/volume/i);
      expect(ruled.special_items[0]?.note, description).not.toContain("$200");
    }
  });

  it("keeps fridge feature phrases and a disconnected water line as a lone appliance", () => {
    for (const description of [
      "Old fridge, water line disconnected",
      "mini fridge under my desk",
      "French door refrigerator",
      "side-by-side fridge",
    ]) {
      const ruled = applyEstimatePriceRules(
        {
          price_low: 150,
          price_high: 150,
          summary: "One fridge.",
          items_identified: ["Fridge"],
          special_items: [{ item: "Fridge / Freezer (full size)", note: "$150" }],
          freon_units: 1,
          other_items: false,
        },
        SNAPSHOT_GUIDE,
        { description },
      );
      expect(ruled.price_low, description).toBe(200);
      expect(ruled.special_items[0]?.note, description).not.toMatch(/volume/i);
    }
  });

  it("prices a lone AC label as the standalone appliance", () => {
    for (const label of ["A/C unit", "AC unit", "window unit"]) {
      const ruled = applyEstimatePriceRules(
        {
          price_low: 250,
          price_high: 250,
          summary: "One AC.",
          items_identified: [label],
          special_items: [{ item: label, note: "$250" }],
          freon_units: 1,
          other_items: false,
        },
        SNAPSHOT_GUIDE,
        { description: "Need the window unit gone", details: { freonAppliance: "ac" } },
      );
      expect(ruled.price_low, label).toBe(200);
      expect(ruled.special_items[0]?.note, label).not.toMatch(/volume/i);
    }
  });

  it("treats junk before an appliance as a lone unit and other junk as mixed", () => {
    const lone = applyEstimatePriceRules(
      {
        price_low: 150,
        price_high: 150,
        summary: "One fridge.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$150" }],
        freon_units: 1,
        other_items: false,
      },
      SNAPSHOT_GUIDE,
      { description: "Get this junk fridge out" },
    );
    expect(lone.price_low).toBe(200);
    expect(lone.special_items[0]?.note).not.toMatch(/volume/i);

    const freezer = applyEstimatePriceRules(
      {
        price_low: 150,
        price_high: 150,
        summary: "One freezer.",
        items_identified: ["Freezer"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$150" }],
        freon_units: 1,
        other_items: false,
      },
      SNAPSHOT_GUIDE,
      { description: "old junk freezer" },
    );
    expect(freezer.price_low).toBe(200);
    expect(freezer.special_items[0]?.note).not.toMatch(/volume/i);

    const mixed = applyEstimatePriceRules(
      {
        price_low: 250,
        price_high: 250,
        summary: "Fridge and other junk.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$200" }],
        freon_units: 1,
        other_items: false,
      },
      SNAPSHOT_GUIDE,
      { description: "fridge and some other junk" },
    );
    expect(mixed.price_low).toBe(250);
    expect(mixed.special_items[0]?.note).toMatch(/volume/i);
  });

  it("does not lower a mixed load that names an unknown item", () => {
    for (const description of ["fridge and stove", "fridge and a desk"]) {
      const ruled = applyEstimatePriceRules(
        {
          price_low: 250,
          price_high: 250,
          summary: "Fridge and another item.",
          items_identified: ["Fridge"],
          special_items: [{ item: "Fridge / Freezer (full size)", note: "$200" }],
          freon_units: 1,
          other_items: false,
        },
        SNAPSHOT_GUIDE,
        { description },
      );
      expect(ruled.price_low, description).toBe(250);
      expect(ruled.special_items[0]?.note, description).toMatch(/volume/i);
    }
  });

  it("recognizes an air conditioning unit as an AC", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 150,
        price_high: 150,
        summary: "One AC.",
        items_identified: ["air conditioning unit"],
        special_items: [{ item: "air conditioning unit", note: "$150" }],
        freon_units: 1,
        other_items: false,
      },
      SNAPSHOT_GUIDE,
      { description: "air conditioning unit", details: { freonAppliance: "ac" } },
    );
    expect(ruled.price_low).toBe(200);
    expect(ruled.special_items[0]?.note).not.toMatch(/volume/i);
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

  it("does not raise a photo-only mixed job to a lone-appliance note", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 150,
        price_high: 150,
        summary: "Photos show a fridge and other items.",
        items_identified: [],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$150" }],
        freon_units: 1,
        other_items: true,
      },
      SNAPSHOT_GUIDE,
      { description: "", details: { freonAppliance: "fridge" } },
    );
    expect(ruled.price_low).toBe(150);
    expect(ruled.special_items[0]?.note).not.toMatch(/Freon included/i);
    expect(ruled.special_items[0]?.note).toMatch(/volume/i);
  });

  it("does not raise two Freon units to $400 when the model saw other items", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 380,
        price_high: 380,
        summary: "Fridge, freezer, and boxes.",
        items_identified: ["Fridge", "Freezer"],
        special_items: [
          { item: "Fridge / Freezer (full size)", note: "$100 Freon fee" },
          { item: "Chest freezer", note: "$100 Freon fee" },
        ],
        freon_units: 2,
        other_items: true,
      },
      SNAPSHOT_GUIDE,
      { description: "fridge and chest freezer" },
    );
    expect(ruled.price_low).toBe(380);
    expect(ruled.price_high).toBe(380);
    expect(ruled.special_items[0]?.note).toBe("$100 Freon fee");
    expect(ruled.special_items[0]?.note).not.toMatch(/Freon included/i);
  });

  it("corrects ordinary lone-appliance sentences to a flat $200", () => {
    const cases = [
      { description: "fridge in the garage, need it gone Friday", item: "Fridge" },
      { description: "chest freezer from my mom's house", item: "Chest freezer" },
      { description: "window AC unit on the second floor", item: "window AC unit" },
      { description: "refridgerator", item: "refridgerator" },
      { description: "I have a freezer that needs to go", item: "Freezer" },
      { description: "5,000 BTU window AC", item: "5,000 BTU window AC" },
      { description: "10 cu ft chest freezer", item: "10 cu ft chest freezer" },
    ];
    for (const sample of cases) {
      const description = sample.description;
      const ruled = applyEstimatePriceRules(
        {
          price_low: 150,
          price_high: 300,
          summary: "One appliance.",
          items_identified: [sample.item],
          special_items: [{ item: "Fridge / Freezer (full size)", note: "$250" }],
          freon_units: 1,
          other_items: false,
        },
        SNAPSHOT_GUIDE,
        { description },
      );
      expect(ruled.price_low, description).toBe(200);
      expect(ruled.price_high, description).toBe(200);
      expect(ruled.special_items[0]?.note, description).not.toMatch(/volume/i);
    }
  });

  it("keeps the curbside discount on an ordinary basement fridge sentence", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 200,
        price_high: 200,
        summary: "One fridge.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$200" }],
        freon_units: 1,
        other_items: false,
      },
      SNAPSHOT_GUIDE,
      {
        description: "Old fridge in the basement, please take it Monday",
        details: { freonAppliance: "fridge", placement: "curbside" },
      },
    );
    expect(ruled.price_low).toBe(150);
    expect(ruled.price_high).toBe(150);
  });

  it("lowers a photo-only Freon job with no quick-pick when the model agrees", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 250,
        price_high: 300,
        summary: "One fridge in the photos.",
        items_identified: ["Fridge"],
        special_items: [{ item: "Fridge / Freezer (full size)", note: "$250" }],
        freon_units: 1,
        other_items: false,
      },
      SNAPSHOT_GUIDE,
      { description: "" },
    );
    expect(ruled.price_low).toBe(200);
    expect(ruled.price_high).toBe(200);
    expect(ruled.special_items[0]?.note).not.toMatch(/volume/i);
  });

  it("does not write a standalone note when the text names boxes", () => {
    const ruled = applyEstimatePriceRules(
      {
        price_low: 200,
        price_high: 200,
        summary: "Fridge and boxes.",
        items_identified: ["Fridge"],
        special_items: [
          {
            item: "Fridge / Freezer (full size)",
            note: "priced with the load by volume, plus a $100 Freon fee",
          },
        ],
        freon_units: 1,
        other_items: false,
      },
      SNAPSHOT_GUIDE,
      { description: "Fridge and some boxes" },
    );
    expect(ruled.special_items[0]?.note).toMatch(/volume/i);
    expect(ruled.special_items[0]?.note).not.toMatch(/Freon included/i);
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
