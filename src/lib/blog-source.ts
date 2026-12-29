import { cleanupBlogLinks } from "@/lib/blog-link-cleanup";
import { cleanHtml } from "@/lib/blog-html";
import { removeVisitEzHaulawayCard } from "@/lib/blog-visit-card";
import { rewriteEzPriceJsonTokens, rewriteEzPriceTokens } from "@/lib/blog-ez-prices";
import { rewriteImportedSameDaySentences } from "@/lib/blog-same-day-sentences";
import type { PriceGuide } from "@/lib/price-guide";

type BlogSourcePost = {
  meta_description: string | null;
  content_html: string | null;
  json_ld: unknown;
  faq_json_ld: unknown;
  faqs: Array<{ question: string; answer: string }> | null;
};

/**
 * Clean imported HTML and rewrite stale dollar copy into price tokens.
 * The page fills those tokens from the live guide, including after a price refresh.
 */
export function prepareBlogSource<T extends BlogSourcePost>(post: T, guide: PriceGuide): T {
  return {
    ...post,
    meta_description: post.meta_description
      ? rewriteEzPriceTokens(rewriteImportedSameDaySentences(post.meta_description), guide)
      : post.meta_description,
    content_html: post.content_html
      ? rewriteEzPriceTokens(
          rewriteImportedSameDaySentences(
            removeVisitEzHaulawayCard(cleanupBlogLinks(cleanHtml(post.content_html))),
          ),
          guide,
        )
      : post.content_html,
    json_ld:
      post.json_ld == null
        ? post.json_ld
        : rewriteEzPriceJsonTokens(
            JSON.parse(rewriteImportedSameDaySentences(JSON.stringify(post.json_ld))),
            guide,
          ),
    faq_json_ld:
      post.faq_json_ld == null
        ? post.faq_json_ld
        : rewriteEzPriceJsonTokens(
            JSON.parse(rewriteImportedSameDaySentences(JSON.stringify(post.faq_json_ld))),
            guide,
          ),
    faqs:
      post.faqs == null
        ? post.faqs
        : post.faqs.map((item) => ({
            question: rewriteEzPriceTokens(rewriteImportedSameDaySentences(item.question), guide),
            answer: rewriteEzPriceTokens(rewriteImportedSameDaySentences(item.answer), guide),
          })),
  };
}
