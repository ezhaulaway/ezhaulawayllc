import { SERVICE_AREAS } from "@/content/service-areas";
import { PHONE } from "@/content/site";
import { priced } from "@/lib/price-store";
type Extra = { eyebrow: string; title: string; blocks: Array<[string, string]> };

const cityPageLinks = SERVICE_AREAS.map((area) => `[${area.city}](/service-areas/${area.slug})`);
const cityPageList = `${cityPageLinks.slice(0, -1).join(", ")}, and ${cityPageLinks[cityPageLinks.length - 1]}`;

const raw_pageExtras = {
  home: {
    eyebrow: "Local junk removal",
    title: "Why Parker Homeowners Call EZ Haulaway",
    blocks: [
      ["How much does junk removal cost in Parker?", "Pickups start at a [[min]] minimum. Labor, loading, hauling, and disposal are included in the price we confirm before loading. For an exact price, text photos for a **free photo quote** or use the [free instant estimate](/instant-estimate)."],
      ["Get a free estimate from pictures", `Want a **free estimate** fast? Text pictures of your items to ${PHONE}, or upload pictures to our instant estimator at /instant-estimate. A few pictures from different angles help us price your junk removal accurately before we ever show up. You can also **check** our availability and book a pickup window online in about a minute.`],
      ["Full-service junk removal vs. renting a dumpster", "A **dumpster rental** sits in your driveway for days, may need a permit, and you still load it yourself. With full-service junk removal, our crew does **all the heavy lifting**, the trailer leaves when the job is done, and the price includes disposal. For most homeowners, junk removal is the more convenient and affordable choice over a dumpster."],
      ["What does EZ Haulaway pick up?", "**Old furniture** like couches and tables, mattresses, appliances, hot tubs, sheds, decks, yard waste, remodel debris, and full garage or whole-house cleanouts. If it's not hazardous and two people can load it, our junk removal crew can usually take it."],
      ["We handle all the heavy lifting", "You don't need to drag anything to the curb. We carry items out of the house, from attics, basements, bedrooms, and garages. **Heavy lifting** is our job, so you can just point and we'll haul it away."],
      ["Yard waste and debris removal", "Our **debris removal** covers branches, brush, old fencing, landscape waste, and storm cleanup. Construction debris removal for remodels and deck tear-outs is part of our everyday junk removal work too."],
      ["Serving Parker, Castle Rock, and the Denver metro", `Each city has its own page: ${cityPageList}.`],
      ["Donate, recycle, then dispose", "Every junk removal load is sorted before it heads to the landfill. Usable old furniture goes toward donation, and metal, appliances, and electronics are recycled whenever possible."],
      ["Scheduling a junk removal pickup", "Moving day, a closing date, or a rental turnover needs a clear plan. Call or text and we will tell you the next open time in Parker, Castle Rock, Lone Tree, Centennial, and Denver."],
      ["Mattress, couch, and appliance pickup", "Most calls start with one item: mattress disposal, couch disposal, a refrigerator, a washer and dryer, or a treadmill. A **single-item pickup** starts at [[min]], and we carry it out of the house ourselves."],
      ["Hot tubs, sheds, and decks other haulers skip", "Hot tub removal, shed tear-downs, deck demolition, and fence removal need tools and experience, not just a truck. My construction background means these junk removal services get done in one visit across the Denver metro area."],
    ],
  },
  about: {
    eyebrow: "Our story",
    title: "A Family Business Built on Hard Work",
    blocks: [
      ["Started in Parker, Colorado", "EZ Haulaway began with a simple idea: junk removal should be easy, honest, and done by people who care. Zoe and I built the business around showing up on time, communicating clearly, and treating every property like our own."],
      ["Construction roots", "My background in construction and demolition, including more than 300 decks, is why we can handle jobs other haulers turn down, like shed tear-downs, hot tub removal, and deck and fence demolition."],
      ["Reputation over volume", "As a local family-owned company, our name is on every job. Most of our work comes from neighbors, repeat customers, and Google reviews, so we'd rather do each job right than rush to the next one."],
    ],
  },
  contact: {
    eyebrow: "Quick answers",
    title: "Before You Reach Out",
    blocks: [
      ["Best way to get a fast price", `Text a few photos of the items or the space to ${PHONE}. Photos from a couple of angles, plus a note about stairs or long carries, let us give you an accurate junk removal quote quickly.`],
      ["Scheduling", "We work throughout the week across Parker and the Denver metro area and can often fit jobs in within a few days. Let us know if you have a deadline, such as a move-out or closing date."],
      ["What to have ready", "Nothing, really. You don't need to bag, sort, or move items to the curb. Just make sure we can access the area, and our crew handles the rest."],
      ["How soon can you come?", "Call or text with your deadline, such as a move-out or closing date. We work Monday through Saturday across Parker and the Denver metro and will tell you the soonest open window."],
    ],
  },
  "how-it-works": {
    eyebrow: "Step by step",
    title: "Your Junk Removal Day, Start to Finish",
    blocks: [
      ["Arrival and walkthrough", "Our crew arrives in the red pickup and black dump trailer during your scheduled window. We walk the space with you, confirm what's going, and confirm the price before loading."],
      ["Loading and protection", "We carry items out carefully, protecting doorframes, floors, and landscaping. Heavy items like appliances, hot tubs, and pianos get the right equipment and extra hands."],
      ["Cleanup and haul-away", "Once the trailer is loaded, we sweep the area and head out. Items are sorted for donation and recycling before anything goes to a landfill."],
    ],
  },
  pricing: {
    eyebrow: "Pricing examples",
    title: "What Typical Jobs Cost",
    blocks: [
      ["Single items", "One mattress or appliance usually falls near our [[min]] minimum. Couches, sofas, and sectionals are priced by volume at [[rate]] per cubic yard, with the [[min]] minimum as a floor. Each sleeper couch adds [[adj:sleeper-couch-add-on-each-5]]. Mattresses are [[item:mattress-twin]] to [[item:mattress-king]] depending on size. A box spring is [[item:box-spring]] as an add-on. A full-size fridge, freezer, or AC picked up by itself is [[item:fridge-full]], Freon included, and a treadmill is [[item:treadmill]]. A side-by-side refrigerator is a call or text for a quote."],
      ["Garage and room cleanouts", "Most garage cleanouts and single-room cleanouts fill about 4 to 7 cubic yards, roughly [[yd:4]] to [[yd:7]], depending on weight and access."],
      ["Whole-house and large projects", "Estate cleanouts, remodel debris, and deck tear-outs can fill about 14 cubic yards, [[yd:14]], or more than one load. A standard hot tub is [[item:hot-tub-standard]] and pianos are [[item:piano]]."],
      ["Specialty removal and disposal pricing", "Some jobs are priced by the item instead of by volume: a standard hot tub is [[item:hot-tub-standard]], piano removal is [[item:piano]], mattresses are [[item:mattress-twin]] to [[item:mattress-king]] depending on size, a box spring is [[item:box-spring]] as an add-on, a full-size fridge, freezer, or AC picked up by itself is [[item:fridge-full]] with Freon included, and a treadmill is [[item:treadmill]]. Couches, sofas, and sectionals are priced by volume at [[rate]] per cubic yard, with the [[min]] minimum as a floor. Each sleeper couch adds [[adj:sleeper-couch-add-on-each-5]]. A side-by-side refrigerator is a call or text for a quote."],
      ["Cheaper than a dumpster rental", "A dumpster in Denver sits in your driveway for a week and you still load it yourself. Our price includes the labor, the loading, the hauling, and the disposal fees, and the trailer leaves when the job is done."],
    ],
  },
  "service-areas": {
    eyebrow: "Coverage",
    title: "Local Junk Removal from Parker to Castle Rock",
    blocks: [
      ["Parker junk removal from our home base", "EZ Haulaway is based in Parker, where we handle single-item pickups, furniture and appliance removal, garage cleanouts, hot tubs, sheds, decks, fences, and other hauling projects for our neighbors."],
      ["Castle Rock junk removal just down I-25", "Castle Rock is one of our core service areas. We regularly help with larger-property projects such as shed and fence removal, landscaping debris, hot tubs, household junk, and full cleanouts."],
      ["Douglas County", "Parker, Castle Rock, Castle Pines, Highlands Ranch, Lone Tree, Franktown, and Sedalia are all part of our regular service area."],
      ["Arapahoe, Elbert, and Jefferson Counties", "We regularly haul junk in Centennial, Aurora, Littleton, Englewood, Elizabeth, Kiowa, and Lakewood, from suburban garages to rural acreage cleanups."],
      ["Denver", "From alley pickups to bungalow basement cleanouts, we serve Denver neighborhoods with the same straightforward pricing we offer everywhere else."],
      ["Specialty hauling in every city we serve", "Hot tub removal in Castle Rock, deck demolition in Highlands Ranch, shed removal in Parker, mattress disposal in Denver, and estate cleanouts in Littleton — the same crew and the same trailer covers all of it."],
      ["Searching for junk removal near you", "If you're looking up junk removal near me in Parker, Castle Rock, Monument, Centennial, Highlands Ranch, Aurora, Littleton, or Denver, send photos for a quote. There is [[travel]]."],
    ],
  },
  "what-we-take": {
    eyebrow: "Items we haul",
    title: "Common Items We Remove Every Week",
    blocks: [
      ["Around the house", "Couches, recliners, mattresses, box springs, dressers, tables, TVs, exercise equipment, boxes, clothing, toys, and general household clutter."],
      ["Outdoors", "Hot tubs, sheds, playsets, decks, fencing, grills, patio furniture, branches, brush, landscape debris, and old lumber."],
      ["Items we can't take", "For safety, we don't haul hazardous materials such as wet paint, chemicals, fuel, asbestos, or medical waste. If you're unsure about an item, send us a photo and we'll let you know."],
      ["Disposal, not just removal", "People search for mattress disposal, couch disposal, appliance disposal, refrigerator disposal, and yard waste removal — that's all the same call here. We take the item out and handle the dump and recycling fees in your price."],
      ["Cleanouts of every size", "Garage cleanouts, basement cleanouts, estate and eviction cleanouts, storage units, rental turnovers, and construction debris removal all get hauled in our 16-foot dump trailer."],
    ],
  },
} satisfies Record<string, Extra>;
export const pageExtras = priced(raw_pageExtras);
