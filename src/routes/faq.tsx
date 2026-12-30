import { priced } from "@/lib/price-store";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HelpfulGuides } from "@/components/blog-links";
import { CtaBand, PageHero, PageShell, SectionHeader } from "@/components/site-chrome";
import { serviceAreaList } from "@/content/service-areas";
import { PhoneLink } from "@/components/phone-link";
import { CityServiceLink } from "@/components/city-service-link";
import { GOOGLE_PROFILE_URL, PHONE, PHONE_DISPLAY, SITE_URL } from "@/content/site";
import { responsiveImage } from "@/lib/page-hero-images";
import crewOnTrailer1000 from "@/assets/real-crew-on-trailer-1000.webp";

const faqHero = responsiveImage(crewOnTrailer1000);

const title = "Junk Removal FAQ: Prices & Answers | EZ Haulaway";
const description =
  "Straight answers about junk removal pricing, trailer size, scheduling, what we can't take, and how quotes work. EZ Haulaway, Parker CO.";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { name: "twitter:title", content: title },
      { property: "og:description", content: description },
      { name: "twitter:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/faq` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/faq` }],
    scripts: [
      {
        type: "application/ld+json",
        // Same questions and answer text as the visible page (groups resolves price tokens).
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${SITE_URL}/faq#faq`,
          mainEntity: groups.flatMap((g) => g.items).map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.paragraphs.join(" ") },
          })),
        }),
      },
    ],
  }),
  component: FaqPage,
});

type Answer = {
  question: string;
  paragraphs: string[];
};

const raw_groups: { heading: string; eyebrow: string; items: Answer[] }[] = [
  {
    eyebrow: "Pricing",
    heading: "What Junk Removal Costs With EZ Haulaway",
    items: [
      {
        question: "How much does junk removal cost in Parker and the Denver metro area?",
        paragraphs: [
          "We price by volume, in whole cubic yards, and we confirm the number in person before anything is loaded. A minimum load starts at [[min]]. About 4 cubic yards runs [[yd:4]], about 7 cubic yards is [[yd:7]], about 11 cubic yards is [[yd:11]], and 14 cubic yards is [[yd:14]]. Extra labor beyond normal loading is [[labor]] per hour.",
          "There is [[travel]]. We do not add a fuel surcharge or a dump-fee add-on after the fact. The price we say out loud is the price you pay.",
        ],
      },
      {
        question: "How big is your trailer, and how does it compare to renting a dumpster?",
        paragraphs: [
          "Our dump trailer is 16 feet long, 8 feet wide, and 3 feet deep — about 14 cubic yards, roughly the same capacity as a small roll-off dumpster. The difference is that a dumpster sits in your driveway for a week, needs a permit in some neighborhoods, and you do all of the lifting yourself. We show up, load everything by hand, and the junk leaves when the job is done.",
        ],
      },
      {
        question: "What do individual items cost to haul away?",
        paragraphs: [
          "Couches, sofas, and sectionals are priced by volume at [[rate]] per cubic yard, rounded to whole yards, with a [[min]] minimum. Each sleeper couch adds [[adj:sleeper-couch-add-on-each-5]] on top of the volume price. We apply the [[min]] minimum first, then add the sleeper charge. A recliner or loveseat is [[item:recliner]], and a recliner or loveseat on its own is the [[min]] minimum. Common single items: mattresses are [[item:mattress-twin]] to [[item:mattress-king]] depending on size (twin or twin XL [[item:mattress-twin]], full [[item:mattress-full]], queen [[item:mattress-queen]], king or California king [[item:mattress-king]]). A box spring is [[item:box-spring]] as an add-on. A full-size fridge, freezer, or AC picked up by itself is [[item:fridge-full]] with Freon included, a washer or dryer is [[item:washer-dryer]], a treadmill is [[item:treadmill]], and a piano is [[item:piano]]. A standard hot tub (4–6 people) is [[item:hot-tub-standard]], a small one is [[item:hot-tub-small]], and a large spa or swim spa is [[item:hot-tub-large]]. For a side-by-side refrigerator or any item not on that list, call or text for a quote. Sheds generally run [[yd:7]] to [[yd:14]] depending on size and construction. Single-item pickups still fall under the [[min]] minimum load.",
        ],
      },
    ],
  },
  {
    eyebrow: "Getting a quote",
    heading: "How Quotes and Scheduling Work",
    items: [
      {
        question: "Can I just text photos to get a quote?",
        paragraphs: [
          `Yes, and it is the fastest way. Text photos of the pile, room, or item to ${PHONE} and we will send back a price range. You can also use the instant estimate at /instant-estimate — upload up to four photos, describe the job, and it returns a preliminary price from our current guide.`,
        ],
      },
      {
        question: "How soon can you schedule junk removal?",
        paragraphs: [
          "Call or text and we will tell you the next time that works. Availability changes day to day, so we give you a real opening rather than a promise we cannot keep.",
        ],
      },
      {
        question: "Do I have to be home when you arrive?",
        paragraphs: [
          "Not always. If the items are outside, in an unlocked garage, or a property manager has given us access, we can handle the job and send photos plus payment details when we finish. For inside work, we do prefer someone on site to point out exactly what stays and what goes.",
        ],
      },
    ],
  },
  {
    eyebrow: "The job itself",
    heading: "What Happens on Removal Day",
    items: [
      {
        question: "Do I need to carry everything to the curb or driveway first?",
        paragraphs: [
          "No. This is full-service hauling. We carry items out of basements, attics, upstairs bedrooms, backyards, sheds, storage units, and crawl spaces. We bring floor protection and furniture blankets, disassemble what has to come apart, and sweep the area before we leave.",
        ],
      },
      {
        question: "Do you take apart hot tubs, sheds, and old decks?",
        paragraphs: [
          "Yes — that is some of our favorite work. We cut down and haul hot tubs and spas, tear down wood and metal sheds, and remove worn-out decks and fence lines. We have taken out more than 300 decks across the south metro. Fence and deck post concrete is priced with the load; in some cases footings are cut at grade instead of dug out. Live in Castle Rock? See hot tub removal in Castle Rock.",
        ],
      },
      {
        question: "What items can you not take?",
        paragraphs: [
          "We cannot take hazardous materials. That means wet or liquid paint, chemicals, solvents, motor oil, fuel, propane tanks, asbestos, and medical waste. Fully dried-out paint cans are fine. If you are unsure about something, send a photo and we will tell you straight.",
        ],
      },
      {
        question: "Where does my junk actually go after you drive away?",
        paragraphs: [
          "We sort every load. Usable furniture, appliances, and household goods go to local donation centers, metal and appliances go to recycling, and only what is left heads to a licensed transfer station. Keeping usable items out of the landfill costs you nothing extra.",
        ],
      },
    ],
  },
  {
    eyebrow: "About us",
    heading: "Who You Are Actually Hiring",
    items: [
      {
        question: "Who is EZ Haulaway?",
        paragraphs: [
          `EZ Haulaway LLC is a real local business in Parker, CO. Zoe and I run this family-owned junk removal and light demolition company. You are not getting a franchise call center. You talk to the people who show up. Call or text ${PHONE}.`,
        ],
      },
      {
        question: "Is EZ Haulaway legit?",
        paragraphs: [
          `Yes. I'm Ben Herrera, and EZ Haulaway LLC is our family-owned junk removal and hauling company based in Parker, Colorado. We carry $1,000,000 per occurrence in general liability insurance, we're listed with the Parker Area Chamber of Commerce, BBB, Facebook and Google Maps, and we answer at ${PHONE_DISPLAY} Monday through Saturday, 7 AM to 7 PM. We confirm your price from photos before anything is loaded. We're based in Parker and serve the Denver metro area in Colorado, and EZ Haulaway LLC is not affiliated with out-of-state companies using similar "EZ Haul" names. Read our Google reviews.`,
        ],
      },
      {
        question: "Which towns do you serve?",
        paragraphs: [
          `${serviceAreaList()}. If your town is nearby but not on that list, ask — there is [[travel]] when the job is beyond that distance from Parker.`,
        ],
      },
      {
        question: "Do you do commercial and property management work?",
        paragraphs: [
          "Yes. We handle office and retail cleanouts, construction debris, tenant turnovers, and eviction cleanouts, and we are happy to set up repeat pickups. We can often work around your hours so your business or tenants are not disrupted.",
        ],
      },
    ],
  },
];
const groups = priced(raw_groups);

function FaqPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Frequently asked questions"
        title="Junk Removal Questions, Answered Straight"
        text="Real prices, real limits, and how the day actually goes. If your question isn't here, call or text us and ask."
        image={faqHero.src}
        imageSrcSet={faqHero.srcSet}
        imageSizes={faqHero.sizes}
        imageAlt="Ben Herrera and Zoe sitting on the edge of a loaded dump trailer hitched to the red pickup"
        imageWidth={1000}
        imageHeight={750}
      />

      {groups.map((group) => (
        <section key={group.heading} className="border-b border-border py-14 sm:py-16">
          <div className="mx-auto max-w-3xl px-5 lg:px-8">
            <SectionHeader eyebrow={group.eyebrow} title={group.heading} />
            <div className="mt-10 space-y-10">
              {group.items.map((item) => (
                <article key={item.question}>
                  <h3 className="font-display text-xl font-extrabold leading-snug sm:text-2xl">{item.question}</h3>
                  {item.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="mt-4 leading-8 text-muted-foreground">
                      {item.question === "Is EZ Haulaway legit?" ? (
                        <>
                          {paragraph.replace(/ Read our Google reviews\.$/, " ")}
                          <a
                            href={GOOGLE_PROFILE_URL}
                            target="_blank"
                            rel="noreferrer"
                            className="whitespace-nowrap font-semibold text-primary underline underline-offset-4"
                          >
                            Read our Google reviews.
                          </a>
                        </>
                      ) : item.question === "Do you take apart hot tubs, sheds, and old decks?" ? (
                        <>
                          {paragraph.replace(
                            / Live in Castle Rock\? See hot tub removal in Castle Rock\.$/,
                            " ",
                          )}
                          Live in Castle Rock? See{" "}
                          <CityServiceLink
                            city="castle-rock"
                            service="hot-tub-removal"
                            className="font-semibold text-primary underline underline-offset-4"
                          >
                            hot tub removal in Castle Rock
                          </CityServiceLink>
                          .
                        </>
                      ) : (
                        paragraph
                      )}
                    </p>
                  ))}
                </article>
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-3xl px-5 text-center lg:px-8">
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Still have a question?</h2>
          <p className="mt-4 leading-8 text-muted-foreground">
            Call or text and you'll talk to me directly. You can also see our{" "}
            <Link to="/how-it-works" className="font-semibold text-primary underline underline-offset-4">
              step-by-step junk removal process
            </Link>{" "}
            to see how pickup day works from arrival to clean sweep, or browse full pricing and find your town.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <PhoneLink location="faq">
                <Phone /> Call or Text {PHONE_DISPLAY}
              </PhoneLink>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/pricing">See Pricing</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/service-areas">Service Areas</Link>
            </Button>
          </div>
        </div>
      </section>

      <HelpfulGuides path="/faq" />
      <CtaBand />
    </PageShell>
  );
}
