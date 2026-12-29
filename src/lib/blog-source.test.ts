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

function fullTrailer(guide: PriceGuide): string {
  return formatMoney(Math.max(guide.minimum, 14 * guide.pricePerCubicYard));
}

describe("blog source prices", () => {
  it("rewrites a stale full-trailer phrase into a token the live guide can fill", () => {
    const stale =
      "Our published rates run from $150 for a minimum load to $800 for a full trailer. Small loads start at [[min]].";
    const post = prepareBlogSource(
      {
        meta_description: stale,
        content_html: `<p>${stale}</p>`,
        json_ld: { description: stale },
        faq_json_ld: null,
        faqs: [{ question: "What does a full trailer cost?", answer: stale }],
      },
      SNAPSHOT_GUIDE,
    );

    expect(post.content_html).toContain("[[yd:14]]");
    expect(post.content_html).toContain("[[min]]");
    expect(post.content_html).not.toContain("$800");
    expect(post.content_html).not.toContain(fullTrailer(SNAPSHOT_GUIDE));
    expect(post.faqs?.[0]?.answer).toContain("[[yd:14]]");
    expect(JSON.stringify(post.json_ld)).toContain("[[yd:14]]");

    const filled = fillBlogPriceText(post.content_html ?? "", liveGuide);
    expect(filled).toContain(
      `from ${formatMoney(liveGuide.minimum)} for a minimum load to ${fullTrailer(liveGuide)} for 14 cubic yards`,
    );
    expect(filled).toContain(`Small loads start at ${formatMoney(liveGuide.minimum)}`);
    expect(filled).not.toContain(`${fullTrailer(SNAPSHOT_GUIDE)} for 14 cubic yards`);
    expect(filled).not.toContain(`from ${formatMoney(SNAPSHOT_GUIDE.minimum)} for a minimum load`);
    expect(filled).not.toContain("[[");

    const faq = fillBlogPriceText(post.faqs?.[0]?.answer ?? "", liveGuide);
    expect(faq).toContain(`${fullTrailer(liveGuide)} for 14 cubic yards`);
    expect(faq).toContain(`from ${formatMoney(liveGuide.minimum)} for a minimum load`);
    expect(faq).not.toContain(`${fullTrailer(SNAPSHOT_GUIDE)} for 14 cubic yards`);
  });

  it("does not fill price tokens while the blog route is loading", () => {
    const source = readFileSync("src/routes/blog.$slug.tsx", "utf8");
    const loader = source.slice(source.indexOf("loader:"), source.indexOf("head:"));
    expect(loader).toContain("loadPriceGuide(250)");
    expect(loader).toContain("prepareBlogSource");
    expect(loader).toContain("getGuide()");
    expect(loader).not.toContain("fillBlogPriceText");
    expect(loader).not.toContain("getPriceGuide()");
  });
});
