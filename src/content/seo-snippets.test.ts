import { describe, expect, it } from "vitest";
import {
  articleHeadingHtml,
  articleLeadHtml,
  BLOG_HEAD_OVERRIDES,
  BLOG_LEADS,
} from "@/content/blog-links";
import { customCityServices } from "@/content/custom-city-services";
import { locationBySlug } from "@/content/locations";
import { cityHubTitle } from "@/content/local-seo";
import { serviceBySlug } from "@/content/services";
import { fillBlogPriceText } from "@/lib/blog-ez-prices";
import { priceText, SNAPSHOT_GUIDE } from "@/lib/price-guide";
import { setGuide } from "@/lib/price-store";
import { Route as BlogRoute } from "@/routes/blog.$slug";
import { Route as CityRoute } from "@/routes/service-areas.$city";
import { Route as CityServiceRoute } from "@/routes/service-areas.$city_.$service";
import { Route as ServiceRoute } from "@/routes/services.$slug";
import { BUSINESS_ID, BUSINESS_SCHEMA } from "@/content/site";
import { Route as HomeRoute } from "@/routes/index";
import { Route as WhatWeTakeRoute } from "@/routes/what-we-take";

function titleOf(head: {
  meta?: ReadonlyArray<{ title?: string | undefined } | undefined> | undefined;
}) {
  return head.meta?.find((item) => item?.title)?.title ?? "";
}

function descriptionOf(head: {
  meta?:
    | ReadonlyArray<{ name?: string | undefined; content?: string | undefined } | undefined>
    | undefined;
}) {
  return head.meta?.find((item) => item?.name === "description")?.content ?? "";
}

describe("this week's search snippets", () => {
  it("keeps the Denver furniture snippet distinct from the general furniture page", async () => {
    const headFn = CityServiceRoute.options.head;
    const serviceHeadFn = ServiceRoute.options.head;
    if (typeof headFn !== "function" || typeof serviceHeadFn !== "function") {
      throw new Error("route head is missing");
    }
    const location = locationBySlug("denver");
    const service = serviceBySlug("furniture-removal");
    const custom = customCityServices["denver/furniture-removal"];
    if (!location || !service || !custom) throw new Error("denver furniture content is missing");

    const cityHead = await headFn({
      params: { city: "denver", service: "furniture-removal" },
      loaderData: { location, service, custom },
    } as Parameters<typeof headFn>[0]);
    const serviceHead = await serviceHeadFn({
      params: { slug: "furniture-removal" },
      loaderData: { service },
    } as Parameters<typeof serviceHeadFn>[0]);

    const cityTitle = titleOf(cityHead);
    const cityDescription = descriptionOf(cityHead);
    const serviceTitle = titleOf(serviceHead);
    const serviceDescription = descriptionOf(serviceHead);
    const cityMeta = cityHead.meta ?? [];

    expect(cityTitle).toBe(
      priceText("Denver Furniture Removal Company | Office from [[min]]", SNAPSHOT_GUIDE),
    );
    expect(cityTitle.length).toBeLessThanOrEqual(60);
    expect(cityTitle).toContain("Denver");
    expect(cityTitle).toContain("Company");
    expect(cityTitle).toContain("Office");
    expect(cityDescription).toBe(
      priceText(
        "Family-owned Denver furniture removal company. Homes and offices: sofas, sectionals, and office furniture from [[min]]. Free photo quote. EZ in, junk out.",
        SNAPSHOT_GUIDE,
      ),
    );
    expect(cityDescription.length).toBeLessThanOrEqual(155);
    expect(cityDescription).toContain("Homes and offices");
    expect(cityDescription).toContain("sofas, sectionals, and office furniture");
    expect(cityDescription).toContain("Free photo quote");
    expect(cityDescription).toContain(priceText("[[min]]", SNAPSHOT_GUIDE));
    expect(cityDescription).not.toContain("[[");
    expect(cityMeta.find((item) => item?.property === "og:title")?.content).toBe(cityTitle);
    expect(cityMeta.find((item) => item?.name === "twitter:title")?.content).toBe(cityTitle);
    expect(cityMeta.find((item) => item?.property === "og:description")?.content).toBe(
      cityDescription,
    );
    expect(cityMeta.find((item) => item?.name === "twitter:description")?.content).toBe(
      cityDescription,
    );

    expect(serviceTitle).toBe("Furniture Removal Company | Sofa & Couch Haul");
    expect(serviceTitle.length).toBeLessThanOrEqual(60);
    expect(serviceTitle).not.toContain("Denver");
    expect(serviceDescription.length).toBeLessThanOrEqual(155);
    expect(serviceDescription).not.toContain("Denver");
    expect(serviceTitle).not.toBe(cityTitle);

    const faq = (cityHead.scripts ?? [])
      .map((script) => String(script?.children ?? ""))
      .map(
        (block) =>
          JSON.parse(block) as {
            "@type"?: string;
            mainEntity?: Array<{ name: string; acceptedAnswer: { text: string } }>;
          },
      )
      .find((block) => block["@type"] === "FAQPage");
    expect(faq?.mainEntity?.map((item) => item.name)).toEqual(
      custom.faqs.map(([question]) => question),
    );
    expect(faq?.mainEntity?.some((item) => item.name.includes("office furniture"))).toBe(true);
    expect(JSON.stringify(faq)).not.toContain("[[");
  });

  it("targets junk removal in Centennial and haul-away on what we take", async () => {
    const cityHeadFn = CityRoute.options.head;
    const takeHeadFn = WhatWeTakeRoute.options.head;
    if (typeof cityHeadFn !== "function" || typeof takeHeadFn !== "function") {
      throw new Error("route head is missing");
    }
    const location = locationBySlug("centennial");
    if (!location) throw new Error("centennial content is missing");
    const cityHead = await cityHeadFn({
      params: { city: "centennial" },
      loaderData: { location, specialtyServices: [] },
    } as unknown as Parameters<typeof cityHeadFn>[0]);
    const takeHead = await takeHeadFn({} as Parameters<typeof takeHeadFn>[0]);

    const cityTitle = titleOf(cityHead);
    expect(cityTitle).toBe(priceText(cityHubTitle("Centennial", "centennial"), SNAPSHOT_GUIDE));
    expect(cityTitle.startsWith("Junk Removal in Centennial, CO")).toBe(true);
    expect(cityTitle.length).toBeLessThanOrEqual(60);
    expect(descriptionOf(cityHead).length).toBeLessThanOrEqual(155);
    expect(descriptionOf(cityHead)).toContain("Centennial");

    const takeTitle = titleOf(takeHead);
    const takeDescription = descriptionOf(takeHead);
    expect(takeTitle).toBe("What We'll Haul Away | And What We Can't | EZ Haulaway");
    expect(takeTitle.length).toBeLessThanOrEqual(60);
    expect(takeTitle.toLowerCase()).toContain("haul away");
    expect(takeDescription.toLowerCase()).toContain("haul away");
    expect(takeDescription.toLowerCase()).toContain("can't");
    expect(takeDescription.length).toBeLessThanOrEqual(155);
  });
});

function postFixture(slug: string, title: string, updated: string) {
  return {
    id: 1,
    slug,
    previous_slugs: [],
    title,
    meta_description: "Stored description that the override replaces.",
    hero_image_url: null,
    content_html: `<h1>${title}</h1><p>Body</p>`,
    json_ld: null,
    faq_json_ld: null,
    language_code: "en",
    article_created_at: "2026-10-23T00:00:00+00:00",
    article_updated_at: updated,
    synced_at: updated,
    hero_image_alt: null,
    hero_image_width: null,
    hero_image_height: null,
    faqs: null,
  };
}

describe("Nov 30 search snippets", () => {
  it("answers tipping in the title and meta, and keeps Ben Herrera on the article", async () => {
    const stored = "Do You Tip Junk Haulers? What's Normal and How Much";
    const override = BLOG_HEAD_OVERRIDES["do-you-tip-junk-haulers"];
    expect(override?.syncHeading).toBe(true);
    expect(override!.title.length).toBeLessThanOrEqual(60);
    expect(override!.title).toMatch(/optional/i);
    expect(override!.title).toMatch(/do you tip/i);
    expect(override!.title).not.toMatch(/EZ Haulaway/);
    expect(override!.description).toMatch(/optional/i);
    expect(override!.description).toMatch(/quoted price is what you owe/i);
    expect(override!.title).not.toMatch(/loadup/i);
    expect(override!.description).not.toMatch(/loadup/i);
    expect(BLOG_LEADS["do-you-tip-junk-haulers"]).toBeUndefined();

    const curly = stored.replace("'", "\u2019");
    const html = articleHeadingHtml(
      `<h1 id="tip">${curly}</h1><p>No, you don’t have to tip junk haulers.</p>`,
      stored,
      override!.title,
    );
    expect(html.startsWith(`<h1 id="tip">${override!.title}</h1>`)).toBe(true);
    expect(html).toContain("<p>No, you don’t have to tip junk haulers.</p>");

    const updated = "2026-10-24T04:04:23.299+00:00";
    const headFn = BlogRoute.options.head;
    if (typeof headFn !== "function") throw new Error("blog head is missing");
    const head = await headFn({
      loaderData: postFixture("do-you-tip-junk-haulers", stored, updated),
    } as unknown as Parameters<typeof headFn>[0]);
    const meta = head.meta ?? [];
    const title = meta.find((item) => item?.title)?.title ?? "";
    const description = meta.find((item) => item?.name === "description")?.content ?? "";
    expect(title).toBe(override!.title);
    expect(description).toBe(override!.description);
    expect(description.length).toBeGreaterThanOrEqual(120);
    expect(description.length).toBeLessThanOrEqual(155);
    expect(meta.find((item) => item?.property === "og:title")?.content).toBe(title);
    expect(meta.find((item) => item?.name === "twitter:title")?.content).toBe(title);
    expect(meta.find((item) => item?.property === "og:description")?.content).toBe(description);
    expect(meta.find((item) => item?.name === "twitter:description")?.content).toBe(description);

    const nodes = (head.scripts ?? []).map(
      (script) => JSON.parse(String(script?.children ?? "")) as Record<string, unknown>,
    );
    const article = nodes.find((node) => node["@type"] === "BlogPosting");
    expect(article?.["headline"]).toBe(override!.title);
    expect(article?.["description"]).toBe(description);
    expect(article?.["dateModified"]).toBe(updated);
    expect(JSON.stringify(article?.["author"])).toContain("Ben Herrera");
    expect(JSON.stringify(article?.["author"])).toContain("https://www.ezhaulawayllc.com/#localbusiness");
    const business = nodes.find((node) => node["@type"] === "LocalBusiness");
    expect(business?.["name"]).toBe("EZ Haulaway");
    expect(business?.["@id"]).toBe("https://www.ezhaulawayllc.com/#localbusiness");
    const crumbs = nodes.find((node) => node["@type"] === "BreadcrumbList") as {
      itemListElement?: Array<{ name?: string }>;
    };
    expect(crumbs?.itemListElement?.map((item) => item.name)).toEqual([
      "Home",
      "Blog",
      override!.title,
    ]);
  });

  it("opens the basement post with the live trailer range and a matching snippet", async () => {
    const stored = "Basement Cleanout Cost: What You'll Pay in 2026";
    const override = BLOG_HEAD_OVERRIDES["basement-cleanout-cost"];
    expect(override?.syncHeading).toBe(true);
    expect(override!.title.length).toBeLessThanOrEqual(60);
    expect(override!.title.toLowerCase()).toContain("average basement cleanout cost");
    const description = fillBlogPriceText(override!.description, SNAPSHOT_GUIDE);
    expect(description.length).toBeGreaterThanOrEqual(120);
    expect(description.length).toBeLessThanOrEqual(155);
    expect(description).toContain(priceText("[[min]]", SNAPSHOT_GUIDE));
    expect(description).toContain(priceText("[[yd:7]]", SNAPSHOT_GUIDE));
    expect(description).toContain(priceText("[[yd:14]]", SNAPSHOT_GUIDE));
    expect(description).toContain("full 14-yard trailer");
    expect(description).toContain("about 7 cubic yards");
    expect(description.toLowerCase()).not.toContain("half-full basement");
    expect(description.toLowerCase()).not.toContain("half full");
    expect(description).not.toContain("[[");

    const curly = stored.replace("'", "\u2019");
    const html = fillBlogPriceText(
      articleLeadHtml(
        articleHeadingHtml(
          `<h1 id="base">${curly}</h1><p>Most basement cleanouts cost somewhere between a few hundred dollars and a couple thousand.</p>`,
          stored,
          override!.title,
        ),
        BLOG_LEADS["basement-cleanout-cost"],
      ),
      SNAPSHOT_GUIDE,
    );
    expect(
      html.startsWith(
        `<h1 id="base">${override!.title}</h1><p>Average basement cleanout cost runs from `,
      ),
    ).toBe(true);
    expect(html).toContain(
      `from ${priceText("[[min]]", SNAPSHOT_GUIDE)} for a small load to ${priceText("[[yd:14]]", SNAPSHOT_GUIDE)} for 14 cubic yards`,
    );
    expect(html).toContain(
      `about 7 cubic yards is ${priceText("[[yd:7]]", SNAPSHOT_GUIDE)}`,
    );
    expect(html).toContain("average near $900");
    expect(html).toContain("I price basement cleanouts by volume");
    expect(html.toLowerCase()).not.toContain("half-full basement");
    expect(html.toLowerCase()).not.toContain("half full");
    expect(html).toContain(
      "<p>Most basement cleanouts cost somewhere between a few hundred dollars and a couple thousand.</p>",
    );
    expect(html).not.toContain("[[");

    const updated = "2026-10-25T05:54:18.683+00:00";
    const headFn = BlogRoute.options.head;
    if (typeof headFn !== "function") throw new Error("blog head is missing");
    const head = await headFn({
      loaderData: postFixture("basement-cleanout-cost", stored, updated),
    } as unknown as Parameters<typeof headFn>[0]);
    const meta = head.meta ?? [];
    const title = meta.find((item) => item?.title)?.title ?? "";
    const metaDescription = meta.find((item) => item?.name === "description")?.content ?? "";
    expect(title).toBe(override!.title);
    expect(metaDescription).toBe(description);
    expect(meta.find((item) => item?.property === "og:title")?.content).toBe(title);
    expect(meta.find((item) => item?.name === "twitter:title")?.content).toBe(title);
    expect(meta.find((item) => item?.property === "og:description")?.content).toBe(description);
    expect(meta.find((item) => item?.name === "twitter:description")?.content).toBe(description);

    const nodes = (head.scripts ?? []).map(
      (script) => JSON.parse(String(script?.children ?? "")) as Record<string, unknown>,
    );
    const article = nodes.find((node) => node["@type"] === "BlogPosting");
    expect(article?.["headline"]).toBe(override!.title);
    expect(article?.["description"]).toBe(description);
    expect(article?.["dateModified"]).toBe(updated);
    expect(article?.["datePublished"]).toBe("2026-10-23T00:00:00+00:00");
    expect(JSON.stringify(article?.["author"])).toContain('"name":"Ben Herrera"');
    const crumbs = nodes.find((node) => node["@type"] === "BreadcrumbList") as {
      itemListElement?: Array<{ name?: string; item?: string }>;
    };
    expect(crumbs?.itemListElement?.at(-1)?.name).toBe(override!.title);
    expect(crumbs?.itemListElement?.at(-1)?.item).toBe(
      "https://www.ezhaulawayllc.com/blog/basement-cleanout-cost",
    );
  });
});

describe("Parker city page, stage 1", () => {
  it("owns the Parker title and meta and uses the shared LocalBusiness", async () => {
    const headFn = CityRoute.options.head;
    const homeHeadFn = HomeRoute.options.head;
    if (typeof headFn !== "function" || typeof homeHeadFn !== "function") {
      throw new Error("route head is missing");
    }
    const location = locationBySlug("parker");
    if (!location) throw new Error("parker content is missing");
    const head = await headFn({
      params: { city: "parker" },
      loaderData: { location, specialtyServices: [] },
    } as unknown as Parameters<typeof headFn>[0]);
    const meta = head.meta ?? [];
    const title = titleOf(head);
    const description = descriptionOf(head);
    const renderedTitle = priceText(
      "Junk Removal in Parker, CO | Family-Owned, From [[min]]",
      SNAPSHOT_GUIDE,
    );
    const renderedDescription = priceText(
      "Family-owned Parker crew. Pickups from [[min]]. Stonegate, Stroh Ranch, The Pinery, Mainstreet. Free photo quote, (720) 743-4425.",
      SNAPSHOT_GUIDE,
    );

    expect(title).toBe(renderedTitle);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(cityHubTitle("Parker", "parker").length).toBeLessThanOrEqual(60);
    expect(description).toBe(renderedDescription);
    expect(description.length).toBeGreaterThanOrEqual(120);
    expect(description.length).toBeLessThanOrEqual(160);
    expect(description).not.toContain("[[");
    expect(description).toContain("Stonegate");
    expect(description).toContain("Stroh Ranch");
    expect(description).toContain("The Pinery");
    expect(description).toContain("Mainstreet");
    expect(meta.find((item) => item?.property === "og:title")?.content).toBe(title);
    expect(meta.find((item) => item?.name === "twitter:title")?.content).toBe(title);
    expect(meta.find((item) => item?.property === "og:description")?.content).toBe(description);
    expect(meta.find((item) => item?.name === "twitter:description")?.content).toBe(description);

    const homeHead = await homeHeadFn({ loaderData: undefined } as unknown as Parameters<
      typeof homeHeadFn
    >[0]);
    const renderedHomeTitle = priceText(
      "Affordable Junk Removal in Parker, CO | EZ Haulaway, From [[min]]",
      SNAPSHOT_GUIDE,
    );
    expect(renderedHomeTitle).toBe(
      "Affordable Junk Removal in Parker, CO | EZ Haulaway, From $150",
    );
    expect(titleOf(homeHead)).toBe(renderedHomeTitle);
    expect(homeHead.meta?.find((item) => item?.property === "og:title")?.content).toBe(
      renderedHomeTitle,
    );
    expect(homeHead.meta?.find((item) => item?.name === "twitter:title")?.content).toBe(
      renderedHomeTitle,
    );

    const nodes = (head.scripts ?? []).map(
      (script) => JSON.parse(String(script?.children ?? "")) as Record<string, unknown>,
    );
    const graph = nodes.find((node) => Array.isArray(node["@graph"])) as
      { "@graph": Array<Record<string, unknown>> } | undefined;
    const service = graph?.["@graph"].find((node) => node["@type"] === "Service");
    const businesses = nodes.flatMap((node) => {
      const graphNodes = Array.isArray(node["@graph"])
        ? (node["@graph"] as Array<Record<string, unknown>>)
        : [];
      return [
        ...(node["@type"] === "LocalBusiness" ? [node] : []),
        ...graphNodes.filter((item) => item["@type"] === "LocalBusiness"),
      ];
    });
    expect(businesses).toEqual([BUSINESS_SCHEMA]);
    expect(service?.["provider"]).toEqual({ "@id": BUSINESS_ID });
    expect(BUSINESS_ID).toBe("https://www.ezhaulawayllc.com/#localbusiness");
    expect(JSON.stringify(nodes)).not.toMatch(/Review|AggregateRating/);

    const faq = nodes.find((node) => node["@type"] === "FAQPage") as {
      mainEntity?: Array<{ name: string; acceptedAnswer: { text: string } }>;
    };
    expect(faq?.mainEntity?.map((item) => item.name)).toEqual(
      location.faqs?.map(([question]) => question),
    );
    expect(faq?.mainEntity?.map((item) => item.acceptedAnswer.text)).toEqual(
      location.faqs?.map(([, answer]) => priceText(answer, SNAPSHOT_GUIDE)),
    );
    expect(JSON.stringify(faq)).not.toContain("[[");

    const crumbs = nodes.find((node) => node["@type"] === "BreadcrumbList") as {
      itemListElement?: Array<{ name?: string }>;
    };
    expect(crumbs?.itemListElement?.map((item) => item.name)).toEqual([
      "Home",
      "Service Areas",
      "Parker",
    ]);

    const headings = location.content?.map((section) => section.heading) ?? [];
    expect(headings).toEqual(
      expect.arrayContaining([
        "Parker Neighborhoods We Serve",
        "A Real Parker Job: Basement Cleared in About 45 Minutes",
        "A Cable Machine in Canterberry Crossing",
        "Bulky Items and Parker HOAs",
        "Why Parker Is Home for Us",
        "Where a Parker Load Goes",
      ]),
    );
    expect(headings).not.toContain("Junk Removal in Parker Without the Hassle");
    const copy = JSON.stringify(location.content);
    expect(copy).toContain("/pricing");
    expect(copy).toContain("/instant-estimate");
    const haul = location.content?.find((section) => section.heading === "What We Haul in Parker");
    expect(haul?.paragraphs.join(" ")).not.toMatch(/Most of the Parker calls we get are/i);
    expect(haul?.serviceLinks?.map((item) => item.slug)).toEqual(
      expect.arrayContaining(["appliance-removal", "mattress-and-bulky-item-removal"]),
    );
    expect(copy).toContain("https://parkerco.gov/2081/Recycling");
    expect(copy).toContain("Canterberry Crossing");
    expect(copy).toContain(
      "Parker matters to me because I was born and raised here. My first job was at Mountain Man Nut & Fruit on Dransfeldt, right in the middle of Parker, and I met my wife, Zoe, at the Starbucks off Parker and Lincoln. I love this town and the people in it, and I enjoy serving my community any way I can and meeting the awesome people who live here.",
    );
    expect(copy).not.toMatch(/\bBen was\b|\bHis first job\b|\bHe met Zoe\b/);
    expect(copy).toContain("Salvation Army thrift store on Lincoln Meadows Parkway");
    expect(copy).not.toMatch(/Goodwill|18349|11236/i);
    const cable = location.content?.find((section) =>
      section.heading.startsWith("A Cable Machine"),
    );
    expect(cable?.paragraphs.join(" ")).not.toMatch(/photo/i);
    const basement = location.content?.find((section) =>
      section.heading.startsWith("A Real Parker Job"),
    );
    expect(basement?.paragraphs.join(" ")).toMatch(/before and after photos of that basement/);

    for (const slug of [
      "castle-rock",
      "castle-pines",
      "lone-tree",
      "highlands-ranch",
      "franktown",
      "elizabeth",
      "aurora",
    ]) {
      expect(locationBySlug(slug)?.nearby, slug).toContain("parker");
    }
  });
});

describe("Parker and Denver furniture prices", () => {
  it("fills both titles and descriptions from the price guide, not a hard-coded $120", async () => {
    const cityHeadFn = CityRoute.options.head;
    const furnitureHeadFn = CityServiceRoute.options.head;
    if (typeof cityHeadFn !== "function" || typeof furnitureHeadFn !== "function") {
      throw new Error("route head is missing");
    }
    const shifted = structuredClone(SNAPSHOT_GUIDE);
    shifted.minimum = 175;
    setGuide(shifted);
    try {
      const parker = locationBySlug("parker");
      const denver = locationBySlug("denver");
      const service = serviceBySlug("furniture-removal");
      const custom = customCityServices["denver/furniture-removal"];
      if (!parker || !denver || !service || !custom) throw new Error("page content is missing");

      const parkerHead = await cityHeadFn({
        params: { city: "parker" },
        loaderData: { location: parker, specialtyServices: [] },
      } as unknown as Parameters<typeof cityHeadFn>[0]);
      const furnitureHead = await furnitureHeadFn({
        params: { city: "denver", service: "furniture-removal" },
        loaderData: { location: denver, service, custom },
      } as unknown as Parameters<typeof furnitureHeadFn>[0]);

      const parkerTitle = titleOf(parkerHead);
      const parkerDescription = descriptionOf(parkerHead);
      const furnitureTitle = titleOf(furnitureHead);
      const furnitureDescription = descriptionOf(furnitureHead);

      for (const value of [parkerTitle, parkerDescription, furnitureTitle, furnitureDescription]) {
        expect(value).toContain("$175");
        expect(value).not.toContain("$120");
        expect(value).not.toContain("[[");
      }
      expect(parkerTitle).toContain("From $175");
      expect(furnitureTitle).toContain("from $175");
    } finally {
      setGuide(SNAPSHOT_GUIDE);
    }
  });
});

describe("trailer wording follow-up copy", () => {
  it("fixes the Aurora travel-fee sentence and the Denver furniture volume line", () => {
    const aurora = locationBySlug("aurora")?.content?.find(
      (section) => section.heading === "Aurora Junk Removal Pricing",
    );
    expect(aurora?.paragraphs.join(" ")).toContain(
      "Labor, loading, hauling, and dump fees are included. There is a $50 travel fee for jobs more than 30 miles from Parker.",
    );
    expect(aurora?.paragraphs.join(" ")).not.toContain("included, There is");

    const denverFurniture = customCityServices["denver/furniture-removal"]?.intro.join(" ") ?? "";
    expect(denverFurniture).toContain("Furniture item prices are not added on top of a volume price.");
    expect(denverFurniture).toContain("A sleeper in that load still adds");
    expect(denverFurniture).toContain("Freon per unit");
    expect(denverFurniture).not.toContain("except the sleeper add-on");
    expect(denverFurniture).not.toContain("trailer price");
  });
});
