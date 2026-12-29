import { cleanupBlogLinks } from "@/lib/blog-link-cleanup";
import { cleanHtml } from "@/lib/blog-html";
import { removeVisitEzHaulawayCard } from "@/lib/blog-visit-card";
import { rewriteEzPriceText } from "@/lib/blog-ez-prices";
import type { PriceGuide } from "@/lib/price-guide";

type BlogSourcePost = {
  meta_description: string | null;
  content_html: string | null;
  json_ld: unknown;
  faq_json_ld: unknown;
  faqs: Array<{ question: string; answer: string }> | null;
};

function rewriteStaleJson(value: unknown, guide: PriceGuide): unknown {
  if (typeof value === "string") return rewriteEzPriceText(value, guide);
  if (Array.isArray(value)) return value.map((entry) => rewriteStaleJson(entry, guide));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) out[key] = rewriteStaleJson(entry, guide);
    return out;
  }
  return value;
}

/**
 * Clean imported HTML and rewrite stale dollar copy with the live guide.
 * Price tokens stay in place so the page can fill them again after prices refresh.
 */
export function prepareBlogSource<T extends BlogSourcePost>(post: T, guide: PriceGuide): T {
  return {
    ...post,
    meta_description: post.meta_description
      ? rewriteEzPriceText(post.meta_description, guide)
      : post.meta_description,
    content_html: post.content_html
      ? rewriteEzPriceText(
          removeVisitEzHaulawayCard(cleanupBlogLinks(cleanHtml(post.content_html))),
          guide,
        )
      : post.content_html,
    json_ld: post.json_ld == null ? post.json_ld : rewriteStaleJson(post.json_ld, guide),
    faq_json_ld:
      post.faq_json_ld == null ? post.faq_json_ld : rewriteStaleJson(post.faq_json_ld, guide),
    faqs:
      post.faqs == null
        ? post.faqs
        : post.faqs.map((item) => ({
            question: rewriteEzPriceText(item.question, guide),
            answer: rewriteEzPriceText(item.answer, guide),
          })),
  };
}
