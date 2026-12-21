import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TRAILER_SPEC } from "@/content/pricing";
import { formatDiscount, formatMoney, TRAILER_CUBIC_YARDS, yardAmount } from "@/lib/price-guide";
import { priceText } from "@/lib/price-store";
import { usePriceGuide } from "@/hooks/use-price-guide";
// Rendered from the 3D model of our own trailer, one frame per eighth. All nine share one crop so they line up.
import fill0 from "@/assets/trailer-3d-fill-0.webp";
import fill1 from "@/assets/trailer-3d-fill-1.webp";
import fill2 from "@/assets/trailer-3d-fill-2.webp";
import fill3 from "@/assets/trailer-3d-fill-3.webp";
import fill4 from "@/assets/trailer-3d-fill-4.webp";
import fill5 from "@/assets/trailer-3d-fill-5.webp";
import fill6 from "@/assets/trailer-3d-fill-6.webp";
import fill7 from "@/assets/trailer-3d-fill-7.webp";
import fill8 from "@/assets/trailer-3d-fill-8.webp";

const loadImages = [fill0, fill1, fill2, fill3, fill4, fill5, fill6, fill7, fill8];
const YARD_CHOICES = [1, 2, 3, 4, 5, 6, 7, 8, 10, 14] as const;

function fillIndexForYards(yards: number): number {
  return Math.min(8, Math.max(0, Math.round((yards / TRAILER_CUBIC_YARDS) * 8)));
}

function fillDescription(yards: number): string {
  if (yards <= 2) return "about one to two cubic yards, the size of a minimum pickup";
  if (yards === 7) return "about half the bed filled, around 7 cubic yards";
  if (yards >= 14) return "the whole bed filled, about 14 cubic yards";
  return `about ${yards} cubic yards in the bed`;
}

export function TrailerPricing() {
  const guide = usePriceGuide();
  const [yards, setYards] = useState(4);
  const [warm, setWarm] = useState(false);
  const fill = fillIndexForYards(yards);
  const price = yardAmount(guide, yards) ?? guide.minimum;
  const heavy = guide.adjustments.find((adjustment) => adjustment.id === "heavy");

  return (
    <section className="border-b border-border bg-muted py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">Volume pricing</p>
          <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">How Many Cubic Yards Do You Have?</h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
            Drag the slider or choose a whole-yard volume to see the price. I price at {priceText("[[rate]]", guide)} per
            cubic yard, rounded to whole yards, with a {priceText("[[min]]", guide)} minimum. About 7 cubic yards is half
            of our {TRAILER_SPEC.length} × {TRAILER_SPEC.width} × {TRAILER_SPEC.height} dump trailer, and 14 cubic yards
            is a full trailer. Prices include standard labor, loading, hauling, and disposal. Mattresses, furniture,
            electronics, appliances, and other oversized items are priced individually rather than by volume.
          </p>
        </div>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:gap-14">
          <div>
            <div
              className="relative mx-auto max-w-3xl"
              aria-label="Trailer volume preview"
              onPointerEnter={() => setWarm(true)}
              onTouchStart={() => setWarm(true)}
              onFocus={() => setWarm(true)}
            >
              <div className="relative aspect-[4/3]">
                {loadImages.map((image, index) =>
                  index === fill || warm ? (
                    <img
                      key={image}
                      src={image}
                      alt={index === fill ? `EZ Haulaway 16-foot dump trailer with ${fillDescription(yards)}` : ""}
                      aria-hidden={index !== fill}
                      width={1000}
                      height={750}
                      loading="eager"
                      decoding="async"
                      fetchPriority={index === fill ? "high" : "low"}
                      className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-200 ease-out ${
                        index === fill ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  ) : null,
                )}
                <span className="absolute left-3 top-3 rounded-full bg-secondary/90 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-secondary-foreground">
                  {yards} yd³
                </span>
              </div>
              <label className="mt-2 block">
                <span className="sr-only">Drag to set cubic yards</span>
                <input
                  type="range"
                  min={1}
                  max={TRAILER_CUBIC_YARDS}
                  step={1}
                  value={yards}
                  onChange={(event) => setYards(Number(event.target.value))}
                  aria-valuetext={`${yards} cubic yards, ${formatMoney(price)}`}
                  className="h-8 w-full cursor-pointer accent-primary"
                />
              </label>
              <div className="flex justify-between text-xs font-bold uppercase tracking-wide text-muted-foreground" aria-hidden="true">
                <span>1 yd³</span>
                <span>Drag to size</span>
                <span>14 yd³</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5" aria-label="Choose a cubic yard volume">
              {YARD_CHOICES.map((choice) => {
                const choicePrice = yardAmount(guide, choice) ?? guide.minimum;
                return (
                  <Button
                    key={choice}
                    type="button"
                    variant={yards === choice ? "default" : "outline"}
                    onMouseEnter={() => setYards(choice)}
                    onFocus={() => setYards(choice)}
                    onClick={() => setYards(choice)}
                    aria-pressed={yards === choice}
                    className="h-auto min-h-14 flex-col gap-0.5 px-1 py-2 text-xs"
                  >
                    <span>{choice} yd³</span>
                    <span className="text-xs opacity-80">{formatMoney(choicePrice)}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          <div className="border-l-4 border-primary pl-6 sm:pl-8" aria-live="polite">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">Price</p>
            <p className="mt-3 text-2xl font-extrabold sm:text-3xl">
              {yards} cubic yard{yards === 1 ? "" : "s"}
            </p>
            <p className="mt-1 text-sm font-semibold text-muted-foreground">
              {yards <= 2
                ? "1 to 2 cubic yards stay at the minimum"
                : yards === 7
                  ? "About half of a 14-yard trailer"
                  : yards === 14
                    ? "A full 14-yard trailer"
                    : `${priceText("[[rate]]", guide)} per cubic yard`}
            </p>
            <p className="mt-2 font-display text-5xl font-extrabold text-primary sm:text-6xl">{formatMoney(price)}</p>
            <div className="mt-7 border-t border-border pt-6">
              <p className="font-bold">Smaller pickup?</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Our minimum service price starts at {priceText("[[min]]", guide)}. One or two cubic yards stay at that
                minimum.
              </p>
            </div>
            {heavy && (
              <p className="mt-5 text-sm leading-6 text-muted-foreground">
                Heavy materials like concrete or dirt are {priceText("[[adj:heavy]]", guide)} per cubic yard, with a 2
                cubic yard minimum of {priceText("[[heavy:min]]", guide)}, priced on their own.
              </p>
            )}
            {guide.adjustments.length > 0 && (
              <ul className="mt-5 space-y-1 text-sm">
                {guide.adjustments.map((a) => (
                  <li key={a.id} className="flex justify-between gap-3">
                    <span className="text-muted-foreground">{a.label}</span>
                    <span className="font-bold">{a.amount}</span>
                  </li>
                ))}
              </ul>
            )}
            {guide.discounts.length > 0 && (
              <ul className="mt-4 space-y-1 text-sm">
                {guide.discounts.map((discount) => {
                  const shown = formatDiscount(discount);
                  return (
                    <li key={discount.id} className="flex justify-between gap-3">
                      <span className="text-muted-foreground">{shown.label}</span>
                      {shown.amount ? <span className="font-bold">{shown.amount}</span> : null}
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="mt-6 text-xs leading-5 text-muted-foreground">
              Additional labor of {priceText("[[labor]]", guide)}/hour per crew member may apply for difficult access,
              disassembly, oversized or heavy items, or extended loading time. Pricing may vary based on material, weight,
              and access. Your final price is approved before any work begins.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
