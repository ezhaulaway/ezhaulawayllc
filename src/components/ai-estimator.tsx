import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { trackEvent } from "@/lib/analytics";
import { Camera, Loader2, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AiEstimatorIntro } from "@/components/ai-estimator-intro";
import { generateAiEstimate, submitEstimateLead, type AiEstimate } from "@/lib/ai-estimate.functions";
import {
  ACCESS_OPTIONS,
  FREON_OPTIONS,
  MATERIAL_OPTIONS,
  MATTRESS_OPTIONS,
  PLACEMENT_OPTIONS,
  composeEstimateDescription,
  type EstimateJobDetails,
} from "@/lib/estimate-job";
import { isReachablePhone, PHONE_REQUIRED_MESSAGE } from "@/lib/phone";

const LEGACY_YARDS: Record<string, number> = {
  minimum: 1,
  eighth: 2,
  quarter: 4,
  three_eighths: 6,
  half: 7,
  five_eighths: 9,
  three_quarters: 11,
  seven_eighths: 13,
  full: 14,
  multiple_loads: 15,
};

function yardsFromLoadSize(loadSize: string): number {
  if (LEGACY_YARDS[loadSize] != null) return LEGACY_YARDS[loadSize]!;
  const yards = Number(loadSize);
  return Number.isInteger(yards) && yards >= 1 ? yards : 1;
}

function loadLabel(loadSize: string): string {
  const yards = yardsFromLoadSize(loadSize);
  if (yards > 14) return `${yards} cubic yards, more than one trailer`;
  return yards === 1 ? "1 cubic yard" : `${yards} cubic yards`;
}

function loadFill(loadSize: string): number {
  return Math.min(1, yardsFromLoadSize(loadSize) / 14);
}

/** Mini side-view dump trailer with junk filling from the rear. */
function TrailerGauge({ fill, label }: { fill: number; label: string }) {
  // Bed interior: x 14–170, y 30–62. Junk fills right-to-left (rear first).
  const bedX = 14;
  const bedW = 156;
  const junkW = Math.max(6, Math.round(bedW * Math.min(1, fill)));
  const junkX = bedX + bedW - junkW;
  const heap = fill >= 0.99;
  return (
    <svg viewBox="0 0 220 92" role="img" aria-label={label} className="w-full max-w-72">
      {/* junk fill */}
      <rect x={junkX} y={heap ? 22 : 34} width={junkW} height={heap ? 40 : 28} rx={4} className="fill-primary/80" />
      {heap && <circle cx={junkX + 10} cy={24} r={7} className="fill-primary/80" />}
      {fill > 0.3 && <circle cx={bedX + bedW - 8} cy={heap ? 18 : 30} r={6} className="fill-primary" />}
      {/* trailer bed walls */}
      <path d="M10 30 h164 v34 h-164 z M10 30 l-6 -10 M174 30 l6 -10" fill="none" strokeWidth={4} className="stroke-foreground" strokeLinejoin="round" />
      {/* floor line + hitch */}
      <path d="M4 68 h180 M184 68 h22 l8 -6" fill="none" strokeWidth={4} className="stroke-foreground" strokeLinecap="round" />
      {/* wheels */}
      <circle cx={60} cy={76} r={10} className="fill-foreground" />
      <circle cx={60} cy={76} r={4} className="fill-background" />
      <circle cx={96} cy={76} r={10} className="fill-foreground" />
      <circle cx={96} cy={76} r={4} className="fill-background" />
      {/* load tick marks */}
      {[0.25, 0.5, 0.75].map((t) => (
        <line key={t} x1={bedX + bedW * t} y1={64} x2={bedX + bedW * t} y2={58} strokeWidth={2} className="stroke-muted-foreground/60" />
      ))}
    </svg>
  );
}

async function resize(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Photo could not be prepared.");
  context.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8);
}

type AiEstimatorProps = {
  campaign?: boolean;
  showIntro?: boolean;
};

function trackingInfo() {
  const q = new URLSearchParams(window.location.search);
  const cut = (v: string | null, n: number) => (v ? v.slice(0, n) : undefined);
  let referrer: string | undefined;
  try {
    const r = document.referrer ? new URL(document.referrer) : null;
    if (r && r.host !== window.location.host) referrer = r.host.slice(0, 500);
  } catch {
    /* ignore */
  }
  return {
    page: window.location.pathname.slice(0, 200),
    referrer,
    utm_source: cut(q.get("utm_source"), 100),
    utm_medium: cut(q.get("utm_medium"), 100),
    utm_campaign: cut(q.get("utm_campaign"), 150),
    device: window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop",
  };
}

export function AiEstimator({ campaign = false, showIntro = true }: AiEstimatorProps) {
  const run = useServerFn(generateAiEstimate);
  const lockIn = useServerFn(submitEstimateLead);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [preferredDay, setPreferredDay] = useState("");
  const [description, setDescription] = useState("");
  const [job, setJob] = useState<EstimateJobDetails>({});
  const [images, setImages] = useState<string[]>([]);
  const resultRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [estimate, setEstimate] = useState<AiEstimate | null>(null);
  const [leadSending, setLeadSending] = useState(false);
  const [leadError, setLeadError] = useState<string | null>(null);
  const [leadSent, setLeadSent] = useState(false);
  const [eventId, setEventId] = useState<string | null>(null);
  const [website, setWebsite] = useState("");

  async function addFiles(files: FileList | null) {
    if (!files) return;
    const picked = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, 4 - images.length);
    const urls = await Promise.all(picked.map(resize));
    setImages((prev) => [...prev, ...urls].slice(0, 4));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 1) return setError("Please add your name.");
    if (address.trim().length < 2) return setError("Please add your city.");
    if (!isReachablePhone(phone)) return setError(PHONE_REQUIRED_MESSAGE);
    if (description.trim().length < 5 && images.length === 0) {
      setError("Add photos or a short note about what needs to go.");
      return;
    }
    setLoading(true);
    setError(null);
    setEstimate(null);
    setLeadSent(false);
    setLeadError(null);
    try {
      const res = await run({
        data: { description, images, city: address, job, track: trackingInfo() },
      });
      if (res.ok) {
        setEstimate(res.estimate);
        trackEvent("estimate_generated", { photos: images.length });
        setEventId(res.eventId);
        void sendLead(res.estimate, res.eventId);
      }
      else setError(res.error);
    } catch {
      setError("Something went wrong. Please try again or send a quote request.");
    } finally {
      setLoading(false);
    }
  }

  async function sendLead(est: AiEstimate, evId: string | null) {
    setLeadSending(true);
    try {
      await lockIn({
        data: {
          name, phone, address,
          description: (() => {
            const composed = composeEstimateDescription(description, job, images.length);
            if (!preferredDay.trim()) return composed;
            return `${composed.slice(0, Math.max(0, 1970 - preferredDay.trim().length))}\n\nPreferred day: ${preferredDay.trim()}`;
          })(),
          job,
          photoCount: images.length,
          eventId: evId,
          website,
          estimate: {
            load_size: est.load_size,
            price_low: est.price_low,
            price_high: est.price_high,
            summary: est.summary,
            items_identified: est.items_identified,
          },
        },
      });
      setLeadSent(true);
      trackEvent("generate_lead", { method: "instant_estimate" });
    } catch {
      setLeadError("We couldn't send your info. Please call or text us to lock this in.");
    } finally {
      setLeadSending(false);
    }
  }

  useEffect(() => {
    if (!estimate) return;
    if (!window.matchMedia("(max-width: 767px)").matches) return;
    resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [estimate]);

  const inputCls =
    "mt-1 w-full rounded-md border border-input bg-background p-3 text-base focus:outline-none focus:ring-2 focus:ring-ring md:text-sm";

  function toggleJob<K extends keyof EstimateJobDetails>(key: K, value: NonNullable<EstimateJobDetails[K]>) {
    setJob((current) => {
      if (current[key] === value) {
        const next = { ...current };
        delete next[key];
        return next;
      }
      return { ...current, [key]: value };
    });
  }

  return (
    <section id="instant-estimate" className={campaign ? "py-4 sm:py-6" : "py-16 sm:py-24"}>
      <div className={campaign ? "mx-auto max-w-6xl" : "mx-auto max-w-5xl px-5 lg:px-8"}>
        {showIntro && <AiEstimatorIntro />}

        <div className={`${showIntro ? "mt-10" : ""} grid gap-5 pb-[calc(5.75rem+env(safe-area-inset-bottom))] md:pb-0 lg:grid-cols-2`}>
          <form onSubmit={submit} className={`rounded-lg border border-border bg-card shadow-sm ${campaign ? "p-5 sm:p-6" : "p-6"}`}>
            {/* Spam trap: hidden from people and screen readers; only bots fill it in. */}
            <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
              <label htmlFor="ai-hp">Leave this field empty</label>
              <input id="ai-hp" name="hp_field" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>


            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-sm font-bold" htmlFor="ai-name">Name *</label>
                <input id="ai-name" required maxLength={100} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-bold" htmlFor="ai-city">City *</label>
                <input id="ai-city" required maxLength={200} autoComplete="address-level2" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="e.g. Parker" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-bold" htmlFor="ai-phone">Phone *</label>
                <input id="ai-phone" type="tel" inputMode="tel" required maxLength={30} autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
              </div>
              {campaign && (
                <div className="sm:col-span-2">
                  <label className="block text-sm font-bold" htmlFor="ai-preferred-day">Preferred service day (optional)</label>
                  <input id="ai-preferred-day" maxLength={80} value={preferredDay} onChange={(e) => setPreferredDay(e.target.value)} placeholder="e.g. Friday afternoon" className={inputCls} />
                </div>
              )}
            </div>

            <fieldset className="mt-4 space-y-3">
              <legend className="text-sm font-bold">Job details (optional)</legend>
              <QuickPick
                label="Stairs or access"
                options={ACCESS_OPTIONS}
                value={job.access}
                onChange={(value) => toggleJob("access", value)}
              />
              <QuickPick
                label="Curbside or inside"
                options={PLACEMENT_OPTIONS}
                value={job.placement}
                onChange={(value) => toggleJob("placement", value)}
              />
              <QuickPick
                label="Material type"
                options={MATERIAL_OPTIONS}
                value={job.material}
                onChange={(value) => toggleJob("material", value)}
              />
              <QuickPick
                label="Mattress size"
                options={MATTRESS_OPTIONS}
                value={job.mattress}
                onChange={(value) => toggleJob("mattress", value)}
              />
              <QuickPick
                label="Fridge, freezer, or AC"
                options={FREON_OPTIONS}
                value={job.freonAppliance}
                onChange={(value) => toggleJob("freonAppliance", value)}
              />
            </fieldset>

            <label className="mt-4 block text-sm font-bold" htmlFor="ai-desc">What needs to go?</label>
            <textarea
              id="ai-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
              rows={5}
              placeholder="e.g. Old couch, 2 mattresses, about 15 boxes in the garage. Ground floor, driveway access."
              className="mt-2 w-full rounded-md border border-input bg-background p-3 text-base focus:outline-none focus:ring-2 focus:ring-ring md:text-sm"
            />
            <p className="mt-1 text-xs text-muted-foreground">Photos or a short note is enough.</p>

            <div className="mt-4">
              <p className="text-sm font-bold">Photos (optional, up to 4)</p>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {images.map((src, i) => (
                  <div key={i} className="relative aspect-square overflow-hidden rounded-md border border-border">
                    <img src={src} alt={`Upload ${i + 1}`} className="h-full w-full object-cover" />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Remove photo"
                      onClick={() => setImages((p) => p.filter((_, j) => j !== i))}
                      className="absolute right-1 top-1 size-7 rounded-full bg-background/90 text-foreground"
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
                {images.length < 4 && (
                  <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary">
                    <Camera className="h-5 w-5" />
                    <span className="mt-1 text-xs font-semibold">Add</span>
                    <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
                  </label>
                )}
              </div>
            </div>

            {error && <p className="mt-4 text-sm font-semibold text-destructive">{error}</p>}

            <Button type="submit" size="lg" className="mt-6 w-full" disabled={loading}>
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Pricing your junk right now…</> : <><Sparkles className="h-4 w-4" /> Get My Free Instant Estimate</>}
            </Button>
            <p className="mt-2 text-center text-xs font-semibold text-muted-foreground">
              Free · Instant · No spam, ever
            </p>
          </form>

          <div
            ref={resultRef}
            id="estimate-result"
            className={`scroll-mt-28 rounded-lg border border-border bg-muted ${campaign ? "min-h-72 p-5 sm:p-6" : "p-6"}`}
          >
            {!estimate && !loading && (
              <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
                <Sparkles className="h-8 w-8 text-primary" />
                <p className="mt-3 text-sm">Your estimate will appear here.</p>
              </div>
            )}
            {loading && (
              <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="mt-3 text-sm">This can take up to a minute.</p>
              </div>
            )}
            {estimate && (
              <div>
                {/* Price + trailer gauge */}
                <div className="rounded-lg border border-primary/40 bg-background p-4 text-center">
                  <TrailerGauge fill={loadFill(estimate.load_size)} label={`Trailer graphic showing ${loadLabel(estimate.load_size).toLowerCase()}`} />
                  <p className="mt-2 text-xs font-bold uppercase tracking-wide text-primary">{loadLabel(estimate.load_size)}</p>
                  <p className="mt-1 font-display text-4xl font-extrabold">
                    {Math.round(estimate.price_low) === Math.round(estimate.price_high)
                      ? `$${Math.round(estimate.price_low)}`
                      : `$${Math.round(estimate.price_low)}–$${Math.round(estimate.price_high)}`}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">Preliminary estimate · {estimate.confidence} confidence</p>
                </div>

                {/* Job scope at a glance */}
                <div className="mt-3 grid gap-2 text-sm">
                  <div className="rounded-md bg-background p-3">
                    <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Your job</p>
                    <p className="mt-1 leading-6">{estimate.summary}</p>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="rounded-md bg-background p-3">
                      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Service</p>
                      <p className="mt-1 font-semibold">{estimate.recommended_service}</p>
                    </div>
                    <div className="rounded-md bg-background p-3">
                      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">What it takes</p>
                      <p className="mt-1 font-semibold">{estimate.crew_and_time}</p>
                    </div>
                  </div>
                  {estimate.items_identified.length > 0 && (
                    <div className="rounded-md bg-background p-3">
                      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">What we spotted</p>
                      <ul className="mt-1.5 flex flex-wrap gap-1.5">
                        {estimate.items_identified.map((it, i) => (
                          <li key={i} className="rounded-full border border-border px-2.5 py-0.5 text-xs">{it}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {estimate.special_items.length > 0 && (
                    <div className="rounded-md bg-background p-3">
                      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Priced individually</p>
                      <ul className="mt-1 space-y-0.5">
                        {estimate.special_items.map((s, i) => (
                          <li key={i}><span className="font-semibold">{s.item}:</span> {s.note}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {estimate.prep_tips.length > 0 && (
                    <details className="rounded-md bg-background p-3">
                      <summary className="cursor-pointer text-xs font-bold uppercase tracking-wide text-muted-foreground">
                        Before we arrive ({estimate.prep_tips.length} quick tips)
                      </summary>
                      <ul className="mt-2 list-disc space-y-1 pl-5">
                        {estimate.prep_tips.map((t, i) => <li key={i}>{t}</li>)}
                      </ul>
                    </details>
                  )}
                </div>

                <p className="mt-3 text-xs text-muted-foreground">
                  Estimates and pricing can change. Final price is confirmed before any work starts.
                </p>
                {leadSent ? (
                  <div className="mt-4 rounded-md border border-primary bg-background p-4 text-center" role="status">
                    <p className="font-bold">You're locked in!</p>
                    <p className="mt-1 text-sm text-muted-foreground">We'll call or text you shortly with your actual quote.</p>
                  </div>
                ) : leadError ? (
                  <div className="mt-4 rounded-md border border-destructive bg-background p-4 text-center">
                    <p className="text-sm font-semibold text-destructive">{leadError}</p>
                    <Button type="button" className="mt-3 w-full" disabled={leadSending} onClick={() => { setLeadError(null); void sendLead(estimate, eventId); }}>
                      Try again
                    </Button>
                  </div>
                ) : leadSending ? (
                  <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending your info to our crew…
                  </p>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function QuickPick<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: ReadonlyArray<{ id: T; label: string }>;
  value: T | undefined;
  onChange: (value: T) => void;
}) {
  return (
    <div>
      <p className="text-xs font-semibold text-muted-foreground">{label}</p>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = value === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option.id)}
              className={`rounded-full border px-3 py-2 text-base font-semibold md:py-1.5 md:text-sm ${
                selected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
