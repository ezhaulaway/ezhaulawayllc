import { priceText } from "@/lib/price-store";
import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/home-page";
import { homeFaqs } from "@/content/home-faqs";
import { BUSINESS_ID, SERVICE_AREA_CITIES, SITE_URL, businessLinkedData } from "@/content/site";
import { faqPageJsonLd } from "@/lib/faq-schema";
import { HOME_HERO_SIZES, heroPreload } from "@/lib/home-images";
import heroJob1200 from "@/assets/hero-job-1200.webp";

const titleTemplate = "Affordable Junk Removal in Parker, CO | EZ Haulaway, From [[min]]";
const descriptionTemplate =
  "Family-owned junk removal in Parker, CO from [[min]]. Same-day and next-day appointments when the schedule allows. Free photo quotes. EZ in, junk out.";

export const Route = createFileRoute("/")({
  head: () => {
    const title = priceText(titleTemplate);
    const description = priceText(descriptionTemplate);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { name: "twitter:title", content: title },
        { property: "og:description", content: description },
        { name: "twitter:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: `${SITE_URL}/` },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        { rel: "canonical", href: `${SITE_URL}/` },
        // The hero photo sits with the headline on phones and beside it on desktop.
        { ...heroPreload(heroJob1200, HOME_HERO_SIZES) },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(faqPageJsonLd(homeFaqs, `${SITE_URL}/#faq`)),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify(businessLinkedData()),
        },
        {
          type: "application/ld+json",
          children: priceText(
            JSON.stringify({
              "@context": "https://schema.org",
              "@type": "JunkRemovalService",
              "@id": `${SITE_URL}/#junk-removal`,
              name: "Junk Removal & Hauling Services",
              description:
                "Local, family-owned junk removal, hauling services, and light demolition serving Parker and the Denver metro area. Pricing starts at [[min]], with cleanup included.",
              url: SITE_URL,
              provider: { "@id": BUSINESS_ID },
              areaServed: [
                ...SERVICE_AREA_CITIES.map((city) => ({ "@type": "City", name: `${city}, CO` })),
                { "@type": "AdministrativeArea", name: "Douglas County, CO" },
                { "@type": "AdministrativeArea", name: "Arapahoe County, CO" },
              ],
              makesOffer: {
                "@type": "AggregateOffer",
                priceCurrency: "USD",
                lowPrice: "[[min]]",
                itemOffered: { "@type": "Service", name: "Junk Removal & Hauling Services" },
              },
            }),
          ).replace(
            /"(low|high)Price":"\$([\d,]+)"/g,
            (_m, k, n) => `"${k}Price":"${n.replace(/,/g, "")}"`,
          ),
        },
      ],
    };
  },
  component: HomePage,
});
