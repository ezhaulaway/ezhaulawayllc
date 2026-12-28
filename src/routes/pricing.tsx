import { NextSteps } from "@/components/next-steps";
import { ProseSection, rich } from "@/components/prose-section";
import { pageExtras } from "@/content/page-extras";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, Check, Receipt, ShieldCheck, Truck } from "lucide-react";
import { HelpfulGuides } from "@/components/blog-links";
import { CtaBand, FaqAccordion, InlineQuoteForm, PageHero, PageShell, SectionHeader } from "@/components/site-chrome";
import { TrailerPricing } from "@/components/trailer-pricing";
import { WhatFits } from "@/components/what-fits";
import { DeferredAiEstimator } from "@/components/deferred-ai-estimator";
import { PHONE_DISPLAY, SITE_URL, businessLinkedData } from "@/content/site";
import { TRAILER_CUBIC_YARDS, yardAmount, formatMoney, specialtyPickupPrice, ITEM_CATALOG } from "@/lib/price-guide";
import { faqPageJsonLd } from "@/lib/faq-schema";
import { priceText } from "@/lib/price-store";
import { usePriceGuide } from "@/hooks/use-price-guide";
import { responsiveImage } from "@/lib/page-hero-images";
import wagon1280 from "@/assets/real-household-wagon-1280.webp";

const pricingHero = responsiveImage(wagon1280);

const title = "Junk Removal Prices and Cost in Parker | EZ Haulaway";
const description =
  `Junk removal prices and cost in Parker, Denver and nearby. All-inclusive cubic yard pricing, free photo quotes, and no surprise fees. Call ${PHONE_DISPLAY}.`;

/** Visible accordion and FAQPage schema both read this list. */
export const pricingFaqs = [
  ["Why is my price a range until you see it?", "Two jobs that fill the same space can be very different work. A basement of concrete is not a garage of cardboard. The prices on this page are our real list. We confirm your exact number from photos or on site before we load anything."],
  ["How do I get a real number?", "Text or send photos through the quote form. For most jobs we can give a close estimate from photos, then confirm it on site before we start."],
  ["Do you charge for the quote?", "No. Quotes are always free."],
  ["What payment do you take?", "We take all forms of payment: card, Venmo, ACH and more. We can send an invoice so you can pay after the job is done."],
  ["Is the on-site price ever different from the estimate?", "Only if the job turns out to be bigger than the photos showed. If that happens, you hear the new number before we load anything."],
  ["How do junk removal companies charge?", "I charge by volume at [[rate]] per cubic yard, rounded to whole yards, with a [[min]] minimum. Single items like a couch or hot tub have flat prices. Mattresses are [[item:mattress-twin]] to [[item:mattress-king]] depending on size, and a box spring is [[item:box-spring]] as an add-on. Heavy materials (concrete, asphalt, plaster, dirt, rock, tile, shingles) are [[adj:heavy]] per cubic yard. Wood, flooring and siding are [[adj:wood-flooring-siding-4]] per cubic yard. The [[min]] minimum is the floor for every load, so 1 cubic yard of heavy material is [[min]] and 2 cubic yards is [[heavy:min]]."],
  ["How much does junk removal cost in Parker, CO?", "Junk removal in Parker starts at our [[min]] minimum. I price by volume at [[rate]] per cubic yard in whole yards, so 7 cubic yards is [[yd:7]] and 14 cubic yards is [[yd:14]]. Text photos and I confirm the price before we start."],
] as const;

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { name: "twitter:title", content: title },
      { property: "og:description", content: description },
      { name: "twitter:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/pricing` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/pricing` }],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(businessLinkedData()) },
      {
        type: "application/ld+json",
        children: JSON.stringify(faqPageJsonLd(pricingFaqs, `${SITE_URL}/pricing#faq`)),
      },
    ],
  }),
  component: PricingPage,
});

const principles = [
  { icon: Receipt, title: "Free quotes", text: "Send photos for a ballpark, or we confirm the price on site. Either way, quoting costs nothing." },
  { icon: BadgeCheck, title: "All inclusive", text: "Labor, loading, hauling, and disposal fees are in the number we give you." },
  { icon: ShieldCheck, title: "No surprise fees", text: "The price you approve before we start is the price at the end of the job." },
  { icon: Truck, title: "Priced by volume", text: "You pay for whole cubic yards, not for a fixed truckload you didn't fill." },
];

const factors = [
  "How much space the load takes up",
  "How heavy the material is — concrete and tile weigh more than furniture",
  "Access: stairs, long carries, tight gates, and basement hauls",
  "Whether demolition or disassembly is part of the job",
  "Items with special disposal requirements, like appliances or electronics",
];

const included = [
  "Our crew and all the labor",
  "Loading and carrying from anywhere on the property",
  "Hauling and transport",
  "Landfill and disposal fees",
  "Sweeping up the area afterward",
  "Donation and recycling sorting where possible",
];

function PricingPage() {
  const guide = usePriceGuide();
  const { specialty: SPECIALTY_ITEMS } = guide;
  const yardRows = Array.from({ length: TRAILER_CUBIC_YARDS }, (_, index) => index + 1);
  return (
    <PageShell>
      <PageHero
        eyebrow="Pricing"
        title="Junk Removal Pricing With No Surprise Fees"
        text="I price by whole cubic yards and the work involved in getting your items to the trailer. You approve the number before anything is loaded."
        image={pricingHero.src}
        imageSrcSet={pricingHero.srcSet}
        imageSizes={pricingHero.sizes}
        imageAlt="EZ Haulaway crew member pulling a wagon of boxes and household junk toward the black dump trailer"
        imageWidth={1280}
        imageHeight={960}
      />

      <section className="border-b border-border py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <p className="text-lg leading-8 text-muted-foreground">
            {priceText(
              "I price junk removal by volume at [[rate]] per cubic yard, rounded to whole cubic yards, with a [[min]] minimum. Every quote includes the labor, loading, haul-away and cleanup. Single items like a couch or hot tub have flat prices. Mattresses are [[item:mattress-twin]] to [[item:mattress-king]] depending on size, and a box spring is [[item:box-spring]] as an add-on. Text me a few photos and I'll give you a firm price before we start.",
            )}
          </p>
        </div>
      </section>

      <TrailerPricing />
      <WhatFits />
      <DeferredAiEstimator />

      <section className="border-b border-border py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeader
            eyebrow="Price list"
            title="Cubic Yard & Specialty Item Pricing"
            text={`Straight from our printed price guide. Prices include standard labor, loading, hauling, and disposal. Additional labor of ${priceText("[[labor]]")}/hour per crew member may apply for difficult access, disassembly, oversized or heavy items, or extended loading time.`}
            center
          />

          <div className="mt-12 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="overflow-hidden rounded-lg border border-border">
              <h3 className="bg-secondary px-5 py-3 text-sm font-extrabold uppercase tracking-[0.14em] text-card">
                Volume pricing
              </h3>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted text-left">
                    <th className="px-5 py-2 font-bold">Volume</th>
                    <th className="px-3 py-2 font-bold">Size reference</th>
                    <th className="px-5 py-2 text-right font-bold">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {yardRows.map((yards) => (
                    <tr key={yards} className="border-b border-border last:border-b-0">
                      <td className="px-5 py-2 font-semibold">{yards} cubic yard{yards === 1 ? "" : "s"}</td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {yards <= 2 ? "Minimum pickup" : yards === 7 ? "About half a 14-yard trailer" : yards === 14 ? "Full 14-yard trailer" : `${yards} yd³`}
                      </td>
                      <td className="px-5 py-2 text-right font-extrabold text-primary">{formatMoney(yardAmount(guide, yards) ?? guide.minimum)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="border-t border-border bg-muted px-5 py-3 text-xs leading-5 text-muted-foreground">
                {priceText("[[rate]]")} per cubic yard, rounded to whole yards. Minimum service charge {priceText("[[min]]")}. {priceText("Heavy materials (concrete, asphalt, plaster, dirt, rock, tile, shingles) are [[adj:heavy]] per cubic yard. Wood, flooring and siding are [[adj:wood-flooring-siding-4]] per cubic yard. The [[min]] minimum is the floor for every load, so 1 cubic yard of heavy material is [[min]] and 2 cubic yards is [[heavy:min]].")} Pricing may vary based on material, weight, and access. Call for an exact quote.
              </p>
            </div>

            <div className="overflow-hidden rounded-lg border border-border">
              <h3 className="bg-secondary px-5 py-3 text-sm font-extrabold uppercase tracking-[0.14em] text-card">
                Specialty & single item pricing
              </h3>
              <ul className="grid sm:grid-cols-2">
                {SPECIALTY_ITEMS.map((entry) => (
                  <li
                    key={entry.item}
                    className="flex items-baseline justify-between gap-3 border-b border-border px-5 py-2 text-sm"
                  >
                    <span className="font-semibold">{entry.item}</span>
                    <span className="shrink-0 font-extrabold text-primary">
                      {specialtyPickupPrice(
                        guide,
                        entry,
                        Object.values(ITEM_CATALOG).find((catalog) => catalog.feedItem === entry.item)?.unit,
                      )}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="bg-muted px-5 py-3 text-xs leading-5 text-muted-foreground">
                Specialty items are priced individually instead of by volume. A fridge, freezer, or AC picked up by itself
                is {priceText("[[item:fridge-full]]")}, Freon included. If one is part of a bigger job, the job is priced
                by volume and Freon is {priceText("[[adj:freon]]")} per unit. A job that is only one item under the{" "}
                {priceText("[[min]]")} minimum is charged {priceText("[[min]]")}. Add-on prices, such as a box spring,
                stay at the add-on amount. Don't see your item? Send us a photo and we'll price it.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeader eyebrow="How we price" title="Four Things That Never Change" center />
          <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {principles.map(({ icon: Icon, title: heading, text }) => (
              <article key={heading} className="bg-card p-7">
                <Icon className="size-6 text-primary" />
                <h3 className="mt-6 text-lg font-bold">{heading}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-muted py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-2 lg:px-8">
          <div>
            <SectionHeader eyebrow="What affects the price" title="What Goes Into Your Quote" />
            <ul className="mt-8 grid gap-3">
              {factors.map((item) => (
                <li key={item} className="flex items-start gap-3 rounded-md border border-border bg-card p-4 text-sm font-semibold">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SectionHeader eyebrow="What's included" title="Everything in One Price" />
            <ul className="mt-8 grid gap-3">
              {included.map((item) => (
                <li key={item} className="flex items-start gap-3 rounded-md border border-border bg-card p-4 text-sm font-semibold">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-start gap-12 px-5 lg:grid-cols-[1fr_0.9fr] lg:px-8">
          <div>
            <SectionHeader
              eyebrow="Common questions"
              title="Pricing Questions"
              text="Want a number for your job? Send photos and we'll get you close before we ever show up."
            />
            <div className="mt-8">
              <FaqAccordion faqs={pricingFaqs} />
            </div>
          </div>
          <InlineQuoteForm />
        </div>
      </section>

      <section className="border-t border-border py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <SectionHeader
            eyebrow="Junk removal pricing explained"
            title="How Junk Removal Pricing Works"
          />
          <div className="mt-10 space-y-6 leading-8 text-muted-foreground">
            {[
              `Most **junk removal costs** in the Denver metro area are based on **volume**, how much space your items take up. I price at **[[rate]] per cubic yard**, rounded to whole yards, with a **[[min]] minimum**. About 7 cubic yards is half of our 14-yard dump trailer, and 14 cubic yards is a full trailer at **[[yd:14]]**. You only pay for the space you use.`,
              `**Weight matters too.** Concrete, dirt, tile, roofing, and other **heavy materials** cost more to dump at the transfer station than furniture or cardboard. Heavy materials (concrete, asphalt, plaster, dirt, rock, tile, shingles) are **[[adj:heavy]] per cubic yard**. Wood, flooring and siding are **[[adj:wood-flooring-siding-4]] per cubic yard**. The **[[min]] minimum** is the floor for every load, so 1 cubic yard of heavy material is **[[min]]** and 2 cubic yards is **[[heavy:min]]**. We tell you this before we load, not after.`,
              `**Single items vs. full cleanouts.** If you only have one couch, mattress, or appliance, **single-item pricing** is usually the cheapest option. For garages, basements, and **estate cleanouts**, volume pricing gives you the best value per item.`,
              `**What's always included:** the crew, **all labor and loading**, hauling, **disposal fees**, and sweeping up. Extra labor at [[labor]]/hour per crew member only applies to unusual jobs like difficult access or disassembly, and you hear about it up front.`,
              `**Why transparent pricing matters.** Some **junk removal companies** quote low on the phone, then add fuel, stair, or dump surcharges on site. We do the opposite: **no hidden fees**, **free quotes**, and a price you approve before anything goes in the trailer.`,
              `**What drives your junk removal cost?** Four things: **how much space** the load fills, **what the material is**, **how hard it is to reach**, and **whether anything needs taking apart**. A couch in the garage costs less than the same couch in a third-floor walkup. The **junk removal cost** you see in our quote already covers all four.`,
              `**How to compare junk removal companies.** Ask every hauler the same questions: Is disposal included? Is any travel fee stated before you book? Do you charge extra for stairs? Is the quote **in writing before loading**? With us, disposal is included, there is [[travel]], we do not add a stair charge, and the quote is in writing before loading. Many national **junk removal companies** charge by the truck and add fees at the end; we price by whole cubic yards and stick to it.`,
              `**Ways to lower your junk removal cost.** **Group items into one visit** instead of booking several small pickups. **Bring things to the garage** if it's easy and safe. **Separate heavy materials** like dirt or concrete so we can price them right. And **send photos first** — our free instant estimate shows a price range in about a minute.`,
              `**Truck load vs. cubic yards.** Many junk haulers quote by the truck load, so a "full truck" price can be confusing when your pile only fills part of the truck. I price by whole cubic yards instead. One or two cubic yards stay at the [[min]] minimum, 7 cubic yards is [[yd:7]], and a full 14-yard trailer is [[yd:14]].`,
              `**Removal cost by job type.** The removal cost for a single recliner is very different from the removal cost for a whole basement. Our junk removal services cover both, and the removal cost always includes labor, hauling and disposal. Other removal services may quote the haul and then add the dump fee later — we never do.`,
              `**Avoiding extra fees.** Before you hire anyone, ask about extra fees for stairs, distance, fuel, or weekend pickups. Many junk removal companies add extra fees once the truck shows up. With us, the only way the price changes is if the load is bigger than the photos showed, and you approve that before we load.`,
              `**How to save money on junk removal.** The easiest way to save money is to book everything at once — one full truck costs less than three small trips. Our removal services also include donation sorting, which keeps usable items out of the dump and keeps your junk removal price down.`,

            ].map((p) => (
              <p key={p.slice(0, 40)}>{rich(priceText(p))}</p>
            ))}
            <p>
              {rich(
                "**Why customers choose a professional junk removal company.** A dumpster rental still leaves you doing the lifting, and a borrowed truck still means a dump run. With ",
              )}
              <Link to="/" className="font-semibold text-primary underline underline-offset-4">
                EZ Haulaway's Parker junk removal service
              </Link>
              {rich(
                ", a **family-owned, licensed and insured** crew does **all the heavy lifting**, **donates and recycles** what it can, and leaves the space swept clean. That's the real value behind the price.",
              )}
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-card py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <SectionHeader
            eyebrow="What the price buys"
            title="More Than a Haul"
            text="When you compare junk removal prices in the Denver metro area, make sure you're comparing the whole job — not just the haul away."
          />
          <div className="mt-10 space-y-6 leading-8 text-muted-foreground">
            <p>
              {priceText(
                "Every EZ Haulaway price includes the full service: a courteous crew, all the lifting and carrying from wherever your items sit, careful protection of your walls and floors, loading, hauling, disposal fees, and a sweep-up before we leave. There is [[travel]]. We do not add a stair fee on site, and the number does not grow once the trailer is loaded.",
              )}
            </p>
            <p>
              What you're really buying is your weekend back. No truck rental, no dump run, no sore back, no begging
              friends for help. You point at what needs to go, approve one straightforward price, and watch the
              space open up. Most customers tell us the same thing afterward: they wish they'd called sooner.
            </p>
          </div>
        </div>
      </section>

      <ProseSection {...pageExtras["pricing"]} />
      <NextSteps steps={[
        { kind: "service", slug: "dumpster-rental-alternative", label: "Junk Removal vs. Dumpster", text: "Compare a dumpster rental with a crew that does the loading." },
        { kind: "page", to: "/how-it-works", label: "How It Works", text: "What happens from your first text to the final sweep." },
        { kind: "page", to: "/what-we-take", label: "What We Take", text: "Check your items before you book." },
      ]} />
      <HelpfulGuides path="/pricing" />
      <CtaBand title="Get a Free Quote on Your Job" text="Photos, a phone call, or a quick text — whatever's easiest for you." />
    </PageShell>
  );
}
