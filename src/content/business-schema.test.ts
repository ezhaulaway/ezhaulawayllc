import { describe, expect, it } from "vitest";
import {
  BUSINESS_ID,
  BUSINESS_JSONLD,
  BUSINESS_SAME_AS,
  BUSINESS_SCHEMA,
  GOOGLE_PROFILE_URL,
} from "@/content/site";
import { applyBusinessIdentity, blogSchemas } from "@/lib/blog-schema";
import { buildLlmsText } from "@/lib/llms-text";
import { SNAPSHOT_GUIDE } from "@/lib/price-guide";
import { Route as HomeRoute } from "@/routes/index";

const GOOGLE_CID = "https://www.google.com/maps?cid=4376648729554099718";

describe("business profile structured data", () => {
  it("puts the Google cid in sameAs and leaves share.google out", async () => {
    expect(GOOGLE_PROFILE_URL).toBe(GOOGLE_CID);
    expect([...BUSINESS_SAME_AS]).toContain(GOOGLE_CID);
    expect([...BUSINESS_JSONLD.sameAs]).toEqual([...BUSINESS_SAME_AS]);
    expect(JSON.stringify(BUSINESS_JSONLD)).not.toContain("share.google");

    expect(BUSINESS_SCHEMA.name).toBe("EZ Haulaway");
    expect(BUSINESS_SCHEMA.legalName).toBe("EZ Haulaway LLC");
    expect(JSON.stringify(BUSINESS_SCHEMA)).not.toContain("alternateName");
    expect(BUSINESS_SCHEMA.telephone).toBe("(720) 614-7223");
    expect(BUSINESS_SCHEMA["@id"]).toBe(BUSINESS_ID);
    expect(JSON.stringify(BUSINESS_SCHEMA)).not.toContain("streetAddress");
    expect(JSON.stringify(BUSINESS_SCHEMA)).toContain('"dayOfWeek":"Sunday"');
    expect(JSON.stringify(BUSINESS_SCHEMA)).toContain('"opens":"00:00"');
    expect(BUSINESS_SCHEMA.hasMap).toBe(GOOGLE_CID);
    expect([...(BUSINESS_SCHEMA.sameAs as readonly string[])]).toEqual([...BUSINESS_SAME_AS]);
    expect(JSON.stringify(BUSINESS_SCHEMA)).not.toContain("share.google");

    const headFn = HomeRoute.options.head;
    if (typeof headFn !== "function") throw new Error("homepage head is missing");
    const head = await headFn({ loaderData: undefined } as unknown as Parameters<typeof headFn>[0]);
    const blocks = (head.scripts ?? [])
      .map((script) => String(script?.children ?? ""))
      .filter((script) => script.includes('"sameAs"'));
    expect(blocks).toHaveLength(1);
    for (const block of blocks) {
      const data = JSON.parse(block) as {
        name: string;
        legalName: string;
        sameAs: string[];
        hasMap: string;
      };
      expect(data.sameAs).toContain(GOOGLE_CID);
      expect(data.sameAs).toEqual([...BUSINESS_SAME_AS]);
      expect(block).not.toContain("share.google");
      expect(data.name).toBe("EZ Haulaway");
      expect(JSON.parse(block).telephone).toBe("(720) 614-7223");
      expect(block).not.toContain("streetAddress");
      expect(block).not.toContain("AggregateRating");
      expect(block).not.toContain('"@type":"Review"');
      expect(data.legalName).toBe("EZ Haulaway LLC");
      expect(data.hasMap).toBe(GOOGLE_CID);
    }

    const article = blogSchemas({
      slug: "sample",
      title: "Sample",
      meta_description: null,
      hero_image_url: null,
      article_created_at: null,
      article_updated_at: null,
    });
    expect(JSON.stringify(article)).toContain(BUSINESS_ID);
    expect(JSON.stringify(article)).not.toContain("share.google");
    expect(JSON.stringify(article)).not.toContain("streetAddress");

    const stamped = applyBusinessIdentity({
      "@type": "BlogPosting",
      aggregateRating: { "@type": "AggregateRating", ratingValue: "5", reviewCount: 22 },
      review: [{ "@type": "Review", reviewBody: "Great" }],
      author: {
        "@type": "LocalBusiness",
        name: "EZ Haulaway LLC",
        sameAs: ["https://share.google/cf9FKoYXCi9K62j84"],
      },
      address: {
        "@type": "PostalAddress",
        streetAddress: "1 Old Address",
        addressLocality: "Parker",
      },
    });
    expect(stamped).toEqual({
      "@type": "BlogPosting",
      author: { "@id": BUSINESS_ID },
      address: { "@type": "PostalAddress", addressLocality: "Parker" },
    });
    expect(JSON.stringify(stamped)).not.toContain("share.google");
    expect(JSON.stringify(stamped)).not.toContain("AggregateRating");
    expect(JSON.stringify(stamped)).not.toContain("streetAddress");

    const llms = buildLlmsText(SNAPSHOT_GUIDE);
    for (const url of BUSINESS_SAME_AS) expect(llms).toContain(url);
    expect(llms).not.toContain("share.google");
    expect(llms).not.toContain("thumbtack");
    expect(llms).toContain("https://www.instagram.com/ezhaulawayllc/");
    expect(llms.startsWith("# EZ Haulaway\n")).toBe(true);
    expect(llms).toContain("Business name: EZ Haulaway");
    expect(llms).not.toContain("EZ Haulaway LLC");
    expect(JSON.stringify(BUSINESS_SCHEMA)).not.toContain("thumbtack");
    expect(BUSINESS_SCHEMA.priceRange).toBe("$150-$840");
    const priceRanges = blocks
      .map((block) => JSON.parse(block) as { priceRange?: string })
      .map((data) => data.priceRange);
    expect(priceRanges).toEqual(["$150-$840"]);
  });
});

describe("one FAQPage per service page", () => {
  it("keeps hot tub and mattress questions unique and emits one FAQPage", async () => {
    const { serviceBySlug } = await import("@/content/services");
    const { Route } = await import("@/routes/services.$slug");
    const headFn = Route.options.head;
    if (typeof headFn !== "function") throw new Error("service head is missing");
    for (const slug of ["hot-tub-removal", "mattress-and-bulky-item-removal"] as const) {
      const service = serviceBySlug(slug);
      if (!service) throw new Error(`${slug} is missing`);
      const questions = service.faqs.map(([question]) => question.trim().toLowerCase());
      expect(new Set(questions).size, slug).toBe(questions.length);
      const head = await headFn({
        params: { slug },
        loaderData: { service },
      } as unknown as Parameters<typeof headFn>[0]);
      const faqs = (head.scripts ?? [])
        .map((script) => JSON.parse(String(script?.children ?? "null")) as { "@type"?: string; mainEntity?: { name: string }[] })
        .filter((node) => node["@type"] === "FAQPage");
      expect(faqs, slug).toHaveLength(1);
      expect(faqs[0]?.mainEntity?.map((item) => item.name.trim().toLowerCase())).toEqual(questions);
      const businesses = (head.scripts ?? [])
        .map((script) => JSON.parse(String(script?.children ?? "null")) as { "@type"?: string; "@id"?: string })
        .filter((node) => node["@type"] === "LocalBusiness");
      expect(businesses, slug).toHaveLength(1);
      expect(businesses[0]?.["@id"]).toBe(BUSINESS_ID);
    }
    const hotTub = serviceBySlug("hot-tub-removal");
    expect(hotTub?.faqs.filter(([question]) => question === "How much does hot tub removal cost in Denver?")).toHaveLength(1);
    const electrical = hotTub?.faqs.filter(([question]) => /disconnect|electrical|power/i.test(question)) ?? [];
    expect(electrical).toEqual([
      [
        "Do you disconnect the electrical?",
        "No. The electrical disconnect has to be done by a licensed electrician before we arrive. You arrange that, or it is arranged separately. We do not do electrical work, and we do not open the panel.",
      ],
    ]);
    const hotHead = await headFn({
      params: { slug: "hot-tub-removal" },
      loaderData: { service: hotTub },
    } as unknown as Parameters<typeof headFn>[0]);
    const hotFaq = (hotHead.scripts ?? [])
      .map((script) => JSON.parse(String(script?.children ?? "null")) as {
        "@type"?: string;
        mainEntity?: { name?: string; acceptedAnswer?: { text?: string } }[];
      })
      .find((node) => node["@type"] === "FAQPage");
    const hotAnswer = hotFaq?.mainEntity?.find((item) => item.name === "Do you disconnect the electrical?");
    expect(hotAnswer?.acceptedAnswer?.text).toBe(electrical[0]?.[1]);
    expect(hotFaq?.mainEntity?.some((item) => item.name === "Does the power need to be disconnected?")).toBe(false);
  });
});

describe("pricing page FAQ schema", () => {
  it("emits the visible pricing FAQ and the shared business node", async () => {
    const { pricingFaqs, Route } = await import("@/routes/pricing");
    const { faqPageJsonLd } = await import("@/lib/faq-schema");
    const { SITE_URL } = await import("@/content/site");
    const headFn = Route.options.head;
    if (typeof headFn !== "function") throw new Error("pricing head is missing");
    const head = await headFn({} as Parameters<typeof headFn>[0]);
    const nodes = ((head.scripts ?? []) as Array<{ children?: unknown }>).map(
      (script) => JSON.parse(String(script.children ?? "null")) as { "@type"?: string; "@id"?: string },
    );
    expect(nodes).toHaveLength(2);
    expect(nodes[0]).toMatchObject({
      "@type": "LocalBusiness",
      "@id": BUSINESS_ID,
      name: "EZ Haulaway",
    });
    expect(JSON.stringify(nodes[0])).not.toContain("streetAddress");
    expect(nodes[1]).toEqual(faqPageJsonLd(pricingFaqs, `${SITE_URL}/pricing#faq`));
    const questions = nodes[1] && "mainEntity" in nodes[1]
      ? (nodes[1] as { mainEntity?: { name: string; acceptedAnswer: { text: string } }[] }).mainEntity
      : undefined;
    const { priceText } = await import("@/lib/price-store");
    expect(questions?.map((item) => [item.name, item.acceptedAnswer.text])).toEqual(
      pricingFaqs.map(([question, answer]) => [priceText(question), priceText(answer)]),
    );
    expect(pricingFaqs.join(" ")).not.toMatch(/\$\d/);
    expect(pricingFaqs).toContainEqual([
      "What payment do you take?",
      "We take all forms of payment: card, Venmo, ACH and more. We can send an invoice so you can pay after the job is done.",
    ]);
    expect(pricingFaqs).toContainEqual([
      "Why is my price a range until you see it?",
      "Two jobs that fill the same space can be very different work. A basement of concrete is not a garage of cardboard. The prices on this page are our real list. We confirm your exact number from photos or on site before we load anything.",
    ]);
  });
});

describe("core pages share the business node", () => {
  it("emits one LocalBusiness and nothing else on the core pages without an FAQ", async () => {
    const routes = [
      ["about", "@/routes/about"],
      ["contact", "@/routes/contact"],
      ["what-we-take", "@/routes/what-we-take"],
      ["service-areas", "@/routes/service-areas.index"],
      ["privacy-policy", "@/routes/privacy-policy"],
    ] as const;
    for (const [label, path] of routes) {
      const module = await import(path);
      const headFn = module.Route.options.head;
      if (typeof headFn !== "function") throw new Error(`${label} head is missing`);
      const head = await headFn({} as Parameters<typeof headFn>[0]);
      const scripts = (head.scripts ?? []) as Array<{ children?: unknown }>;
      const nodes = scripts.map(
        (script) => JSON.parse(String(script.children ?? "null")) as { "@type"?: string; "@id"?: string; name?: string },
      );
      expect(nodes, label).toHaveLength(1);
      expect(nodes[0], label).toMatchObject({
        "@type": "LocalBusiness",
        "@id": BUSINESS_ID,
        name: "EZ Haulaway",
        legalName: "EZ Haulaway LLC",
        telephone: "(720) 614-7223",
      });
      const raw = JSON.stringify(nodes[0]);
      expect(raw, label).not.toContain("streetAddress");
      expect(raw, label).not.toContain("AggregateRating");
      expect(raw, label).not.toContain('"@type":"Review"');
    }
  });
});
