import { BUSINESS_ID, SITE_URL } from "@/content/site";
import { faqKey } from "@/lib/faq-schema";
import { priceText } from "@/lib/price-store";
import type { Json } from "@/integrations/supabase/types";

type PostLike = {
  slug: string;
  title: string;
  meta_description: string | null;
  hero_image_url: string | null;
  article_created_at: string | null;
  article_updated_at: string | null;
};

/** The only person credited on a post. In-house posts may instead name the business. */
export const BLOG_AUTHOR_NAME = "Ben Herrera";
export const BLOG_BYLINE = "By Ben Herrera, owner of EZ Haulaway";

function personAuthor() {
  return {
    "@type": "Person" as const,
    name: BLOG_AUTHOR_NAME,
    jobTitle: "Owner",
    worksFor: { "@id": BUSINESS_ID },
  };
}

function isArticleType(type: unknown): boolean {
  return schemaTypes(type).some((item) => /Article|BlogPosting|NewsArticle/.test(item));
}

/** Replace a made-up or first-name-only person. An organization author is left for the business stamp. */
function approvedAuthor(author: unknown): unknown {
  if (Array.isArray(author)) return author.map((item) => approvedAuthor(item));
  if (!author || typeof author !== "object") return personAuthor();
  const record = author as Record<string, unknown>;
  if (record["@id"] === BUSINESS_ID) return { "@id": BUSINESS_ID };
  const types = schemaTypes(record["@type"]);
  if (types.includes("Organization")) return record;
  return personAuthor();
}

/** Imported articles can arrive with a persona in their stored JSON-LD. Keep only Ben Herrera or the business. */
export function normalizeArticleAuthors(node: unknown): unknown {
  if (Array.isArray(node)) return node.map((item) => normalizeArticleAuthors(item));
  if (!node || typeof node !== "object") return node;
  const next: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
    next[key] = key === "author" ? value : normalizeArticleAuthors(value);
  }
  if (isArticleType(next["@type"]) && "author" in next)
    next["author"] = approvedAuthor(next["author"]);
  return next;
}

const BUSINESS_NODE_TYPES = new Set(["LocalBusiness", "JunkRemovalService", "Organization"]);

function schemaTypes(type: unknown): string[] {
  if (typeof type === "string") return [type];
  if (Array.isArray(type)) return type.filter((item): item is string => typeof item === "string");
  return [];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function isRatingNode(node: unknown): boolean {
  return isRecord(node) && schemaTypes(node["@type"]).some((type) => type === "Review" || type === "AggregateRating");
}

function isBusinessNode(node: unknown): boolean {
  return isRecord(node) && schemaTypes(node["@type"]).some((type) => BUSINESS_NODE_TYPES.has(type));
}

/**
 * Point every business node at the one @id, and drop self-serving ratings.
 * A street address on an imported node is removed. This does not add one.
 */
export function applyBusinessIdentity(node: unknown): unknown {
  if (Array.isArray(node)) {
    return node.map((item) => applyBusinessIdentity(item)).filter((item) => item != null && !isRatingNode(item));
  }
  if (!isRecord(node)) return node;
  if (isRatingNode(node)) return null;
  if (isBusinessNode(node)) return { "@id": BUSINESS_ID };
  const next: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(node)) {
    if (key === "aggregateRating" || key === "review") continue;
    const child = applyBusinessIdentity(value);
    if (child == null) continue;
    next[key] = child;
  }
  if (isRecord(next["address"])) {
    const address = { ...next["address"] };
    delete address["streetAddress"];
    next["address"] = address;
  }
  return next;
}

export function blogDates(p: Pick<PostLike, "article_created_at" | "article_updated_at">) {
  const published = p.article_created_at ?? p.article_updated_at;
  const modified = p.article_updated_at ?? p.article_created_at;
  return { published, modified };
}

/** BlogPosting + BreadcrumbList for a post, built from the post's own fields. */
export function blogSchemas(p: PostLike): unknown[] {
  const url = `${SITE_URL}/blog/${p.slug}`;
  const { published, modified } = blogDates(p);
  const publisher = { "@id": BUSINESS_ID };
  return [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      url,
      headline: p.title,
      ...(p.meta_description ? { description: p.meta_description } : {}),
      image: p.hero_image_url ?? `${SITE_URL}/apple-touch-icon.png`,
      ...(published ? { datePublished: published } : {}),
      ...(modified ? { dateModified: modified } : {}),
      author: personAuthor(),
      publisher,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
        { "@type": "ListItem", position: 3, name: p.title, item: url },
      ],
    },
  ];
}

/** Absolute URL for a root-relative site path. Leaves http(s) URLs unchanged. */
export function absoluteSiteUrl(src: string): string {
  if (/^https?:\/\//i.test(src)) return src;
  return `${SITE_URL}${src.startsWith("/") ? src : `/${src}`}`;
}

type ScheduledHero = { src: string; alt: string; width: number; height: number };

function organizationRef(): Json {
  return { "@id": BUSINESS_ID };
}

/** BlogPosting + BreadcrumbList for an in-house post. Author and publisher are EZ Haulaway. */
export function scheduledArticleJsonLd(p: {
  slug: string;
  title: string;
  meta_description: string;
  publish_at: string;
  hero: ScheduledHero | null;
}): Json {
  const url = `${SITE_URL}/blog/${p.slug}`;
  const image: Json = p.hero
    ? {
        "@type": "ImageObject",
        url: absoluteSiteUrl(p.hero.src),
        width: p.hero.width,
        height: p.hero.height,
        caption: p.hero.alt,
      }
    : `${SITE_URL}/apple-touch-icon.png`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      url,
      headline: p.title,
      description: p.meta_description,
      image,
      datePublished: p.publish_at,
      dateModified: p.publish_at,
      author: organizationRef(),
      publisher: organizationRef(),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
        { "@type": "ListItem", position: 3, name: p.title, item: url },
      ],
    },
  ];
}

/** FAQPage for an in-house post, or null when the post has no questions. */
export function scheduledFaqJsonLd(
  slug: string,
  faqs: readonly { question: string; answer: string }[],
): Json | null {
  if (faqs.length === 0) return null;
  const url = `${SITE_URL}/blog/${slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    url,
    mainEntity: uniqueFaqItems(faqs).map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

function uniqueFaqItems(faqs: readonly { question: string; answer: string }[]) {
  const seen = new Set<string>();
  const unique: { question: string; answer: string }[] = [];
  for (const faq of faqs) {
    const key = faqKey(faq.question);
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(faq);
  }
  return unique;
}

export function isFaqPageNode(node: unknown): boolean {
  return isRecord(node) && schemaTypes(node["@type"]).includes("FAQPage");
}

function collectFaqPages(node: unknown, out: Record<string, unknown>[] = []): Record<string, unknown>[] {
  if (Array.isArray(node)) {
    for (const item of node) collectFaqPages(item, out);
    return out;
  }
  if (!isRecord(node)) return out;
  if (isFaqPageNode(node)) {
    out.push(node);
    return out;
  }
  if (Array.isArray(node["@graph"])) collectFaqPages(node["@graph"], out);
  return out;
}

function dedupeFaqNode(node: Record<string, unknown>): Record<string, unknown> {
  const main = Array.isArray(node["mainEntity"]) ? node["mainEntity"] : [];
  const seen = new Set<string>();
  const unique: unknown[] = [];
  for (const item of main) {
    if (!isRecord(item) || typeof item["name"] !== "string") continue;
    const key = faqKey(item["name"]);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }
  return { ...node, mainEntity: unique };
}

function stripFaqPages(node: unknown): unknown {
  if (Array.isArray(node)) return node.filter((item) => !isFaqPageNode(item)).map(stripFaqPages);
  if (!isRecord(node) || isFaqPageNode(node)) return node;
  const next: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(node)) {
    next[key] = key === "@graph" && Array.isArray(value)
      ? value.filter((item) => !isFaqPageNode(item)).map(stripFaqPages)
      : stripFaqPages(value);
  }
  return next;
}

/** Drop FAQ pages out of article JSON so a post can emit exactly one later. */
export function articleNodesWithoutFaq(nodes: readonly unknown[]): unknown[] {
  return nodes.filter((node) => !isFaqPageNode(node)).map(stripFaqPages);
}

/** Plain text of the article a reader can see, for checking that a FAQ question is on the page. */
export function visibleArticleText(html: string): string {
  return priceText(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;|&apos;|&rsquo;|&lsquo;/g, "'")
    .replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function faqQuestionsInBody(node: Record<string, unknown>, contentHtml: string): Record<string, unknown> | null {
  const body = visibleArticleText(contentHtml);
  if (!body) return null;
  const main = Array.isArray(node["mainEntity"]) ? node["mainEntity"] : [];
  const kept = main.filter(
    (item) => isRecord(item) && typeof item["name"] === "string" && body.includes(visibleArticleText(item["name"])),
  );
  if (kept.length === 0) return null;
  return { ...node, mainEntity: kept };
}

/**
 * One FAQPage for a post. The visible post.faqs list wins.
 * A stored FAQPage is used only when that list is empty, and only for questions that appear in the article body.
 */
export function onePostFaqPage(options: {
  slug: string;
  faqs: readonly { question: string; answer: string }[] | null | undefined;
  extras: readonly unknown[];
  contentHtml?: string | null;
}): unknown | null {
  if (options.faqs && options.faqs.length > 0) return scheduledFaqJsonLd(options.slug, options.faqs);
  for (const extra of options.extras) {
    const found = collectFaqPages(extra);
    const first = found[0];
    if (!first) continue;
    return faqQuestionsInBody(dedupeFaqNode(first), options.contentHtml ?? "");
  }
  return null;
}
