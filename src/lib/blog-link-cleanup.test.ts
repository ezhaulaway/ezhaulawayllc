import { describe, expect, it } from "vitest";
import { SCHEDULED_POSTS } from "@/content/scheduled-posts";
import { cleanupBlogLinks } from "./blog-link-cleanup";

const VISIT_CARD =
  '<div data-blg-cta="after_tldr" style="margin:28px 0"><div><a href="https://ezhaulawayllc.com/" style="color:#fff">Visit EZ Haulaway<svg width="17" height="17"></svg></a></div></div>';

describe("cleanupBlogLinks", () => {
  it("removes BabyLoveGrowth credit lines and leaves the sentence out", () => {
    const html =
      '<p>Keep this.</p> <p><a href="https://www.babylovegrowth.ai" target="_blank" rel="noopener">Made with BabyLoveGrowth, an AI SEO writer</a></p>';
    expect(cleanupBlogLinks(html)).toBe("<p>Keep this.</p>");
    expect(cleanupBlogLinks(html)).not.toMatch(/babylove/i);
  });

  it("rewrites a bare-domain href to www and leaves the anchor text", () => {
    const html = '<p>See <a href="https://ezhaulawayllc.com/pricing" target="_blank">pricing</a>.</p>';
    expect(cleanupBlogLinks(html)).toBe(
      '<p>See <a href="https://www.ezhaulawayllc.com/pricing" target="_blank">pricing</a>.</p>',
    );
  });

  it("does not treat a divider tag as a div while protecting the visit card", () => {
    const html = `${VISIT_CARD}<divider><a href="https://ezhaulawayllc.com/pricing">pricing</a></divider>`;
    const out = cleanupBlogLinks(html);
    expect(out.startsWith(VISIT_CARD)).toBe(true);
    expect(out).toContain('href="https://www.ezhaulawayllc.com/pricing"');
  });

  it("leaves the Visit EZ Haulaway card byte for byte, including its apex href", () => {
    const html = `${VISIT_CARD}<p><a href="https://ezhaulawayllc.com/pricing">pricing</a></p>`;
    const out = cleanupBlogLinks(html);
    expect(out.startsWith(VISIT_CARD)).toBe(true);
    expect(out).toContain('href="https://www.ezhaulawayllc.com/pricing"');
  });

  it("points a retired service path at the final URL in one hop", () => {
    const html =
      '<a href="https://ezhaulawayllc.com/services/deck-and-fence-removal">deck and fence removal</a>';
    expect(cleanupBlogLinks(html)).toBe(
      '<a href="https://www.ezhaulawayllc.com/services/deck-removal">deck and fence removal</a>',
    );
  });

  it("points an external redirect at the final URL", () => {
    const html =
      '<a href="https://goodwillcolorado.org/donations/material-donations/" rel="noopener">Goodwill\'s donation list</a>';
    expect(cleanupBlogLinks(html)).toBe(
      '<a href="https://goodwillcolorado.org/material-donations/" rel="noopener">Goodwill\'s donation list</a>',
    );
  });

  it("drops a dead or competitor link and keeps the anchor text", () => {
    const html =
      '<p>A <a href="https://junkpro.cc/junk-removal-fees-surge-80-400-for-same-day-service" rel="nofollow">same-day fee</a> and <a href="https://latestcost.com/deck-demolition-cost-pricing-demolition-projects/">the deck guide</a>.</p>';
    expect(cleanupBlogLinks(html)).toBe("<p>A same-day fee and the deck guide.</p>");
  });

  it("does not rewrite image paths that use the old storage folder name", () => {
    const html =
      '<img src="https://x.supabase.co/storage/v1/object/public/blog-images/babylovegrowth/pic.jpg" alt="Crew">';
    expect(cleanupBlogLinks(html)).toBe(html);
  });

  it("is a no-op on in-house posts", () => {
    for (const post of SCHEDULED_POSTS) {
      expect(cleanupBlogLinks(post.content_html), post.slug).toBe(post.content_html);
    }
  });

  it("is stable when run twice", () => {
    const html = `${VISIT_CARD}<p><a href="https://ezhaulawayllc.com/services/apartment-make-ready-haul-off">apartment make-ready</a></p>`;
    const once = cleanupBlogLinks(html);
    expect(cleanupBlogLinks(once)).toBe(once);
  });
});
