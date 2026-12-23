import { describe, expect, it } from "vitest";
import { Route as BlogRoute } from "@/routes/blog.$slug";
import { Route as HomeRoute } from "@/routes/index";
import {
  BLOG_AUTHOR_NAME,
  BLOG_BYLINE,
  blogSchemas,
  normalizeArticleAuthors,
  onePostFaqPage,
} from "@/lib/blog-schema";
import { formatMoney, SNAPSHOT_GUIDE } from "@/lib/price-guide";

describe("blog authorship", () => {
  it("credits Ben Herrera and does not attach a made-up bio", () => {
    expect(BLOG_AUTHOR_NAME).toBe("Ben Herrera");
    expect(BLOG_BYLINE).toBe("By Ben Herrera, owner of EZ Haulaway");
    const [article] = blogSchemas({
      slug: "sample",
      title: "Sample",
      meta_description: "A sample post.",
      hero_image_url: null,
      article_created_at: "2026-11-04T14:00:00.000Z",
      article_updated_at: "2026-11-04T14:00:00.000Z",
    }) as Array<Record<string, unknown>>;
    if (!article) throw new Error("missing article schema");
    expect(article["author"]).toMatchObject({
      "@type": "Person",
      name: "Ben Herrera",
      jobTitle: "Owner",
      worksFor: { "@id": "https://www.ezhaulawayllc.com/#localbusiness" },
    });
    expect(JSON.stringify(article["author"])).not.toMatch(
      /bio|certified|journalist|years of experience/i,
    );
  });

  it("replaces a stored persona and leaves the business as the author", () => {
    const persona = normalizeArticleAuthors({
      "@type": "BlogPosting",
      author: {
        "@type": "Person",
        name: "Alex Rivera",
        description: "Denver junk-removal journalist with 10 years of experience.",
      },
    }) as { author: { name: string; description?: string } };
    expect(persona.author.name).toBe("Ben Herrera");
    expect(JSON.stringify(persona.author)).not.toContain("Alex Rivera");
    expect(persona.author.description).toBeUndefined();

    const business = normalizeArticleAuthors({
      "@type": "BlogPosting",
      author: { "@type": "Organization", name: "EZ Haulaway" },
    }) as { author: { "@type": string; name: string } };
    expect(business.author).toEqual({ "@type": "Organization", name: "EZ Haulaway" });
  });
});

describe("imported blog post head", () => {
  it("names Ben Herrera when the stored article has no json_ld, as on furniture-disposal-denver", async () => {
    const headFn = BlogRoute.options.head;
    if (typeof headFn !== "function") throw new Error("blog head is missing");
    const head = await headFn({
      loaderData: {
        id: 1019072,
        slug: "furniture-disposal-denver",
        previous_slugs: [],
        title: "Furniture Disposal in Denver: Every Option, Cost and Rule",
        meta_description: "Furniture disposal in Denver.",
        hero_image_url: "https://example.com/sofa.jpg",
        content_html: "<h1>Furniture</h1>",
        json_ld: null,
        faq_json_ld: null,
        language_code: "en",
        article_created_at: "2026-10-27T00:00:00+00:00",
        article_updated_at: "2026-10-27T04:12:49.25+00:00",
        synced_at: "2026-10-27T05:00:28.666+00:00",
        hero_image_alt: null,
        hero_image_width: null,
        hero_image_height: null,
        faqs: null,
      },
    } as unknown as Parameters<typeof headFn>[0]);
    const article = (head.scripts ?? [])
      .map((script) => String(script?.children ?? ""))
      .find((script) => script.includes("BlogPosting"));
    expect(article).toContain('"name":"Ben Herrera"');
    expect(article).not.toContain('"name":"Ben"');
    expect(BLOG_BYLINE).toBe("By Ben Herrera, owner of EZ Haulaway");
  });

  it("replaces a stored person named Ben before the script is emitted", async () => {
    const headFn = BlogRoute.options.head;
    if (typeof headFn !== "function") throw new Error("blog head is missing");
    const head = await headFn({
      loaderData: {
        id: 7,
        slug: "stored-author",
        previous_slugs: [],
        title: "Stored",
        meta_description: "Stored author.",
        hero_image_url: null,
        content_html: "<p>Body</p>",
        json_ld: {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: "Stored",
          author: { "@type": "Person", name: "Ben" },
        },
        faq_json_ld: null,
        language_code: "en",
        article_created_at: "2026-10-27T00:00:00+00:00",
        article_updated_at: "2026-10-27T00:00:00+00:00",
        synced_at: "2026-10-27T00:00:00+00:00",
        hero_image_alt: null,
        hero_image_width: null,
        hero_image_height: null,
        faqs: null,
      },
    } as unknown as Parameters<typeof headFn>[0]);
    const article = (head.scripts ?? [])
      .map((script) => String(script?.children ?? ""))
      .find((script) => script.includes("BlogPosting"));
    expect(article).toContain('"name":"Ben Herrera"');
    expect(article).not.toContain('"name":"Ben"');
  });
});

describe("imported blog leftover $120 schema", () => {
  const min = formatMoney(SNAPSHOT_GUIDE.minimum);

  it("rewrites BlogPosting descriptions and FAQPage answers that still say $120", async () => {
    const headFn = BlogRoute.options.head;
    if (typeof headFn !== "function") throw new Error("blog head is missing");
    const junkDescription =
      "What junk removal costs in 2026: national ranges, Denver-area trailer-load prices from $120 to $840, item fees, and how to get an exact quote.";
    const head = await headFn({
      loaderData: {
        id: 88,
        slug: "junk-removal-cost",
        previous_slugs: [],
        title: "Junk Removal Cost: What You'll Pay in Denver in 2026",
        meta_description: junkDescription,
        hero_image_url: null,
        content_html:
          "<p>Junk removal cost. Do you charge less if my furniture gets donated?</p>",
        json_ld: {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: "Junk Removal Cost",
          description: junkDescription,
        },
        faq_json_ld: {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "Do you charge less if my furniture gets donated?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "A 2 to 3 seat couch is $150, and jobs start at $120.",
              },
            },
          ],
        },
        language_code: "en",
        article_created_at: "2026-10-24T00:00:00+00:00",
        article_updated_at: "2026-10-25T00:00:00+00:00",
        synced_at: "2026-10-25T00:00:00+00:00",
        hero_image_alt: null,
        hero_image_width: null,
        hero_image_height: null,
        faqs: null,
      },
    } as unknown as Parameters<typeof headFn>[0]);
    const description = (head.meta ?? []).find(
      (item) => item && "name" in item && item.name === "description",
    );
    const og = (head.meta ?? []).find(
      (item) => item && "property" in item && item.property === "og:description",
    );
    expect(description && "content" in description ? description.content : "").toContain(
      `cubic-yard prices from ${min} to $840`,
    );
    expect(og && "content" in og ? og.content : "").not.toContain("$120");
    const scripts = (head.scripts ?? []).map((script) => String(script?.children ?? "")).join("\n");
    expect(scripts).toContain(`cubic-yard prices from ${min} to $840`);
    expect(scripts).toContain(`jobs start at ${min}`);
    expect(scripts).not.toContain("$120");
  });

  it("rewrites stored deck and basement BlogPosting descriptions", async () => {
    const headFn = BlogRoute.options.head;
    if (typeof headFn !== "function") throw new Error("blog head is missing");
    for (const [slug, description, expected] of [
      [
        "deck-removal-cost",
        "Deck removal cost depends on size, height, material, and access. Denver-area haul-away of the debris is priced from $120, with loading included.",
        `priced from ${min}`,
      ],
      [
        "basement-cleanout-cost",
        "Average basement cleanout cost runs from $120 for a small load to $840 for a full 14-yard trailer; a half trailer (about 7 cubic yards) is $420.",
        `from ${min} for a small load`,
      ],
    ] as const) {
      const head = await headFn({
        loaderData: {
          id: 89,
          slug,
          previous_slugs: [],
          title: slug,
          meta_description: description,
          hero_image_url: null,
          content_html: "<p>Cost.</p>",
          json_ld: {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: slug,
            description,
          },
          faq_json_ld: null,
          language_code: "en",
          article_created_at: "2026-10-22T00:00:00+00:00",
          article_updated_at: "2026-10-22T00:00:00+00:00",
          synced_at: "2026-10-22T00:00:00+00:00",
          hero_image_alt: null,
          hero_image_width: null,
          hero_image_height: null,
          faqs: null,
        },
      } as unknown as Parameters<typeof headFn>[0]);
      const scripts = (head.scripts ?? []).map((script) => String(script?.children ?? "")).join("\n");
      expect(scripts).toContain(expected);
      expect(scripts).not.toContain("$120");
    }
  });
});

describe("stored blog FAQ markup", () => {
  const stored = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Do I have to drain the spa?",
        acceptedAnswer: { "@type": "Answer", text: "No." },
      },
      {
        "@type": "Question",
        name: "Is there a crane fee?",
        acceptedAnswer: { "@type": "Answer", text: "No." },
      },
    ],
  };

  it("keeps a stored question only when the article body shows it", () => {
    const kept = onePostFaqPage({
      slug: "hot-tub-removal-cost",
      faqs: null,
      extras: [stored],
      contentHtml: "<p>Do I have to drain the spa? You do not.</p>",
    }) as { mainEntity: Array<{ name: string }> };
    expect(kept.mainEntity.map((item) => item.name)).toEqual(["Do I have to drain the spa?"]);
  });

  it("emits no FAQPage when no stored question is in the article", () => {
    expect(
      onePostFaqPage({
        slug: "hot-tub-removal-cost",
        faqs: null,
        extras: [stored],
        contentHtml: "<p>We haul spas in Parker.</p>",
      }),
    ).toBeNull();
  });

  it("uses the visible FAQ list when the post has one", () => {
    const faq = onePostFaqPage({
      slug: "sample",
      faqs: [{ question: "How much is a tree pickup?", answer: "A single tree starts at [[min]]." }],
      extras: [stored],
      contentHtml: "<p>No questions in the body.</p>",
    }) as { "@type": string; mainEntity: Array<{ name: string }> };
    expect(faq["@type"]).toBe("FAQPage");
    expect(faq.mainEntity.map((item) => item.name)).toEqual(["How much is a tree pickup?"]);
  });
});

describe("homepage review schema", () => {
  it("does not mark up a self-serving aggregate rating", async () => {
    const headFn = HomeRoute.options.head;
    if (typeof headFn !== "function") throw new Error("homepage head is missing");
    const head = await headFn({} as Parameters<typeof headFn>[0]);
    const scripts = (head.scripts ?? []).map((script) => String(script?.children ?? ""));
    const joined = scripts.join("\n");
    expect(joined).not.toContain("AggregateRating");
    expect(joined).not.toContain('"@type":"Review"');
    const businesses = scripts
      .map((script) => JSON.parse(script) as { "@type"?: string; "@id"?: string })
      .filter((node) => node["@type"] === "LocalBusiness");
    expect(businesses).toHaveLength(1);
    expect(businesses[0]?.["@id"]).toBe("https://www.ezhaulawayllc.com/#localbusiness");
    const faqs = scripts
      .map((script) => JSON.parse(script) as { "@type"?: string })
      .filter((node) => node["@type"] === "FAQPage");
    expect(faqs).toHaveLength(1);
  });
});
