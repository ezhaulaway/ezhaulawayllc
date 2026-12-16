import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { PageHero, PageShell, CtaBand } from "@/components/site-chrome";
import { BLOG_HEAD_OVERRIDES } from "@/content/blog-links";
import { SITE_URL } from "@/content/site";
import { listBlogPosts } from "@/lib/blog.functions";
import { blogImageSrcSet, resizedBlogImage } from "@/lib/blog-html";
import { fillBlogPriceText } from "@/lib/blog-ez-prices";
import { usePriceGuide } from "@/hooks/use-price-guide";
import { HOME_HERO_SIZES, responsiveImage } from "@/lib/home-images";
import heroJob1200 from "@/assets/hero-job-1200.webp";

const blogHero = responsiveImage(heroJob1200, "(min-width: 1280px) 560px, (min-width: 1024px) calc(47.5vw - 52px), calc(100vw - 40px)");

/** The holiday cleanout post reused the photo-quote hero. The index card uses this post's own after photo. */
const INDEX_CARD_IMAGE: Record<string, { src: string; alt: string; width: number; height: number }> = {
  "holiday-cleanouts-parker": {
    src: "/blog/holiday-cleanouts-parker/basement-after.webp",
    alt: "Empty finished basement corner with gray walls and light wood floors after a holiday cleanout",
    width: 1200,
    height: 900,
  },
};

const postsQuery = queryOptions({ queryKey: ["blog", "list"], queryFn: () => listBlogPosts() });

const title = "Junk Removal Blog — Hauling Tips from EZ Haulaway";
const description =
  "Practical junk removal, cleanout and hauling advice for Parker, Castle Rock and the Denver metro from the EZ Haulaway crew.";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { name: "twitter:title", content: title },
      { property: "og:description", content: description },
      { name: "twitter:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/blog` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/blog` }],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(postsQuery),
  component: BlogIndex,
});

function fmt(d: string | null) {
  return d
    ? new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : "";
}

function BlogIndex() {
  const { data: posts } = useSuspenseQuery(postsQuery);
  const guide = usePriceGuide();
  return (
    <PageShell>
      <PageHero
        eyebrow="Blog"
        title="Junk Removal Tips & Local Hauling Advice"
        text="Straight answers on cleanouts, disposal and getting stuff out of your way across the Denver metro."
        image={blogHero.src}
        imageSrcSet={blogHero.srcSet}
        imageSizes={blogHero.sizes ?? HOME_HERO_SIZES}
        imageAlt="Ben Herrera, owner of EZ Haulaway, smiling in front of the red FX4 truck and black dump trailer in Parker, CO"
        imageWidth={1200}
        imageHeight={800}
      />
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          {posts.length === 0 ? (
            <p className="text-center text-lg text-muted-foreground">
              New articles are on the way — check back soon.
            </p>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => {
                const cardImage = INDEX_CARD_IMAGE[p.slug];
                const imageSrc = cardImage?.src ?? p.hero_image_url;
                const imageAlt = cardImage?.alt ?? p.hero_image_alt ?? "";
                return (
                <Link
                  key={p.id}
                  to="/blog/$slug"
                  params={{ slug: p.slug }}
                  lang={p.language_code ?? undefined}
                  className="group overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-lg"
                >
                  {imageSrc ? (
                    <img
                      src={resizedBlogImage(imageSrc, 800) ?? imageSrc}
                      srcSet={blogImageSrcSet(imageSrc) ?? undefined}
                      sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                      alt={imageAlt}
                      {...(cardImage
                        ? { width: cardImage.width, height: cardImage.height }
                        : p.hero_image_width != null && p.hero_image_height != null
                        ? { width: p.hero_image_width, height: p.hero_image_height }
                        : {})}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/9] w-full object-cover"
                    />
                  ) : null}
                  <div className="p-6">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
                      {fmt(p.article_created_at)}
                    </p>
                    <h2 className="mt-2 text-xl font-extrabold leading-snug text-foreground group-hover:text-primary">
                      {BLOG_HEAD_OVERRIDES[p.slug]?.title ?? p.title}
                    </h2>
                    {(BLOG_HEAD_OVERRIDES[p.slug]?.description ?? p.meta_description) ? (
                      <p className="mt-3 line-clamp-3 text-muted-foreground">
                        {fillBlogPriceText(
                          BLOG_HEAD_OVERRIDES[p.slug]?.description ?? p.meta_description ?? "",
                          guide,
                        )}
                      </p>
                    ) : null}
                  </div>
                </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
      <CtaBand />
    </PageShell>
  );
}
