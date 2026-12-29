import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fillBlogPriceText } from "@/lib/blog-ez-prices";
import { prepareBlogSource } from "@/lib/blog-source";
import { formatMoney, SNAPSHOT_GUIDE, type PriceGuide } from "@/lib/price-guide";

const liveGuide: PriceGuide = {
  ...SNAPSHOT_GUIDE,
  minimum: SNAPSHOT_GUIDE.minimum + 25,
  pricePerCubicYard: SNAPSHOT_GUIDE.pricePerCubicYard + 5,
};

describe("blog source prices", () => {
  it("rewrites stale dollars with the live guide and leaves price tokens for the page", () => {
    const post = prepareBlogSource(
      {
        meta_description: "Small loads start at [[min]]. A full trailer was $800 for a full trailer.",
        content_html:
          "<p>Our published rates run from $150 for a minimum load to $800 for a full trailer. Small loads start at [[min]].</p>",
        json_ld: { description: "Jobs start at [[min]]." },
        faq_json_ld: null,
        faqs: [
          {
            question: "What is the minimum?",
            answer: "Small loads start at [[min]]. The old full-trailer price was $800 for a full trailer.",
          },
        ],
      },
      liveGuide,
    );

    const full = formatMoney(Math.max(liveGuide.minimum, 14 * liveGuide.pricePerCubicYard));
    const snapshotFull = formatMoney(
      Math.max(SNAPSHOT_GUIDE.minimum, 14 * SNAPSHOT_GUIDE.pricePerCubicYard),
    );

    expect(post.content_html).toContain("[[min]]");
    expect(post.faqs?.[0]?.answer).toContain("[[min]]");
    expect(post.content_html).toContain(`${full} for 14 cubic yards`);
    expect(post.content_html).not.toContain("$800 for a full trailer");
    expect(post.content_html).not.toContain(snapshotFull);
    const filled = fillBlogPriceText(post.content_html ?? "", liveGuide);
    expect(filled).toContain(`Small loads start at ${formatMoney(liveGuide.minimum)}`);
    expect(filled).not.toContain(`Small loads start at ${formatMoney(SNAPSHOT_GUIDE.minimum)}`);
    expect(filled).not.toContain("[[min]]");
    expect(fillBlogPriceText(post.faqs?.[0]?.answer ?? "", liveGuide)).toContain(
      `Small loads start at ${formatMoney(liveGuide.minimum)}`,
    );
  });

  it("does not fill price tokens while the blog route is loading", () => {
    const source = readFileSync("src/routes/blog.$slug.tsx", "utf8");
    const loader = source.slice(source.indexOf("loader:"), source.indexOf("head:"));
    expect(loader).toContain("loadPriceGuide(250)");
    expect(loader).toContain("prepareBlogSource");
    expect(loader).not.toContain("fillBlogPriceText");
    expect(loader).not.toContain("getGuide()");
  });
});
