import { createFileRoute, Link } from "@tanstack/react-router";
import { responsiveImage } from "@/lib/estimate-images";
import {
  ArrowRight,
  Camera,
  Check,
  Clock3,
  EyeOff,
  MapPin,
  MessageSquareText,
  Sparkles,
  Star,
  Truck,
  X,
} from "lucide-react";
import { AiEstimator } from "@/components/ai-estimator";
import { FaqAccordion, PageShell } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";
import { priceText } from "@/lib/price-store";
import { serviceAreaList, SERVICE_AREA_CITIES } from "@/content/service-areas";
import { BUSINESS_ID, PHONE, PHONE_TEL, SITE_URL, businessLinkedData } from "@/content/site";
import { uniqueFaqs } from "@/lib/faq-schema";
import benHeadshot from "@/assets/ben-headshot.webp";
import wagonAsset from "@/assets/new-B8EC4C72.webp.asset.json";
import dollyAsset from "@/assets/new-43291499.webp.asset.json";
import crewLoadingAsset from "@/assets/new-A5F021D5.webp.asset.json";

const title = "Online Junk Removal Quote | EZ Haulaway";
const description =
  "Get an online junk removal quote from photos or a short description. Free instant estimate for Parker, Castle Rock and the Denver metro.";

const faqs: Array<[string, string]> = [
  [
    "How can I get an instant junk removal quote online?",
    "Upload up to four clear photos or describe what you need removed. Our junk removal cost estimator reviews the amount, item types, access details, and current EZ Haulaway pricing to show a preliminary price range on your screen.",
  ],
  [
    "Can I get a junk removal estimate by photo?",
    "Yes. Photos from two or more angles help us estimate cubic yards and identify larger items. If you do not have a photo, a detailed description works too.",
  ],
  [
    "Is the instant estimate really free?",
    "Yes. The online estimate is free and does not obligate you to book. The form asks for your name, city, and phone first, then photos or a description. The preliminary range shows on your screen after you submit, and the crew receives the request so they can confirm the job with you.",
  ],
  [
    "Is the price on screen the final price?",
    "It is a preliminary estimate, not a binding final price. When you see a range, the high number leaves a cushion and the final price usually lands in the middle. We confirm the number with you before loading begins, so you can approve it before any work starts.",
  ],
  [
    "How do you set the low and high on the estimate?",
    "When you see two numbers, the low one is the smaller load that fits your photos and description, and it does not go under the [[min]] minimum. The high one leaves a cushion in the range. That room covers a bigger piece, a longer carry, or a little more stuff than the photos show. The range is a ballpark, and the final price usually lands in the middle. One number means the guide has a single price for what you sent. Either way it is a preliminary estimate, not a binding price, and we confirm it on site before we load anything. A recliner or loveseat on its own is [[min]]. Couches, sofas, and sectionals are priced by volume at [[rate]] per cubic yard, rounded to whole yards, with a [[min]] minimum. Each sleeper couch adds [[adj:sleeper-couch-add-on-each-5]] on top of the volume price. We apply the [[min]] minimum first, then add the sleeper charge. A 2 cubic yard sleeper is the [[min]] minimum plus [[adj:sleeper-couch-add-on-each-5]], and a 3 cubic yard sleeper is [[yd:3]] plus [[adj:sleeper-couch-add-on-each-5]].",
  ],
  [
    "What areas can use the online junk removal estimator?",
    `The estimator is available for jobs in ${serviceAreaList()}.`,
  ],
];

const steps = [
  {
    icon: Camera,
    number: "01",
    title: "Tell Us Who and What",
    text: "Add your name, city, and phone. Then snap up to four photos or describe the furniture, appliances, boxes, debris, or other items you want gone.",
  },
  {
    icon: Sparkles,
    number: "02",
    title: "See Your Estimate",
    text: "After you submit, a preliminary price range shows on your screen. The low and high come from your photos, your note, and our current price guide. The low number does not go under the [[min]] minimum.",
  },
  {
    icon: Truck,
    number: "03",
    title: "We Confirm the Job",
    text: "The request goes to me and the crew. We follow up with the actual quote, and you approve the price before anything is loaded.",
  },
] as const;

const comparisons = [
  ["Wait for an on-site estimate", "See a preliminary range on your screen"],
  ["Explain everything on a phone call", "Send photos or type a description"],
  ["Hear a different number when the truck arrives", "Approve the final price before we load"],
  ["Guess what fees are included", "Pricing follows EZ Haulaway's live crew guide"],
] as const;

export const Route = createFileRoute("/instant-estimate")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { name: "twitter:title", content: title },
      { property: "og:description", content: description },
      { name: "twitter:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/instant-estimate` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/instant-estimate` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            businessLinkedData(),
            {
              "@type": "Service",
              name: "Instant Online Junk Removal Estimate",
              serviceType: "Junk removal estimate by photo",
              provider: { "@id": BUSINESS_ID },
              areaServed: SERVICE_AREA_CITIES.map((city) => `${city}, CO`),
              url: `${SITE_URL}/instant-estimate`,
              description,
            },
            {
              "@type": "FAQPage",
              "@id": `${SITE_URL}/instant-estimate#faq`,
              mainEntity: uniqueFaqs(faqs).map(([question, answer]) => ({
                "@type": "Question",
                name: priceText(question),
                acceptedAnswer: { "@type": "Answer", text: priceText(answer) },
              })),
            },
          ],
        }),
      },
    ],
  }),
  component: InstantEstimatePage,
});

function InstantEstimatePage() {
  return (
    <PageShell>
      <section className="border-b border-border bg-secondary text-secondary-foreground">
        <div className="mx-auto grid max-w-7xl items-start gap-8 px-5 py-10 lg:grid-cols-[0.8fr_1.2fr] lg:px-8 lg:py-14">
          <div className="contents lg:block lg:sticky lg:top-28">
            <div className="order-1 min-w-0 lg:order-none">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">
              Parker, Castle Rock &amp; Denver Metro
            </p>
            <p
              aria-hidden="true"
              className="mt-3 font-display text-5xl font-black uppercase italic leading-none tracking-tight text-primary ez-outline-light sm:text-7xl lg:text-8xl"
            >
              Too EZ.
            </p>
            <h1 className="mt-4 max-w-xl text-3xl font-extrabold leading-[1.05] sm:text-4xl lg:text-5xl">
              Instant Junk Removal Quote
            </h1>
            <p className="mt-4 text-xl font-bold text-primary">NO PHONE CALL REQUIRED</p>
            <ol className="mt-5 flex flex-wrap items-center gap-2 text-sm font-bold uppercase tracking-wide">
              <li className="rounded-full bg-primary px-3 py-1 text-primary-foreground">1. Your details</li>
              <ArrowRight aria-hidden="true" className="size-4 text-primary" />
              <li className="rounded-full bg-primary px-3 py-1 text-primary-foreground">2. Photos or a note</li>
              <ArrowRight aria-hidden="true" className="size-4 text-primary" />
              <li className="rounded-full bg-primary px-3 py-1 text-primary-foreground">3. See the range</li>
            </ol>
            </div>
            <div className="order-3 min-w-0 lg:order-none">
            <p className="mt-3 text-base font-semibold">Locking in your quote is almost too EZ.</p>
            <p className="mt-5 max-w-xl text-base leading-7 text-secondary-foreground/75 sm:text-lg">
              {priceText(
                "Add your name, city, and phone, then snap a photo or describe what you have. Our free junk removal cost estimator shows a preliminary price range on this page, usually within a minute. The range is a ballpark from our price guide. It starts at our [[min]] minimum, and the final price usually lands in the middle.",
              )}
            </p>
            <ul className="mt-7 grid gap-3 text-sm font-semibold sm:grid-cols-2 lg:grid-cols-1">
              <li className="flex items-center gap-2"><Clock3 className="size-4 text-primary" /> Estimate shown right on your screen</li>
              <li className="flex items-center gap-2"><EyeOff className="size-4 text-primary" /> Photos stay private and are never shared</li>
              <li className="flex items-center gap-2"><MapPin className="size-4 text-primary" /> Local, family-owned crew in Parker</li>
            </ul>
            <div className="mt-7 flex items-center gap-4 border-t border-secondary-foreground/15 pt-6">
              <img
                src={benHeadshot}
                alt="Ben Herrera, owner of EZ Haulaway"
                width={240}
                height={240}
                className="size-14 rounded-full border-2 border-primary object-cover"
              />
              <div>
                <p className="flex items-center gap-1 font-bold"><Star className="size-4 fill-primary text-primary" /> Real local service</p>
                <p className="mt-1 text-sm text-secondary-foreground/65">Your request goes directly to me and the EZ Haulaway crew.</p>
              </div>
            </div>
            </div>
          </div>
          <div className="order-2 min-w-0 lg:order-none">
          <div className="rounded-lg bg-background p-3 text-foreground shadow-lg sm:p-5">
            <AiEstimator campaign showIntro={false} />
          </div>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              <img
                {...responsiveImage(crewLoadingAsset.url, "(min-width: 1280px) 230px, (min-width: 1024px) 19vw, (min-width: 640px) calc((100vw - 72px) / 3), calc(100vw - 40px)")}
                alt="Ben Herrera, owner of EZ Haulaway, loading a cabinet on a dolly into the black dump trailer"
                width={540}
                height={360}
                className="col-span-2 aspect-[3/2] w-full rounded-lg border border-secondary-foreground/15 object-cover sm:col-span-1 sm:aspect-[4/3]"
                loading="lazy"
              />
              <img {...responsiveImage(wagonAsset.url, "(min-width: 1280px) 230px, (min-width: 1024px) 19vw, (min-width: 640px) calc((100vw - 72px) / 3), calc((100vw - 52px) / 2)")} alt="EZ Haulaway hauling a wagon of junk toward the red truck and trailer" width={540} height={360} className="aspect-[4/3] w-full rounded-lg border border-secondary-foreground/15 object-cover" loading="lazy" />
              <img {...responsiveImage(dollyAsset.url, "(min-width: 1280px) 230px, (min-width: 1024px) 19vw, (min-width: 640px) calc((100vw - 72px) / 3), calc((100vw - 52px) / 2)")} alt="Ben Herrera, owner of EZ Haulaway, wheeling a cabinet down a Parker driveway on a dolly" width={360} height={540} className="aspect-[4/3] w-full rounded-lg border border-secondary-foreground/15 object-cover" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">Three easy steps</p>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">From Photo to Price Without the Runaround</h2>
          </div>
          <div className="mt-10 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
            {steps.map(({ icon: Icon, number, title: stepTitle, text }) => (
              <article key={number} className="bg-background p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <Icon className="size-7 text-primary" />
                  <span className="font-display text-sm font-extrabold text-muted-foreground">{number}</span>
                </div>
                <h3 className="mt-6 text-xl font-bold">{stepTitle}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{priceText(text)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">A faster way to price the job</p>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">Skip the Waiting. Keep the Control.</h2>
            <p className="mt-4 leading-7 text-muted-foreground">
              Use the estimator when you want a preliminary number without scheduling a sales visit. You enter your
              name, city, and phone first. After you describe the job, the range appears on the screen and the request
              goes to the crew so they can confirm it with you. You do not have to book.
            </p>
          </div>
          <div className="overflow-hidden rounded-lg border border-border">
            <div className="grid grid-cols-2 bg-muted text-sm font-bold">
              <div className="p-4 text-muted-foreground">Traditional estimate</div>
              <div className="border-l border-border p-4 text-primary">EZ instant estimate</div>
            </div>
            {comparisons.map(([traditional, ez]) => (
              <div key={traditional} className="grid grid-cols-2 border-t border-border text-sm">
                <div className="flex gap-2 p-4 text-muted-foreground"><X className="mt-0.5 size-4 shrink-0" /> {traditional}</div>
                <div className="flex gap-2 border-l border-border p-4 font-semibold"><Check className="mt-0.5 size-4 shrink-0 text-primary" /> {ez}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-muted py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-5 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">Fast, useful, and honest</p>
          <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">How the Junk Removal Cost Estimator Works</h2>
          <div className="mt-8 grid gap-6 leading-7 text-muted-foreground sm:grid-cols-2">
            <p>
              The estimator compares the items visible in your photos and the details you type with EZ Haulaway&apos;s
              current cubic-yard and specialty-item pricing. Those prices come from the same guide our crew uses,
              helping the website and crew stay in sync when pricing changes.
            </p>
            <p>
              Clear photos improve a junk removal estimate by photo, but they are not required. Mention stairs, long
              carries, heavy material, disassembly, and the approximate number of items so the preliminary range can
              account for the work involved.
            </p>
            <p>
              {priceText(
                "The price on screen is a ballpark, not a binding final total. When the screen shows two numbers, the high one leaves a cushion, and the final price usually lands in the middle. The low number does not go under the [[min]] minimum. The crew confirms the number with you before loading anything.",
              )}
            </p>
            <p>
              This free junk removal estimate is available across Parker, Castle Rock, and the Denver metro. For a full
              explanation of cubic-yard pricing and included service, visit our <Link to="/pricing" className="font-semibold text-primary underline underline-offset-4">junk removal pricing page</Link>.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><a href="#instant-estimate"><Sparkles /> Start My Free Estimate</a></Button>
            <Button asChild variant="outline" size="lg"><a href={`sms:${PHONE_TEL}`}><MessageSquareText /> Text {PHONE}</a></Button>
          </div>
          <p className="mt-6 text-sm text-muted-foreground">
            Prefer to talk to someone first, or have a unique commercial project?{" "}
            <Link to="/contact" className="font-semibold text-primary underline underline-offset-4">
              Contact Zoe and me directly
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="border-b border-border py-14 sm:py-20">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">The numbers on the screen</p>
          <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">How we set your range</h2>
          <div className="mt-6 space-y-5 leading-7 text-muted-foreground">
            <p>
              {priceText(
                "The range is a ballpark. The low number is the smaller load that fits the photos and what you typed. It does not go under our [[min]] minimum. The high number leaves a cushion in the range. That room covers a bigger piece, a longer carry, or a little more stuff the photo does not show. The final price usually lands in the middle.",
              )}
            </p>
            <p>
              If the screen shows one number, that is the price our guide gives for what you sent. It is still a preliminary estimate, not a binding final price. Either way, we confirm the number with you on site before we load anything. You can say no.
            </p>
            <p>
              {priceText(
                "A recliner or loveseat on its own is [[min]]. Couches, sofas, and sectionals are priced by volume at [[rate]] per cubic yard, rounded to whole yards, with a [[min]] minimum. Each sleeper couch adds [[adj:sleeper-couch-add-on-each-5]] on top of the volume price. We apply the [[min]] minimum first, then add the sleeper charge. A 2 cubic yard sleeper is the [[min]] minimum plus [[adj:sleeper-couch-add-on-each-5]], and a 3 cubic yard sleeper is [[yd:3]] plus [[adj:sleeper-couch-add-on-each-5]]. If the couch is going out with a roomful of other junk, we price the cubic yards of the whole load. A sleeper in that load still adds the sleeper add-on, and a fridge, freezer, or AC in that load adds Freon per unit.",
              )}
            </p>
            <p>
              Labor, loading, hauling, and disposal are included in the price we confirm. The full chart is on our{" "}
              <Link to="/pricing" className="font-semibold text-primary underline underline-offset-4">junk removal pricing page</Link>
              , and couches are on the{" "}
              <Link to="/services/$slug" params={{ slug: "furniture-removal" }} className="font-semibold text-primary underline underline-offset-4">furniture removal</Link>
              {" "}page. EZ in, junk out.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 lg:grid-cols-[0.75fr_1.25fr] lg:px-8">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">Questions before you upload?</p>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">Instant Estimate FAQs</h2>
            <p className="mt-4 leading-7 text-muted-foreground">
              Get the important details before using the tool, or go straight back to the estimator whenever you are
              ready. Have questions about trailer sizes, payment, or what we can't take? Check out our full{" "}
              <Link to="/faq" className="font-semibold text-primary underline underline-offset-4">junk removal FAQ</Link>.
            </p>
            <Button asChild variant="outline" className="mt-6"><a href="#instant-estimate">Use the Estimator <ArrowRight /></a></Button>
          </div>
          <FaqAccordion faqs={faqs} />
        </div>
      </section>

      <section className="bg-primary py-14 text-primary-foreground sm:py-16">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-7 px-5 md:flex-row md:items-center lg:px-8">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary-foreground/75">Ready when you are</p>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">See What Your Junk Removal May Cost</h2>
            <p className="mt-3 max-w-xl text-primary-foreground/80">Free to use. No phone call. No obligation.</p>
          </div>
          <Button asChild size="lg" className="bg-card text-foreground hover:bg-card/90"><a href="#instant-estimate"><Sparkles /> Get My Instant Estimate</a></Button>
        </div>
      </section>
    </PageShell>
  );
}