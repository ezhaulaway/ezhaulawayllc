import { CityServiceLink } from "@/components/city-service-link";
import { isLiveCityService } from "@/content/live-pages";
import { ProseSection } from "@/components/prose-section";
import { pageExtras } from "@/content/page-extras";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { CtaBand, PageHero, PageShell, SectionHeader } from "@/components/site-chrome";
import { services } from "@/content/services";
import { SITE_URL, businessLinkedData } from "@/content/site";
import { responsiveImage as responsiveServiceImage } from "@/lib/service-images";
import { heroPreload, responsiveImage } from "@/lib/page-hero-images";
import whatWeTakeHero from "@/assets/real-IMG_5076-1000.webp";

const whatWeTakeHeroImage = responsiveImage(whatWeTakeHero);

const title = "What We'll Haul Away | And What We Can't | EZ Haulaway";
const description =
  "What EZ Haulaway will haul away in Parker and the Denver metro, including furniture, appliances, debris, and cleanouts, and the items we can't take.";

export const Route = createFileRoute("/what-we-take")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { name: "twitter:title", content: title },
      { property: "og:description", content: description },
      { name: "twitter:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/what-we-take` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/what-we-take` }, heroPreload(whatWeTakeHero)],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(businessLinkedData()) }],
  }),
  component: WhatWeTakePage,
});

const notTaken = [
  "Wet or liquid paint, solvents, and chemicals",
  "Asbestos and hazardous materials",
  "Medical or biological waste",
  "Fuel, oil, and propane tanks",
];

const taken = [
  "Furniture",
  "Appliances",
  "Mattresses and box springs",
  "Electronics and e-waste",
  "Hot tubs",
  "Sheds, decks, and fences",
  "Yard and landscaping debris",
  "Sod and lawn",
  "Construction debris",
  "Cleanouts",
  "Wood pallets",
];

function WhatWeTakePage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="What we haul"
        title="What We'll Haul Away"
        text="From a single mattress to a whole property, this is what EZ Haulaway will haul away in Parker and the Denver metro, and, just below, what we can't take."
        image={whatWeTakeHeroImage.src}
        imageSrcSet={whatWeTakeHeroImage.srcSet}
        imageSizes={whatWeTakeHeroImage.sizes}
        imageAlt="EZ Haulaway crew moving a wheeled bin beside the black dump trailer"
        imageWidth={1000}
        imageHeight={1500}
      />

      <section className="border-b border-border py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <p className="text-lg leading-8 text-muted-foreground">
            We haul furniture, appliances, debris, and cleanouts in Parker and the Denver metro, from
            a single mattress to a whole property. We can't take wet or liquid paint, solvents, and chemicals;
            asbestos and hazardous materials; medical or biological waste; or fuel, oil, and propane
            tanks.
          </p>
          <div className="mt-10 overflow-hidden rounded-lg border border-border">
            <table className="w-full text-sm">
              <caption className="border-b border-border bg-muted px-5 py-3 text-left text-sm font-bold text-foreground">
                What we take and what we can't take
              </caption>
              <thead>
                <tr className="border-b border-border bg-muted text-left">
                  <th scope="col" className="px-5 py-2 font-bold">
                    Item
                  </th>
                  <th scope="col" className="px-5 py-2 font-bold">
                    We take it?
                  </th>
                </tr>
              </thead>
              <tbody>
                {taken.map((item) => (
                  <tr key={item} className="border-b border-border">
                    <th scope="row" className="px-5 py-2 text-left font-semibold">
                      {item}
                    </th>
                    <td className="px-5 py-2 text-muted-foreground">Yes</td>
                  </tr>
                ))}
                {notTaken.map((item) => (
                  <tr key={item} className="border-b border-border last:border-b-0">
                    <th scope="row" className="px-5 py-2 text-left font-semibold">
                      {item}
                    </th>
                    <td className="px-5 py-2 text-muted-foreground">No</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <SectionHeader
            eyebrow="How it goes"
            title="One Call, One Visit, One Clean Space"
            text="However big the pile, the process stays the same, and so does the way you'll feel when it's gone."
          />
          <div className="mt-10 space-y-6 leading-8 text-muted-foreground">
            <p>
              Send us photos or describe the job, and we'll give you a straightforward price before
              we arrive. Our crew handles all the lifting, loading, and hauling from anywhere on
              your property, including basements, backyards, attics, and storage units. When the
              trailer is loaded, we sweep the area and sort the load for donation and recycling
              wherever we can.
            </p>
            <p>
              Customers across Parker and the Denver metro area tell us the best part isn't watching
              the junk leave. It's what comes back: a garage you can park in, a room you can use, a
              yard you can enjoy. Pick your service below and let's get your space back. Wondering
              who we are? Read the answer to "<Link
                to="/about"
                hash="is-ez-haulaway-legit"
                className="font-semibold text-primary underline underline-offset-4"
              >Is EZ Haulaway legit?</Link>" on our About page.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeader
            eyebrow="Our services"
            title="Every Service We Offer"
            text="Each service has its own page with what's included, how it works, and answers to the questions we get most."
          />
          <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Link
                key={service.slug}
                to="/services/$slug"
                params={{ slug: service.slug }}
                className="group relative isolate flex min-h-64 flex-col justify-end overflow-hidden bg-secondary p-7"
              >
                <img
                  {...responsiveServiceImage(
                    service.image,
                    "(min-width: 1024px) 405px, (min-width: 640px) 50vw, 100vw",
                  )}
                  alt={service.imageAlt}
                  width={1200}
                  height={896}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                <div
                  className="job-photo-scrim pointer-events-none absolute inset-0 -z-10 transition-opacity duration-300 group-hover:opacity-90"
                  aria-hidden
                />
                <div className="job-photo-copy">
                  <h2 className="job-photo-caption text-xl font-bold text-white">{service.name}</h2>
                  <p className="job-photo-caption mt-2 leading-6 text-white">{service.summary}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-white">
                  See details <ArrowRight className="size-4" />
                </span>
              </Link>
            ))}
          </div>
          <p className="mt-8 max-w-2xl text-sm leading-6 text-muted-foreground">
            In Denver? See how we handle{" "}
            <CityServiceLink
              city={"denver"}
              service={"furniture-removal"}
              className="font-bold text-primary hover:underline"
            >
              furniture removal in Denver
            </CityServiceLink>
            , from single couches to whole-room cleanouts.
          </p>
        </div>
      </section>

      <section className="border-y border-border bg-muted py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <SectionHeader
            eyebrow="Good to know"
            title="What We Can't Take"
            text="A few things require a licensed disposal facility. If you're unsure about an item, call or text us and we'll tell you straight."
          />
          <ul className="grid gap-3 rounded-lg border border-border bg-card p-7 sm:grid-cols-2">
            {notTaken.map((item) => (
              <li key={item} className="text-sm font-semibold text-muted-foreground">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ProseSection {...pageExtras["what-we-take"]} />
      <CtaBand />
    </PageShell>
  );
}
