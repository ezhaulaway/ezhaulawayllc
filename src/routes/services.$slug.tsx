import { HelpfulGuides } from "@/components/blog-links";
import { CityServiceLink } from "@/components/city-service-link";
import { heroPreload, responsiveImage } from "@/lib/service-images";
import { isLiveCityService, isLiveService } from "@/content/live-pages";
import { retiredServicePath } from "@/content/redirects";
import { faqPageJsonLd } from "@/lib/faq-schema";
import { rich } from "@/components/prose-section";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { ArrowRight, Check, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CtaBand,
  FaqAccordion,
  InlineQuoteForm,
  PageShell,
  SectionHeader,
} from "@/components/site-chrome";
import { services } from "@/content/services";
import { locations, priorityLocations } from "@/content/locations";
import { locations as navigationLocations } from "@/content/navigation";
import { PhoneLink } from "@/components/phone-link";
import { PHONE, PHONE_DISPLAY, SITE_URL, BUSINESS_ID, businessLinkedData, processSteps } from "@/content/site";
import wordmarkSmall from "@/assets/ez-haulaway-wordmark-sm.webp";
import { responsiveImage as logoImage } from "@/lib/logo-images";

export const Route = createFileRoute("/services/$slug")({
  loader: async ({ params }) => {
    const retired = retiredServicePath(params.slug);
    if (retired) {
      throw redirect({ to: "/services/$slug", params: { slug: retired.slice("/services/".length) }, statusCode: 301 });
    }
    const { serviceBySlug } = await import("@/content/services");
    const service = serviceBySlug(params.slug);
    if (!service || !isLiveService(params.slug)) throw notFound();
    return { service };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Service not found — EZ Haulaway" }, { name: "robots", content: "noindex" }] };
    }
    const { service } = loaderData;
    return {
      meta: [
        { title: service.metaTitle },
        { name: "description", content: service.metaDescription },
        { property: "og:title", content: service.metaTitle },
        { name: "twitter:title", content: service.metaTitle },
        { property: "og:description", content: service.metaDescription },
        { name: "twitter:description", content: service.metaDescription },
        { property: "og:type", content: "website" },
        { property: "og:url", content: `${SITE_URL}/services/${params.slug}` },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: `${SITE_URL}/services/${params.slug}` }, heroPreload(service.image)],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            name: service.name,
            serviceType: service.name,
            description: service.metaDescription,
            url: `${SITE_URL}/services/${params.slug}`,
            areaServed: navigationLocations.map((location) => ({ "@type": "City", name: `${location.city}, CO` })),
            provider: { "@id": BUSINESS_ID },
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify(businessLinkedData()),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify(faqPageJsonLd(service.faqs, `${SITE_URL}/services/${params.slug}#faq`)),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
              { "@type": "ListItem", position: 2, name: "What We Take", item: `${SITE_URL}/what-we-take` },
              { "@type": "ListItem", position: 3, name: service.name, item: `${SITE_URL}/services/${params.slug}` },
            ],
          }),
        },
      ],
    };
  },
  component: ServicePage,
  notFoundComponent: ServiceNotFound,
});

function ServiceNotFound() {
  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <h1 className="text-3xl font-extrabold">We couldn’t find that service</h1>
        <p className="mt-4 text-muted-foreground">Browse everything we haul, or call us and describe the job.</p>
        <Button asChild className="mt-8" size="lg">
          <Link to="/what-we-take">See What We Take</Link>
        </Button>
      </div>
    </PageShell>
  );
}

function ServicePage() {
  const { service } = Route.useLoaderData();
  const related = service.related
    .map((slug) => services.find((item) => item.slug === slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <PageShell>
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-5 pt-8 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <span className="px-2">/</span>
            <Link to="/what-we-take" className="hover:text-foreground">What We Take</Link>
            <span className="px-2">/</span>
            <span className="font-semibold text-foreground">{service.name}</span>
          </nav>
        </div>
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
          <div className="min-w-0">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">{service.name}</p>
            <h1 className="mt-4 max-w-2xl text-3xl font-extrabold leading-[1.1] text-foreground sm:text-5xl">
              {service.h1}
            </h1>
            {service.intro.map((paragraph) => (
              <p key={paragraph} className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
                {rich(paragraph)}
              </p>
            ))}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" variant="outline">
                <PhoneLink location="service">
                  <Phone /> Call or Text {PHONE_DISPLAY}
                </PhoneLink>
              </Button>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-lg border border-border bg-muted">
            <img
              {...responsiveImage(service.image)}
              fetchPriority="high"
              loading="eager"
              alt={service.imageAlt}
              width={1024}
              height={768}
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="absolute right-3 top-3 rounded-md border border-secondary-foreground/20 bg-secondary/90 px-3 py-2 shadow-lg backdrop-blur-sm sm:right-4 sm:top-4">
              <img
                {...logoImage(wordmarkSmall, "(min-width: 640px) 144px, 112px")}
                alt="EZ Haulaway"
                width={1254}
                height={302}
                decoding="async"
                className="h-auto w-28 sm:w-36"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div>
            <SectionHeader eyebrow="What's included" title={`What We Haul With ${service.name}`} />
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {service.includes.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm font-semibold">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-12 grid gap-8">
              {service.sections.map((section) => (
                <div key={section.heading}>
                  <h3 className="text-xl font-bold">{section.heading}</h3>
                  {section.text.split("\n\n").map((para, i) => (
                    <p key={i} className="mt-3 max-w-2xl leading-7 text-muted-foreground">{rich(para)}</p>
                  ))}
                  {section.links?.map((link) =>
                    link.city ? (
                      <CityServiceLink key={link.slug + link.city} city={link.city} service={link.slug} className="mt-3 flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
                        {link.label} <ArrowRight className="size-4 shrink-0" />
                      </CityServiceLink>
                    ) : (
                      <Link key={link.slug} to="/services/$slug" params={{ slug: link.slug }} className="mt-3 flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
                        {link.label} <ArrowRight className="size-4 shrink-0" />
                      </Link>
                    ),
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="lg:sticky lg:top-28 lg:self-start">
            <InlineQuoteForm />
          </div>
        </div>
      </section>

      <section className="bg-secondary py-16 text-secondary-foreground sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">Simple from start to finish</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl">How the Job Goes</h2>
          <div className="mt-12 grid gap-8 lg:grid-cols-3">
            {processSteps.map(([number, heading, text]) => (
              <article key={number} className="border-t border-secondary-foreground/20 pt-6">
                <span className="font-display text-5xl font-extrabold text-primary">{number}</span>
                <h3 className="mt-7 text-xl font-bold">{heading}</h3>
                <p className="mt-3 max-w-sm leading-7 text-secondary-foreground/70">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {service.realJob && (
        <section className="border-y border-border bg-muted py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeader eyebrow={service.realJob.eyebrow} title={service.realJob.title} text={service.realJob.text} />
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {([
                ["Before", service.realJob.before],
                ["After", service.realJob.after],
              ] as const).map(([label, photo]) => (
                <figure key={label} className="overflow-hidden rounded-lg border border-border bg-card">
                  <img
                    src={photo.src}
                    srcSet={photo.srcSet}
                    sizes="(min-width: 1280px) 560px, (min-width: 640px) 45vw, 100vw"
                    alt={photo.alt}
                    loading="lazy"
                    decoding="async"
                    width={960}
                    height={1280}
                    className="aspect-[3/4] w-full object-cover"
                  />
                  <figcaption className="px-5 py-3 text-sm font-bold uppercase tracking-[0.14em] text-muted-foreground">{label}</figcaption>
                </figure>
              ))}
            </div>
            <ul className="mt-8 grid gap-3 sm:grid-cols-3">
              {service.realJob.facts.map((fact) => (
                <li key={fact} className="flex items-start gap-3 text-sm font-semibold">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  {fact}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[0.7fr_1.3fr] lg:px-8">
          <SectionHeader
            eyebrow="Common questions"
            title={`${service.name} Questions`}
            text="Still unsure about your specific job? Call or text and we'll talk it through."
          />
          <FaqAccordion faqs={service.faqs} />
        </div>
      </section>

      <section className="border-y border-border bg-muted py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeader eyebrow="Related services" title="You Might Also Need" />
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <article
                key={item.slug}
                className="relative rounded-lg border border-border bg-card p-6 transition-colors hover:border-primary"
              >
                <h3 className="font-display text-lg font-bold">
                  <Link
                    to="/services/$slug"
                    params={{ slug: item.slug }}
                    className="after:absolute after:inset-0 after:content-['']"
                  >
                    {item.name}
                  </Link>
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.summary}</p>
                <span aria-hidden="true" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary">
                  Learn more <ArrowRight className="size-4" />
                </span>
              </article>
            ))}
          </div>
          {priorityLocations.some((location) => isLiveCityService(location.slug, service.slug)) && <div className="mt-12 border-t border-border pt-10">
            <h3 className="font-display text-xl font-bold">
              {service.name} by City
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Same crew, same pricing, same week. Pick your town to see what we haul most there.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {priorityLocations.filter((location) => isLiveCityService(location.slug, service.slug)).map((location) => (
                <CityServiceLink
                  key={location.slug} city={location.slug} service={service.slug}
                  className="inline-flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-4 py-3 text-sm font-semibold transition-colors hover:border-primary"
                >
                  <span>
                    {service.name} in {location.city}, CO
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-primary" />
                </CityServiceLink>
              ))}
            </div>
          </div>}
          <div className="mt-10">
            <p className="font-display font-bold">Junk removal by city</p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Every city we serve has its own page, including{" "}
              <Link to="/service-areas/$city" params={{ city: "parker" }} className="font-semibold text-primary hover:underline">
                Parker
              </Link>{" "}
              and{" "}
              <Link to="/service-areas/$city" params={{ city: "castle-rock" }} className="font-semibold text-primary hover:underline">
                Castle Rock
              </Link>
              .
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {locations.map((location) => (
                <Link
                  key={location.slug}
                  to="/service-areas/$city"
                  params={{ city: location.slug }}
                  className="rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
                >
                  {location.city}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <SectionHeader
            eyebrow="The experience"
            title={`What to Expect When You Book ${service.name}`}
            text="Every job follows the same straightforward process — so you always know where things stand."
          />
          <div className="mt-10 space-y-6 leading-8 text-muted-foreground">
            <p>
              It starts with a photo or a quick call. We look at what you have, give you a straightforward price, and
              schedule a time that works for you — often within a few days. When our crew arrives, we walk the job
              with you and confirm the price before anything is loaded, so the number you approved is the number you pay.
            </p>
            <p>
              From there, you don't lift a thing. We handle the carrying, the stairs, the tight corners, the loading,
              and the haul away — then sweep the area before we leave. Usable items are sorted for donation and
              recycling wherever we can, so less of your load ends up in a landfill.
            </p>
            <p>
              What customers in{" "}
              <Link to="/service-areas/$city" params={{ city: "parker" }} className="font-semibold text-primary hover:underline">
                Parker
              </Link>
              ,{" "}
              <Link to="/service-areas/$city" params={{ city: "castle-rock" }} className="font-semibold text-primary hover:underline">
                Castle Rock
              </Link>
              , and the rest of the Denver metro mention most is the feeling
              afterward: the space is back, the project is finally off the to-do list, and it took one visit instead
              of a whole weekend. That's how {service.name.toLowerCase()} should feel — easy from the first call to
              the final sweep.
            </p>
          </div>
        </div>
      </section>

      <HelpfulGuides path={`/services/${service.slug}`} />
      <CtaBand title={`Need ${service.name}${service.cityPages === false ? "?" : " Today?"}`} text="Send photos or give us a call. We'll get you a straight answer fast." />
    </PageShell>
  );
}
