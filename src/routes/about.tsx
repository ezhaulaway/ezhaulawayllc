import { NextSteps } from "@/components/next-steps";
import { ProseSection } from "@/components/prose-section";
import { pageExtras } from "@/content/page-extras";
import { createFileRoute } from "@tanstack/react-router";
import { HeartHandshake, Leaf, ShieldCheck, Users } from "lucide-react";
import { HelpfulGuides } from "@/components/blog-links";
import { CtaBand, PageHero, PageShell, SectionHeader } from "@/components/site-chrome";
import {
  SITE_URL,
  reviews,
  GOOGLE_PROFILE_URL,
  PHONE_DISPLAY,
  businessLinkedData,
} from "@/content/site";
import { Star } from "lucide-react";
import benZoe720 from "@/assets/ben-zoe-trailer-portrait-720.webp";
import benZoe1080 from "@/assets/ben-zoe-trailer-portrait-1080.webp";
import crewTrailer640 from "@/assets/real-crew-on-trailer-640.webp";
import crewTrailer1000 from "@/assets/real-crew-on-trailer-1000.webp";
import basementBen640 from "@/assets/real-basement-ben-640.webp";
import basementBen1000 from "@/assets/real-basement-ben-1000.webp";
import crewPhoto from "@/assets/real-Tezza-5361.jpg.asset.json";
import ladderPhoto from "@/assets/real-IMG_5068.jpg.asset.json";
import truckPhoto from "@/assets/new-1537FC26.webp.asset.json";
import job3 from "@/assets/ben-job-3.webp.asset.json";
import job4 from "@/assets/ben-job-4.webp.asset.json";
import job9 from "@/assets/ben-job-9.webp.asset.json";
import { responsiveImage } from "@/lib/page-hero-images";
import parkerCrew1200 from "@/assets/real-parker-crew-trailer-1200.webp";

const aboutHero = responsiveImage(parkerCrew1200);

const title = "About EZ Haulaway — Meet Ben Herrera & Our Family Crew";
const description =
  "I'm Ben Herrera. My wife Zoe and I run EZ Haulaway, a family-owned junk removal crew in Parker. See how we work, why we donate first, and what customers say.";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { name: "twitter:title", content: title },
      { property: "og:description", content: description },
      { name: "twitter:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/about` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/about` }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(businessLinkedData()) }],
  }),
  component: AboutPage,
});

const values = [
  { icon: Users, title: "Locally owned", text: "You're dealing with me, not a call center or a franchise script." },
  { icon: ShieldCheck, title: "Straight pricing", text: "You hear the number before we lift anything, and it doesn't change afterward." },
  { icon: HeartHandshake, title: "Respectful crews", text: "We watch your walls, doors, and floors, and we sweep up before we go." },
  { icon: Leaf, title: "Donate and recycle", text: "Usable items get a second life wherever we can find one instead of a landfill." },
];

function AboutPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="About us"
        title="A Local Crew That Shows Up and Does the Work"
        text="I'm Ben Herrera. My wife Zoe and I run EZ Haulaway, a locally owned junk removal crew based in Parker, Colorado. When you call, you get us, and we treat your property like our own."
        image={aboutHero.src}
        imageSrcSet={aboutHero.srcSet}
        imageSizes={aboutHero.sizes}
        imageAlt="Ben Herrera and Zoe standing beside the loaded dump trailer and red pickup on a Parker sidewalk"
        imageWidth={1200}
        imageHeight={900}
      />

      <section className="py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-2 lg:px-8">
          <div className="flex justify-center rounded-lg border border-border bg-muted p-4">
            <img
              src={benZoe720}
              srcSet={`${benZoe720} 720w, ${benZoe1080} 1080w`}
              sizes="(min-width: 1024px) 448px, (min-width: 480px) 448px, calc(100vw - 72px)"
              alt="Ben Herrera and his wife, Zoe, standing in front of their dump trailer and red pickup"
              width={720}
              height={960}
              loading="lazy"
              decoding="async"
              className="h-auto w-full max-w-md rounded-md"
            />
          </div>
          <div>
            <SectionHeader
              eyebrow="Who you're hiring"
              title="Built on Hard Work and Word of Mouth"
              text="We started with a trailer, a strong back, and a simple promise: show up when you say you will, quote honestly, and leave the space better than you found it."
            />
            <p className="mt-6 max-w-xl leading-8 text-muted-foreground">
              Most of our work comes from neighbors telling neighbors. That only happens if every job is done right, so
              that's how we approach all of them, whether it's one mattress out of a spare room or an entire property
              cleared before a closing date.
            </p>
            <p className="mt-5 max-w-xl leading-8 text-muted-foreground">
              EZ Haulaway carries general liability insurance with a $1,000,000 per-occurrence limit. Realtors, property
              managers, and HOAs are welcome to ask for a certificate of insurance before a job.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-16 sm:pb-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeader eyebrow="On the job" title="Our Truck, Our Trailer, Our Crew" />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [crewPhoto.url, "EZ Haulaway crew member smiling in front of the red Ford truck and black dump trailer"],
              [ladderPhoto.url, "EZ Haulaway crew loading an old ladder into the dump trailer in a Parker neighborhood"],
              [truckPhoto.url, "Ben Herrera, owner of EZ Haulaway, loading a cabinet into the EZ Haulaway dump trailer with a dolly"],
              [job3.url, "Ben Herrera, owner of EZ Haulaway, stepping off the tailgate of the red Ford truck in Parker, CO"],
              [job4.url, "Ben Herrera, owner of EZ Haulaway, carrying a bin of junk toward the black EZ Haulaway dump trailer"],
              [job9.url, "Ben Herrera, owner of EZ Haulaway, loading boxes from a wagon into the EZ Haulaway dump trailer"],
              [crewTrailer1000, "Ben Herrera and his wife, Zoe, sitting on the edge of a loaded EZ Haulaway dump trailer parked beside the red pickup", `${crewTrailer640} 640w, ${crewTrailer1000} 1000w`],
              [basementBen1000, "Ben Herrera, owner of EZ Haulaway, carrying a box through a basement during a cleanout", `${basementBen640} 640w, ${basementBen1000} 1000w`],
            ].map(([src, alt, srcSet]) => (
              <img key={src} src={src} srcSet={srcSet} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" alt={alt} loading="lazy" width={1200} height={900} className="aspect-[4/3] w-full rounded-lg object-cover" />
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-muted py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeader center eyebrow="How we work" title="What You Can Count On" />
          <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title: heading, text }) => (
              <article key={heading} className="bg-card p-7">
                <Icon className="size-6 text-primary" />
                <h3 className="mt-6 text-lg font-bold">{heading}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="insurance" className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-5 lg:px-8">
          <SectionHeader
            center
            eyebrow="Insured"
            title="Insured and Accountable"
            text="Realtors, landlords, property managers, and HOAs often ask for proof of coverage before a job. Ours is public."
          />
          <ul className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              ["$1,000,000", "General liability, each occurrence"],
              ["$2,000,000", "General liability aggregate"],
              ["Carrier", "Palomar Excess and Surplus Insurance Company"],
            ].map(([figure, label]) => (
              <li key={label} className="rounded-lg border border-border bg-card p-6 text-center">
                <p className="font-display text-2xl font-extrabold text-foreground">{figure}</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{label}</p>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-center">
            <a
              href="/documents/EZ-Haulaway-Certificate-of-Insurance.pdf"
              target="_blank"
              rel="noreferrer"
              className="text-sm font-bold text-primary underline-offset-4 hover:underline"
            >
              Download our certificate of insurance (PDF)
            </a>
          </p>
          <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
            Need a certificate issued to your company? Call or text us.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeader
            center
            eyebrow="Reviews"
            title="EZ Haulaway LLC reviews in Parker, CO"
            text="These are Google reviews already shown on this site. Read the full set on our Google Business Profile."
          />
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {reviews.map((review) => (
              <figure key={review.name} className="rounded-lg border border-border bg-card p-7">
                <div className="flex gap-1" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="size-4 fill-primary text-primary" />
                  ))}
                </div>
                <blockquote className="mt-5 leading-7 text-muted-foreground">“{review.text}”</blockquote>
                <figcaption className="mt-6 text-sm font-bold">
                  {review.name}
                  <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Google Review
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-10 text-center">
            <a
              href={GOOGLE_PROFILE_URL}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-bold text-primary underline-offset-4 hover:underline"
            >
              Read our Google reviews
            </a>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <SectionHeader
            eyebrow="The experience"
            title="What Hiring EZ Haulaway Actually Feels Like"
            text="Junk removal is a service most people only need once in a while, so it should be simple every single time."
          />
          <div className="mt-10 space-y-6 leading-8 text-muted-foreground">
            <p>
              From the first call or text, you're talking to the people who will actually show up at your door.
              There's no call center, no runaround, and no franchise script. We ask a few questions, look at your
              photos, and give you an honest price for your junk removal job, whether it's a single mattress in
              Parker or a full estate cleanout in the Denver metro area.
            </p>
            <p>
              When the job is done, the feeling we hear about most is relief. The project you'd been dreading for
              months is finished in an afternoon. The space is swept, the clutter is gone, and usable items are on
              their way to donation instead of a landfill. You didn't lift anything, rent a truck, or make a single
              trip to the dump.
            </p>
            <p>
              That's the standard we hold every job to, because in a local business your reputation is everything.
              Most of our work comes from neighbors telling neighbors, and that only happens when every customer
              walks away feeling like the job was done right.
            </p>
          </div>
        </div>
      </section>

      <ProseSection {...pageExtras["about"]} />
      <NextSteps steps={[
        { kind: "page", to: "/how-it-works", label: "How It Works", text: "Our six-step hauling process, from photos to a swept floor." },
        { kind: "page", to: "/pricing", label: "Our Pricing", text: "Straight per-yard pricing with no surprise fees." },
        { kind: "page", to: "/service-areas", label: "Service Areas", text: "Parker, Castle Rock, Denver, and the surrounding metro." },
      ]} />
      <section className="border-t border-border py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <SectionHeader eyebrow="Trust" title="Is EZ Haulaway legit?" />
          <p className="mt-6 leading-8 text-muted-foreground">
            Yes. I'm Ben Herrera, and EZ Haulaway LLC is our family-owned junk removal and hauling company based in
            Parker, Colorado. We carry $1,000,000 per occurrence in general liability insurance, we're listed with the
            Parker Area Chamber of Commerce, BBB, Facebook and Google Maps, and we answer at {PHONE_DISPLAY} Monday
            through Saturday, 7 AM to 7 PM. We confirm your price from photos before anything is loaded. We're based in
            Parker and serve the Denver metro area in Colorado, and EZ Haulaway LLC is not affiliated with out-of-state
            companies using similar "EZ Haul" names.{" "}
            <a
              href={GOOGLE_PROFILE_URL}
              target="_blank"
              rel="noreferrer"
              className="whitespace-nowrap font-semibold text-primary underline underline-offset-4"
            >
              Read our Google reviews.
            </a>
          </p>
        </div>
      </section>

      <HelpfulGuides path="/about" />
      <CtaBand />
    </PageShell>
  );
}
