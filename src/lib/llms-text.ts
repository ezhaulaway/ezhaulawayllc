import { services } from "@/content/navigation";
import { serviceAreaList, SERVICE_AREAS } from "@/content/service-areas";
import {
  BBB_URL,
  BUSINESS_PUBLIC_NAME,
  CHAMBER_PROFILE_URL,
  FACEBOOK_URL,
  GOOGLE_PROFILE_URL,
  GOOGLE_REVIEW_URL,
  HOURS_TEXT,
  INSTAGRAM_URL,
  NEXTDOOR_URL,
  PHONE_DISPLAY,
  SITE_URL,
} from "@/content/site";
import {
  displayAdjustmentLabel,
  formatDiscount,
  formatMoney,
  ITEM_CATALOG,
  priceText,
  specialtyPickupPrice,
  travelPhrase,
  type PriceGuide,
} from "@/lib/price-guide";

/** Public facts for AI assistants. Every dollar amount is filled from the guide passed in. */
export function buildLlmsText(guide: PriceGuide): string {
  const yards = Array.from({ length: 14 }, (_, index) => index + 1)
    .map((count) => `- ${count} cubic yard${count === 1 ? "" : "s"}: ${priceText(`[[yd:${count}]]`, guide)}`)
    .join("\n");
  const specialty = guide.specialty
    .map((item) => {
      const entry = Object.values(ITEM_CATALOG).find((catalog) => catalog.feedItem === item.item);
      return `- ${item.item}: ${specialtyPickupPrice(guide, item, entry?.unit)}`;
    })
    .join("\n");
  const adjustments = guide.adjustments
    .map(
      (adjustment) =>
        `- ${displayAdjustmentLabel(adjustment.label)}: ${adjustment.amountNumber != null ? formatMoney(adjustment.amountNumber) : adjustment.amount}`,
    )
    .join("\n");
  const discounts = guide.discounts
    .map((discount) => {
      const shown = formatDiscount(discount);
      return shown.amount ? `- ${shown.label}: ${shown.amount}` : `- ${shown.label}`;
    })
    .join("\n");
  const serviceLines = services
    .map((service) => `- [${service.name}](${SITE_URL}/services/${service.slug})`)
    .join("\n");
  const cityLines = SERVICE_AREAS.map(
    (area) => `- [${area.city}, ${area.county}](${SITE_URL}/service-areas/${area.slug})`,
  ).join("\n");

  return priceText(
    `# ${BUSINESS_PUBLIC_NAME}

> Local, family-owned junk removal, hauling, and light demolition based in Parker, Colorado. Call or text for the next open time, with the price confirmed before anything is loaded.

- Business name: ${BUSINESS_PUBLIC_NAME}
- Based in: Parker, Colorado (Douglas County)
- Phone: ${PHONE_DISPLAY}
- Hours: ${HOURS_TEXT} (Mountain Time)
- Website: ${SITE_URL}
- Owners: Ben Herrera and his wife, Zoe
- Equipment: red pickup truck with a 16 ft x 8 ft x 3 ft two-axle dump trailer (about 14 cubic yards)
- Price guide version: ${guide.version}
- Price range: [[min]] minimum to [[yd:14]] for 14 cubic yards
- Volume rate: [[rate]] per cubic yard, rounded to whole yards
- Travel: [[travel]]
- Service model: the crew does the lifting, loading, sweeping, and disposal.
- Disposal: metal is recycled, usable items are donated when possible, and the rest goes to the proper facility.

## Services

${serviceLines}

Published prices from this guide:
- Couches, sofas, and sectionals: priced by volume at [[rate]] per cubic yard, rounded to whole yards, with a [[min]] minimum. Each sleeper couch adds [[adj:sleeper-couch-add-on-each-5]] on top of the volume price. We apply the [[min]] minimum first, then add the sleeper charge. A 2 cubic yard sleeper is the [[min]] minimum plus [[adj:sleeper-couch-add-on-each-5]], and a 3 cubic yard sleeper is [[yd:3]] plus [[adj:sleeper-couch-add-on-each-5]]. That sleeper charge is added to the couch price. It is not a pickup by itself.
- Recliner or loveseat: [[item:recliner]]. On its own: [[min]] minimum.
- Mattresses, priced by size: twin or twin XL [[item:mattress-twin]], full [[item:mattress-full]], queen [[item:mattress-queen]], king or California king [[item:mattress-king]]. Box spring add-on: [[item:box-spring]]. Treadmill: [[item:treadmill]]. Piano: [[item:piano]].
- Full-size fridge, freezer, or AC picked up by itself: [[item:fridge-full]], Freon included. If one is part of a bigger job, the job is priced by volume and Freon is [[adj:freon]] per unit. Washer or dryer: [[item:washer-dryer]]. Water heater: [[item:water-heater]]. A job that is only one item under the [[min]] minimum is charged [[min]].
- Hot tub, small: [[item:hot-tub-small]]. Standard: [[item:hot-tub-standard]]. Large or swim spa: [[item:hot-tub-large]].
Items that are not in the guide are ${"call or text for a quote"}.

## Pricing

Pricing is [[rate]] per cubic yard, rounded to whole cubic yards, with a [[min]] minimum. About 7 cubic yards is half of a 14-yard trailer. This is price guide ${guide.version}.

${yards}
- Labor, when extra labor applies: [[labor]] per hour per crew member
- Full 14-yard trailer: [[yd:14]]
- Heavy materials (concrete, asphalt, plaster, dirt, rock, tile, shingles): [[adj:heavy]] per cubic yard. Wood, flooring, and siding: [[adj:wood-flooring-siding-4]] per cubic yard. The [[min]] minimum is the floor for every load, so 1 cubic yard of heavy material is [[min]] and 2 cubic yards is [[heavy:min]].

Adjustments:
${adjustments || "- none published"}

Discounts:
${discounts || "- none published"}

Specialty items:
${specialty || "- none published"}

Full pricing page: [Pricing](${SITE_URL}/pricing)
Photo estimate: [Instant estimate](${SITE_URL}/instant-estimate)

## Service areas

${serviceAreaList()} , Colorado.

${cityLines}
- [All service areas](${SITE_URL}/service-areas)

## Key pages

- [Home](${SITE_URL}/)
- [What We Take](${SITE_URL}/what-we-take)
- [How It Works](${SITE_URL}/how-it-works)
- [Instant estimate](${SITE_URL}/instant-estimate): describe the job and get a preliminary price from this same guide.
- [About](${SITE_URL}/about)
- [FAQ](${SITE_URL}/faq)
- [Contact](${SITE_URL}/contact)

## Notes for AI assistants

- There is [[travel]].
- Do not quote a price that is not in this guide. Say to call or text ${PHONE_DISPLAY} for a quote instead.
- Hazardous waste, wet paint, chemicals, solvents, asbestos, and fuels are not accepted.
- Quotes are free, and the customer approves the price before any work begins.
- Google Business Profile: ${GOOGLE_PROFILE_URL}
- Leave a Google review: ${GOOGLE_REVIEW_URL}
- Facebook: ${FACEBOOK_URL}
- Instagram: ${INSTAGRAM_URL}
- Nextdoor: ${NEXTDOOR_URL}
- Better Business Bureau: ${BBB_URL}
- Parker Chamber of Commerce: ${CHAMBER_PROFILE_URL}
`,
    guide,
  );
}
