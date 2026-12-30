import { useEffect, useRef, useState } from "react";
import { CityServiceLink } from "@/components/city-service-link";
import { PhoneLink } from "@/components/phone-link";
import { HOME_HERO_SIZES, responsiveImage } from "@/lib/home-images";
import { DeferredFaq } from "@/components/deferred-faq";
import { isLiveCityService } from "@/content/live-pages";
import { ProseSection } from "@/components/prose-section";
import { pageExtras } from "@/content/page-extras";
import { homeFaqs } from "@/content/home-faqs";
import { Link } from "@tanstack/react-router";
import { SiteHeader, SiteFooter, MobileCtaBar, QuoteButton } from "@/components/site-chrome";
import { DeferredReviews } from "@/components/deferred-reviews";
import { DeferredAiEstimator } from "@/components/deferred-ai-estimator";
import { usePriceGuide } from "@/hooks/use-price-guide";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { locations, services as serviceData } from "@/content/navigation";
import { PRIORITY_CITIES, PRIORITY_CITY_SERVICES } from "@/content/local-seo";
import type { LucideIcon } from "lucide-react";
import {
  Armchair,
  Building2,
  Check,
  ChevronDown,
  Clock3,
  Construction,
  House,
  ImagePlus,
  MapPin,
  Menu,
  MessageSquareText,
  Phone,
  Refrigerator,
  ShieldCheck,
  Star,
  Trees,
  Users,
} from "lucide-react";
import wordmarkSrc from "@/assets/ez-haulaway-wordmark-sm.webp";
import heroJob1200 from "@/assets/hero-job-1200.webp";
import timelapsePosterSrc from "@/assets/timelapse-poster.webp";
import timelapseAsset from "@/assets/ez-haulaway-timelapse.mp4.asset.json";
import benJobsiteAsset from "@/assets/Ben_real_photo_at_jobsite_thumbs_up.avif.asset.json";
import benZoe720 from "@/assets/ben-zoe-trailer-portrait-720.webp";
import benZoe1080 from "@/assets/ben-zoe-trailer-portrait-1080.webp";
import furnitureAsset from "@/assets/real-furniture-couch-640.webp";
import applianceAsset from "@/assets/card-appliance.webp";
import hotTubAsset from "@/assets/card-hot-tub.webp";
import constructionAsset from "@/assets/card-construction.webp";
import garageSrc from "@/assets/real-household-wagon-640.webp";
import estateAsset from "@/assets/real-basement-panel-640.webp";
import furnitureHq from "@/assets/real-furniture-couch-1280.webp";
import applianceHq from "@/assets/card-appliance-hq-1280.webp";
import hotTubHq from "@/assets/card-hot-tub-hq-1280.webp";
import constructionHq from "@/assets/card-construction-hq-1280.webp";
import garageHq from "@/assets/real-household-wagon-1280.webp";
import estateHq from "@/assets/real-basement-panel-1000.webp";
import basementBefore640 from "@/assets/real-basement-before-640.webp";
import basementBefore960 from "@/assets/real-basement-before-960.webp";
import basementAfter640 from "@/assets/real-basement-after-640.webp";
import basementAfter960 from "@/assets/real-basement-after-960.webp";

const cardSrcSet: Record<string, string> = {
  [furnitureAsset]: `${furnitureAsset} 640w, ${furnitureHq} 1280w`,
  [applianceAsset]: `${applianceAsset} 640w, ${applianceHq} 1280w`,
  [hotTubAsset]: `${hotTubAsset} 640w, ${hotTubHq} 1280w`,
  [constructionAsset]: `${constructionAsset} 640w, ${constructionHq} 1280w`,
  [garageSrc]: `${garageSrc} 640w, ${garageHq} 1280w`,
  [estateAsset]: `${estateAsset} 640w, ${estateHq} 1000w`,
};
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { serviceAreaList } from "@/content/service-areas";
import { PHONE, PHONE_DISPLAY } from "@/content/site";
import { formatMoney } from "@/lib/price-guide";

const navItems = [
  ["Services", "#services"],
  ["How It Works", "#how-it-works"],
  ["About", "#about"],
  ["Reviews", "#reviews"],
  ["Service Areas", "#service-area"],
] as const;

const services: Array<{ slug: string; title: string; text: string; icon: LucideIcon; image: string; imageAlt: string; position: string }> = [
  { slug: "furniture-removal", title: "Furniture", text: "Couches, tables, chairs, shelving, and more.", icon: Armchair, image: furnitureAsset, imageAlt: "Furniture removal in Parker, CO: EZ Haulaway crew member wheeling a reclining sofa out on a dolly", position: "50% 40%" },
  { slug: "appliance-removal", title: "Appliances", text: "Large and small household appliances.", icon: Refrigerator, image: applianceAsset, imageAlt: "Appliance removal in Parker, CO: crew loading a refrigerator", position: "50% 35%" },
  { slug: "garage-cleanouts", title: "Household Junk", text: "Clutter, boxes, unwanted items, and general junk.", icon: House, image: garageSrc, imageAlt: "Residential junk removal in Parker, CO: EZ Haulaway crew member hauling a wagon of boxes to the dump trailer", position: "50% 45%" },
  { slug: "house-and-estate-cleanouts", title: "Property Cleanouts", text: "Garages, storage units, homes, and other spaces.", icon: Building2, image: estateAsset, imageAlt: "Property cleanout in Parker, CO: EZ Haulaway crew member clearing a basement of boxes, cookware and old furniture", position: "50% 40%" },
  { slug: "construction-debris-removal", title: "Yard & Construction Debris", text: "Branches, lumber, renovation debris, and more.", icon: Trees, image: constructionAsset, imageAlt: "Yard and construction debris removal in Parker, CO — renovation waste loaded into the dump trailer", position: "50% 45%" },
  { slug: "hot-tub-removal", title: "Hot Tubs & Light Demolition", text: "Hot tubs, decks, pergolas, and select structures.", icon: Construction, image: hotTubAsset, imageAlt: "Hot tub removal in Parker, CO — EZ Haulaway crew cutting out and hauling away a backyard spa", position: "50% 40%" },
];

const extraServices: Array<{ label: string; slug?: string }> = [
  { label: "Residential junk removal" },
  { label: "Shed removal and demolition", slug: "shed-removal" },
  { label: "Garage cleanouts", slug: "garage-cleanouts" },
  { label: "Storage unit cleanouts" },
  { label: "Mattress removal", slug: "mattress-and-bulky-item-removal" },
  { label: "Electronics removal", slug: "electronics-and-e-waste-removal" },
  { label: "Deck removal", slug: "deck-removal" },
  { label: "Fence removal", slug: "fence-removal" },
  { label: "Light demolition", slug: "light-demolition" },
  { label: "Sod and lawn removal", slug: "sod-and-lawn-removal" },
  { label: "Dirt, rock and mulch", slug: "dirt-rock-mulch-delivery" },
];

const trustSignals: Array<{ icon: LucideIcon; label: string }> = [
  { icon: Users, label: "Family Owned" },
  { icon: MapPin, label: "Locally Operated" },
  { icon: MessageSquareText, label: "Free Quotes" },
  { icon: Clock3, label: "Fast Scheduling" },
];

const reasons: Array<{ icon: LucideIcon; title: string; text: string }> = [
  { icon: Clock3, title: "Dependable Service", text: "Clear communication and reliable scheduling from a local crew." },
  { icon: MessageSquareText, title: "Straightforward Quotes", text: "A simple process that makes the job easy to understand." },
  { icon: ShieldCheck, title: "Respect for Your Property", text: "Careful removal and cleanup after the hauling is done." },
  { icon: Users, title: "Local & Family Owned", text: "Work with a real local business that cares about its reputation." },
];

function LazyPosterVideo({ poster, src }: { poster: string; src: string }) {
  // Browsers download a video's poster immediately, even far down the page. Wait until the video is near the
  // viewport so the poster does not compete with the hero photo for bandwidth on phones.
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      controls
      muted
      playsInline
      preload="none"
      poster={near ? poster : undefined}
      src={src}
      className="aspect-video w-full object-cover"
    >
      Your browser does not support video playback.
    </video>
  );
}

function Wordmark() {
  return (
    <a href="#top" className="group inline-flex items-center" aria-label="EZ Haulaway home">
      <img
        src={wordmarkSrc}
        alt="EZ Haulaway"
        className="h-9 w-auto transition-transform group-hover:-rotate-1 sm:h-10"
        width={480}
        height={116}
      />
    </a>
  );
}



function SectionHeader({ eyebrow, title, text, center = false }: { eyebrow: string; title: string; text?: string; center?: boolean }) {
  return (
    <div className={`max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-extrabold leading-tight text-foreground sm:text-4xl">{title}</h2>
      {text ? <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">{text}</p> : null}
    </div>
  );
}

export function HomePage() {
  const guide = usePriceGuide();
  const [showAllServices, setShowAllServices] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  useScrollReveal(page);

  return (
    <div id="top" ref={page} className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />

      <main>
        <section className="border-b border-border bg-card">
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-10 sm:gap-10 sm:py-14 lg:grid-cols-[0.95fr_1.05fr] lg:grid-rows-[auto_auto] lg:px-8 lg:py-20">
            <div className="min-w-0 lg:col-start-1 lg:row-start-1">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-foreground">
                <MapPin className="size-3.5 text-primary" /> PARKER, CO · DENVER METRO
              </div>
              <h1 className="mt-5 max-w-xl text-lg font-extrabold uppercase tracking-[0.08em] leading-tight text-foreground sm:mt-6 sm:text-xl lg:text-2xl">
                Junk Removal in <span className="text-primary">Parker, CO</span>
              </h1>
              <h2 className="mt-3 max-w-2xl text-5xl font-extrabold leading-[1.05] text-foreground sm:text-6xl lg:text-7xl">
                <span className="block">YOU POINT,</span>
                <span className="block text-primary">WE HAUL.</span>
              </h2>
            </div>
            <div className="relative min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <img
                {...responsiveImage(heroJob1200, HOME_HERO_SIZES)}
                loading="eager"
                decoding="async"
                width={1200}
                height={800}
                alt="Ben Herrera, owner of EZ Haulaway, smiling in front of the red FX4 truck and black dump trailer in Parker, CO"
                fetchPriority="high"
                className="aspect-[3/2] w-full rounded-lg border border-border object-cover lg:aspect-[4/3] lg:min-h-80"
              />
              <div className="mt-3 max-w-64 rounded-md bg-secondary p-4 text-secondary-foreground shadow-lg lg:absolute lg:mt-0 lg:-bottom-5 lg:left-[-1rem]">
                <p className="font-display text-lg font-bold">We do the hauling.</p>
                <p className="mt-1 text-sm text-secondary-foreground/75">You point. We load, haul, and clean up.</p>
              </div>
            </div>
            <div className="min-w-0 lg:col-start-1 lg:row-start-2">
              <p className="max-w-xl text-lg leading-8 text-muted-foreground">
                Family-owned junk removal in Parker. You point, we haul — EZ in, junk out. We carry out the furniture, appliances, and clutter, donate what is still usable, and recycle what we can.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="edge-light">
                  <Link to="/instant-estimate">Get My Free Instant Estimate</Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <PhoneLink location="home_hero"><Phone /> Call or Text {PHONE_DISPLAY}</PhoneLink>
                </Button>
              </div>
              <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-muted-foreground">
                <Check className="size-4 text-primary" /> Family-owned and locally operated
                <span aria-hidden="true" className="text-border">·</span>
                <span className="inline-flex items-center gap-1.5 font-bold text-foreground">
                  <ShieldCheck className="size-4 text-primary" /> Licensed &amp; Insured
                </span>
              </p>
              <div className="mt-6 max-w-xl rounded-lg border border-border bg-card p-5 shadow-sm">
                <ul className="grid gap-3 text-sm font-semibold leading-6 text-foreground sm:grid-cols-2">
                <li className="flex items-start gap-2"><Check className="mt-1 size-4 shrink-0 text-primary" /><span>Starting at {formatMoney(guide.minimum)}</span></li>
                <li className="flex items-start gap-2"><Check className="mt-1 size-4 shrink-0 text-primary" /><span>We tell you the next time the trailer is open</span></li>
                <li className="flex items-start gap-2"><Check className="mt-1 size-4 shrink-0 text-primary" /><span>
                  <Link to="/instant-estimate" className="text-primary underline-offset-4 hover:underline">
                    Free instant estimate
                  </Link>{" "}
                  or a free photo quote
                </span></li>
                <li className="flex items-start gap-2"><Check className="mt-1 size-4 shrink-0 text-primary" /><span>Usable items donated, recyclables recycled</span></li>
              </ul>
<p className="mt-4 border-t border-border pt-4 text-sm leading-6 text-muted-foreground">
                Home base is{" "}
                <Link to="/service-areas/$city" params={{ city: "parker" }} className="font-semibold text-primary hover:underline">
                  junk removal in Parker
                </Link>
                . We also haul in{" "}
                <Link to="/service-areas/$city" params={{ city: "castle-rock" }} className="font-semibold text-primary hover:underline">
                  Castle Rock
                </Link>{" "}
                and the rest of the Denver metro.
              </p>
              </div>
            </div>
          </div>
        </section>

        <div id="instant-estimate" className="border-b border-border bg-background">
          <DeferredAiEstimator />
        </div>

        <section id="fast-facts" aria-labelledby="fast-facts-heading" className="border-b border-border bg-muted py-8 sm:py-10">
          <div className="mx-auto max-w-4xl px-5 lg:px-8">
            <ul aria-label="Why customers choose EZ Haulaway" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {trustSignals.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center justify-center gap-2 rounded-md border border-border bg-card px-2 py-2.5 text-center text-sm font-bold">
                  <Icon className="size-4 shrink-0 text-primary" /> {label}
                </li>
              ))}
            </ul>
            <h2 id="fast-facts-heading" className="mt-6 text-2xl font-extrabold text-foreground">EZ Haulaway at a Glance</h2>
            <p className="mt-3 leading-7 text-muted-foreground">
              EZ Haulaway LLC is a family-owned junk removal company based in Parker, Colorado, serving the Denver
              metro area. Pricing starts at {formatMoney(guide.minimum)}, with labor, loading, hauling, and disposal
              included in the price we confirm before we load. For an exact price, send a free photo quote or get a{" "}
              <Link to="/instant-estimate" className="font-semibold text-primary hover:underline">free instant estimate</Link>.
              Our <strong className="text-foreground">junk removal services</strong> cover homes, businesses, and job sites. Call or text {PHONE}.
            </p>
            <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              {[
                ["Based in", "Parker, CO"],
                ["Pricing", `From ${formatMoney(guide.minimum)}`],
                ["Specialties", "Hot tubs, sheds, decks & fences, mattresses, appliances, cleanouts"],
                ["Quotes", "Free — text photos or use the AI estimate"],
                ["Contact", `${PHONE} (call or text)`],
                ["Service area", serviceAreaList()],
              ].map(([k, v]) => (
                <div key={k} className={`rounded-md border border-border bg-card p-3 ${k === "Service area" ? "sm:col-span-2" : ""}`}>
                  <dt className="font-bold text-foreground">{k}</dt>
                  <dd className="mt-1 text-muted-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="how-it-works" className="bg-secondary py-14 text-secondary-foreground sm:py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary-bright">EZ IN, EZ OUT</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl">Three Steps. Then It’s Gone. EZ</h2>
            <div className="mt-12 grid gap-8 lg:grid-cols-3">
              {[
                ["01", "Send Us Photos", "Use our ai estimate to get an idea of what it will cost "],
                ["02", "Get Your Quote", "We'll review the job and help schedule a convenient time."],
                ["03", "We Haul It Away", "We handle the lifting, loading, hauling, and cleanup."],
              ].map(([number, title, text]) => (
                <article key={number} className="border-t border-secondary-foreground/20 pt-6">
                  <span className="font-display text-5xl font-extrabold text-primary-bright">{number}</span>
                  <h3 className="mt-7 text-xl font-bold">{title}</h3>
                  <p className="mt-3 max-w-sm leading-7 text-secondary-foreground/70">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>




        <section id="services" className="relative overflow-hidden bg-background py-14 sm:py-20">
          <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeader eyebrow="What we haul" title="Junk Removal & Hauling Services" text="From one bulky item to a full cleanout, our local hauling services cover it — tell us what needs to go." />
              <QuoteButton className="w-fit" label="Ask About Your Job" />
            </div>
            <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {services.map(({ slug, title, text, icon: Icon, image, imageAlt, position }, index) => (
                <Link to="/services/$slug" params={{ slug }} key={title} data-reveal={(index % 3) * 120} className="group relative isolate flex min-h-64 flex-col justify-end overflow-hidden bg-secondary p-7 sm:min-h-72">
                  <img
                    src={image}
                    srcSet={cardSrcSet[image]}
                    sizes="(min-width: 1024px) 405px, (min-width: 640px) 50vw, 100vw"
                    alt={imageAlt}
                    width={640}
                    height={480}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: position }}
                    className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                  <div
                    className="job-photo-scrim pointer-events-none absolute inset-0 -z-10 transition-opacity duration-300 group-hover:opacity-90"
                    aria-hidden
                  />
                  <div className="job-photo-icon grid size-11 place-items-center rounded-md text-white ring-1 ring-white/40 backdrop-blur-sm"><Icon className="size-5" /></div>
                  <div className="job-photo-copy mt-6">
                    <h3 className="job-photo-caption text-xl font-bold text-white">{title}</h3>
                    <p className="job-photo-caption mt-2 leading-6 text-white">{text}</p>
                  </div>
                </Link>
              ))}
            </div>
            {showAllServices ? (
              <div className="mt-6 grid gap-3 rounded-lg border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-3">
                {extraServices.map(({ label, slug }) => (
                  <div key={label} className="flex items-center gap-3 text-sm font-semibold">
                    <Check className="size-4 shrink-0 text-primary" />
                    {slug ? (
                      <Link to="/services/$slug" params={{ slug }} className="hover:text-primary">
                        {label}
                      </Link>
                    ) : (
                      label
                    )}
                  </div>
                ))}
              </div>
            ) : null}
            <Button variant="outline" className="mt-6" onClick={() => setShowAllServices((value) => !value)} aria-expanded={showAllServices}>
              {showAllServices ? "Show Less" : "View All Services"}<ChevronDown className={showAllServices ? "rotate-180" : ""} />
            </Button>
          </div>
        </section>

        <section className="border-y border-border bg-card py-14 sm:py-20">
          <div className="mx-auto grid max-w-7xl items-start gap-10 px-5 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
            <div>
            <SectionHeader
              eyebrow="The EZ Haulaway difference"
              title="From Cluttered to Clear — Without Lifting a Finger"
              text="Most people put off junk removal because they expect it to be a hassle. Here's what it actually looks like when you hire a local Parker crew that does it right."
            />
            <div className="mt-8 space-y-5 leading-7 text-muted-foreground">
              <p>
                It starts with a photo or a quick call. You show us the garage that's been full for two years, the
                hot tub that stopped working three summers ago, or the furniture that didn't make the move. We give
                you a straightforward price based on how many cubic yards your items take, and that number
                doesn't change once we start loading.
              </p>
              <p>
                On job day, our crew arrives on time, walks the job with you, and confirms exactly what's going. Then
                we do everything: the lifting, the stairs, the tight doorways, the loading, and the haul away. We
                sweep the area before we leave, and we sort every load for donation and recycling before anything
                heads to a landfill.
              </p>
              <p>
                What you're left with is the part customers talk about most: a garage you can park in again, a spare
                room that becomes an office, a backyard where the kids can actually play. That's the real product we
                sell across{" "}
                <Link to="/service-areas/$city" params={{ city: "parker" }} className="font-semibold text-primary hover:underline">
                  Parker
                </Link>
                ,{" "}
                <Link to="/service-areas/$city" params={{ city: "castle-rock" }} className="font-semibold text-primary hover:underline">
                  Castle Rock
                </Link>
                , and the Denver metro area — not just junk removal, but getting your
                space and your peace of mind back.
              </p>
            </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <figure data-reveal={0}>
                <img
                  src={basementBefore960}
                  srcSet={`${basementBefore640} 640w, ${basementBefore960} 960w`}
                  sizes="(min-width: 1024px) 280px, 46vw"
                  alt="Basement corner filled with boxes, a dresser, cables, and a treadmill before junk removal"
                  width={960}
                  height={1280}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/4] w-full rounded-lg border border-border object-cover"
                />
                <figcaption className="mt-2 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">Before</figcaption>
              </figure>
              <figure data-reveal={300}>
                <img
                  src={basementAfter960}
                  srcSet={`${basementAfter640} 640w, ${basementAfter960} 960w`}
                  sizes="(min-width: 1024px) 280px, 46vw"
                  alt="The same basement corner emptied, with bare floors and walls, after the junk was hauled away"
                  width={960}
                  height={1280}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/4] w-full rounded-lg border border-border object-cover"
                />
                <figcaption className="mt-2 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">After</figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section id="in-action" className="bg-background py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeader center eyebrow="On the job" title="See EZ Haulaway in Action" text="See how quickly a cluttered space can become a clean one." />
          </div>
          <div className="relative mt-10 w-full overflow-hidden border-y border-border bg-secondary shadow-sm">
            <LazyPosterVideo poster={timelapsePosterSrc} src={timelapseAsset.url} />
          </div>
        </section>


        <section className="border-y border-border bg-muted py-14 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
            <div>
              <SectionHeader eyebrow="Why EZ Haulaway" title="Hauling Services Done Right" text="When you invite a crew onto your property, dependable service and clear communication matter." />
              <img
                src={benJobsiteAsset.url}
                alt="Ben Herrera, owner of EZ Haulaway, giving a thumbs up in front of the dump trailer at a jobsite"
                loading="lazy"
                decoding="async"
                width={1200}
                height={900}
                className="mt-8 aspect-[4/3] w-full rounded-lg border border-border object-cover"
              />
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
              {reasons.map(({ icon: Icon, title, text }) => (
                <article key={title} className="bg-card p-7">
                  <Icon className="size-6 text-primary" />
                  <h3 className="mt-6 text-lg font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="reviews" className="overflow-hidden bg-secondary py-14 text-secondary-foreground sm:py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary-bright">CUSTOMER REVIEWS</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl">What Our Customers Say</h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-secondary-foreground/75 sm:text-lg">Real 5-star reviews from EZ Haulaway customers on Google.</p>
          </div>
          <DeferredReviews />
        </section>

        <section id="about" className="bg-background py-14 sm:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-2 lg:px-8">
            <div className="mx-auto w-full max-w-md rounded-lg border border-border bg-muted p-3 lg:max-w-lg">
              <img
                src={benZoe720}
                srcSet={`${benZoe720} 720w, ${benZoe1080} 1080w`}
                sizes="(min-width: 1024px) 512px, (min-width: 448px) 448px, calc(100vw - 64px)"
                alt="Ben Herrera and his wife, Zoe, standing in front of their dump trailer and red pickup"
                loading="lazy"
                decoding="async"
                width={720}
                height={960}
                className="h-auto w-full rounded-md"
              />
            </div>
            <div>
              <SectionHeader eyebrow="Who we are" title="Meet Zoe and Me" />
              <p className="mt-6 text-lg leading-8 text-muted-foreground">EZ Haulaway is a family-owned business based in Parker, Colorado. Zoe and I believe getting rid of unwanted junk should be straightforward, respectful, and easy.</p>
              <p className="mt-5 leading-7 text-muted-foreground">I bring approximately six years of hands-on construction and demolition experience, including work on more than 300 decks.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <span className="rounded-full bg-muted px-4 py-2 text-sm font-bold">Parker based</span>
                <span className="rounded-full bg-muted px-4 py-2 text-sm font-bold">Family owned</span>
                <span className="rounded-full bg-muted px-4 py-2 text-sm font-bold">Hands-on experience</span>
              </div>
            </div>
          </div>
        </section>

        <section id="partners" className="border-y border-border bg-card py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeader
              eyebrow="Realtors, landlords & property managers"
              title="A Local Crew You Can Hand the Keys To"
              text="Deadlines matter in real estate and rentals. We give you a clear arrival window, clear the space in one visit, and leave it broom-clean."
            />
            <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
              {[
                [House, "Realtors and sellers", "Pre-listing cleanouts for garages, basements, and whole homes, finished before photos, staging, or closing day.", "house-and-estate-cleanouts", "House and estate cleanouts"],
                [Building2, "Landlords", "Eviction cleanouts and trash-outs. Ask for the next time that works. Left-behind furniture, appliances, and trash removed and the area swept so the unit is ready for the next tenant.", "rental-cleanout-and-make-ready", "Rental cleanouts and trash-outs"],
                [Users, "Property managers and HOAs", "The haul-off step of every make ready, plus repeat cleanouts across your properties. Before and after photos on every job, company invoicing, and a certificate of insurance on request.", "rental-cleanout-and-make-ready", "Make-ready and unit turnover haul-off"],
              ].map(([Icon, heading, text, slug, linkLabel]) => {
                const CardIcon = Icon as LucideIcon;
                return (
                  <article key={heading as string} className="bg-card p-7">
                    <CardIcon className="size-6 text-primary" />
                    <h3 className="mt-6 text-lg font-bold">{heading as string}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{text as string}</p>
                    <Link to="/services/$slug" params={{ slug: slug as string }} className="mt-4 inline-block text-sm font-bold text-primary underline-offset-4 hover:underline">
                      {linkLabel as string}
                    </Link>
                  </article>
                );
              })}
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <QuoteButton label="Request a Free Quote" />
              <a href="/about#insurance" className="text-sm font-bold text-primary underline-offset-4 hover:underline">
                View our certificate of insurance
              </a>
            </div>
          </div>
        </section>

        <section id="service-area" className="bg-muted py-14 sm:py-20">
          <div className="mx-auto grid max-w-7xl items-start gap-10 px-5 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
            <SectionHeader eyebrow="Service area" title="Junk Removal & Hauling Services Across the Denver Metro" text="EZ Haulaway provides professional junk removal and hauling services throughout Parker and communities across the Denver metro area." />
            <div className="rounded-lg border border-border bg-card p-7">
              <div className="flex items-center gap-3">
                <MapPin className="size-6 text-primary" />
                <p className="font-display font-bold text-foreground">Denver metro service area</p>
              </div>
              <ul className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                {locations.map((location) => (
                  <li key={location.slug} className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                    <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    <Link
                      to="/service-areas/$city"
                      params={{ city: location.slug }}
                      className="transition-colors hover:text-foreground"
                    >
                      {location.slug === "parker" ? "Parker junk removal" : `${location.city}, CO`}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link to="/service-areas" className="mt-6 inline-block text-sm font-bold text-primary">
                View all service areas
              </Link>
              <p className="mt-6 font-display font-bold text-foreground">Popular local pages</p>
              <ul className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                {PRIORITY_CITY_SERVICES.filter(([c, s]) => isLiveCityService(c, s)).map(([city, service]) => {
                  const loc = locations.find((l) => l.slug === city);
                  const svc = serviceData.find((x) => x.slug === service);
                  return loc && svc ? (
                    <li key={`${city}/${service}`}>
                      <CityServiceLink city={city} service={service} className="text-muted-foreground hover:text-foreground">
                        {svc.name} in {loc.city}, CO
                      </CityServiceLink>
                    </li>
                  ) : null;
                })}
              </ul>
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-bold text-primary">More cities</summary>
                <ul className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                  {PRIORITY_CITIES.map((slug) => {
                    const loc = locations.find((l) => l.slug === slug);
                    return loc ? (
                      <li key={slug}>
                        <Link to="/service-areas/$city" params={{ city: slug }} className="font-semibold text-muted-foreground hover:text-foreground">
                          Junk Removal in {loc.city}, CO
                        </Link>
                      </li>
                    ) : null;
                  })}
                </ul>
              </details>
            </div>
          </div>
        </section>

        <section className="bg-card py-14 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[0.7fr_1.3fr] lg:px-8">
            <SectionHeader eyebrow="Common questions" title="Good to Know Before We Go" text="Need an answer about your specific job? Call or text and we’ll talk it through." />
            <DeferredFaq faqs={homeFaqs} />
          </div>
        </section>

        <ProseSection
          {...pageExtras.home}
          plainHeadings
          photos={[
            {
              src: furnitureHq,
              srcSet: `${furnitureAsset} 640w, ${furnitureHq} 1280w`,
              sizes: "(min-width: 1024px) 240px, 46vw",
              alt: "EZ Haulaway crew member wheeling a reclining sofa out on a dolly",
              width: 1280,
              height: 960,
            },
            {
              src: garageHq,
              srcSet: `${garageSrc} 640w, ${garageHq} 1280w`,
              sizes: "(min-width: 1024px) 240px, 46vw",
              alt: "EZ Haulaway crew member hauling a wagon of boxes to the dump trailer",
              width: 1280,
              height: 960,
            },
          ]}
        />

        <section className="bg-primary py-16 text-primary-foreground sm:py-20">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 md:flex-row md:items-center lg:px-8">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary-foreground/75">Let’s clear it out</p>
              <h2 className="mt-3 max-w-2xl text-3xl font-extrabold sm:text-5xl">Ready to Get That Junk Out of the Way?</h2>
              <p className="mt-4 max-w-xl text-primary-foreground/80">Send a few details or give us a call. Getting started is easy.</p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Button asChild size="lg" className="bg-card text-foreground hover:bg-card/90">
                <Link to="/instant-estimate">Get My Free Instant Estimate</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-primary-foreground/50 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
                <a href={`sms:${PHONE.replaceAll("-", "")}`}><MessageSquareText /> Call or Text {PHONE}</a>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      <MobileCtaBar />
    </div>
  );
}