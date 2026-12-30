import { priced } from "@/lib/price-store";
import furnitureAsset from "@/assets/real-furniture-couch-1000.webp";
import applianceAsset from "@/assets/branded-service-appliance.webp";
import hotTubAsset from "@/assets/branded-service-hot-tub.webp";
import lightDemolitionAsset from "@/assets/branded-service-demolition.webp";
import constructionAsset from "@/assets/branded-service-construction.webp";
import yardAsset from "@/assets/branded-service-yard.webp";
import garageAsset from "@/assets/real-IMG_5005.jpg.asset.json";
import estateAsset from "@/assets/real-basement-panel-1000.webp";
import basementBefore640 from "@/assets/real-basement-before-640.webp";
import basementBefore960 from "@/assets/real-basement-before-960.webp";
import basementAfter640 from "@/assets/real-basement-after-640.webp";
import basementAfter960 from "@/assets/real-basement-after-960.webp";
import bulkyAsset from "@/assets/real-IMG_5082.jpg.asset.json";
import electronicsAsset from "@/assets/branded-service-electronics.webp";
import commercialAsset from "@/assets/branded-service-commercial.webp";
import shedImage from "@/assets/branded-service-shed.webp";
import { deckRemoval, DEMOLITION_PERMIT_NOTE, fenceRemoval } from "./demolition-services";
import { dirtRockMulchDelivery, sodAndLawnRemoval } from "./landscape-services";
import { faqKey } from "@/lib/faq-schema";
import { serviceExtras } from "./service-extras";
import { rentalCleanout } from "./property-services";
import { woodPalletRemoval } from "./wood-pallet-removal";
import { dumpsterRentalAlternative, hoarderCleanout, storageUnitCleanout } from "./specialty-services";

export type Service = {
  slug: string;
  name: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  summary: string;
  image: string;
  imageAlt: string;
  realJob?: {
    eyebrow: string;
    title: string;
    text: string;
    facts: string[];
    before: { src: string; srcSet: string; alt: string };
    after: { src: string; srcSet: string; alt: string };
  };
  intro: string[];
  includes: string[];
  sections: Array<{ heading: string; text: string; links?: Array<{ slug: string; label: string; city?: string }> }>;
  faqs: Array<[string, string]>;
  related: string[];
  cityPages?: boolean;
};

const raw_services: Service[] = [
{
    slug: "furniture-removal",
    name: "Furniture Removal",
    h1: "Furniture and Sofa Removal Across Parker and the South Metro",
    metaTitle: "Furniture Removal Company | Sofa & Couch Haul",
    metaDescription:
      "Sofas, sectionals, and office furniture carried out across Parker, Castle Rock, Centennial, and the south metro. From [[min]]. Free photo quote.",
    summary: "Couches, sectionals, tables, chairs, dressers, shelving, and office furniture.",
    image: furnitureAsset,
    imageAlt: "EZ Haulaway crew member wheeling a reclining sofa out on a dolly for furniture removal in Parker, CO",
    intro: [
      "Old furniture is bulky, awkward on stairs, and almost never fits in a car. Point at the sofa, the dresser, or the whole room. We carry it out from where it sits.",
      "We work in occupied homes, apartments, and offices across Parker, Castle Rock, Centennial, Highlands Ranch, Aurora, and Denver. Floors, doorframes, and corners get blankets and a careful carry on the way out. Denver apartments, alleys, and offices are on the [Denver furniture and sofa removal](/service-areas/denver/furniture-removal) page.",
    ],
    includes: [
      "Couches, sectionals, recliners, and sleeper sofas",
      "Loveseats, futons, and oversized chairs",
      "Dressers, nightstands, armoires, and bed frames",
      "Dining tables, chairs, and bar stools",
      "Desks, filing cabinets, and office chairs",
      "Cubicles, conference tables, and reception desks",
      "Bookshelves, entertainment centers, and cabinets",
      "Patio sets and outdoor sectionals",
    ],
    sections: [
      {
        heading: "What furniture we take",
        text: "If two people can carry it and it is not hazardous, we can usually take it. That includes living-room pieces, bedroom sets, dining sets, home-office furniture, and patio furniture. Built-in cabinets and anything that is part of the structure are a different job. Tell us if a piece is attached to the wall.\n\nMattresses and box springs have their own pickup. Mattresses are [[item:mattress-twin]] to [[item:mattress-king]] depending on size. A box spring is [[item:box-spring]] as an add-on. Pianos are [[item:piano]]. If the only thing going is a mattress, the mattress page is the right place. If the mattress is leaving with a bedroom set, it can ride on the same trailer.",
        links: [{ slug: "mattress-and-bulky-item-removal", label: "Mattress and bulky-item removal" }],
      },
      {
        heading: "Donation and recycling",
        text: "Clean, sturdy furniture can go to donation when a local partner will accept it. A simple test: if you would be comfortable giving it to a friend, say so in the photos. Stained, torn, sagging, or broken pieces usually do not qualify, and we would rather tell you that before you wait on a charity pickup that gets declined.\n\nCouches are hard to recycle. They are foam, fabric, wood, and metal springs, and few places take them apart. Metal frames and springs go to recycling when a yard will take them. The rest goes to a licensed disposal site. We sort on the job. We do not promise that every piece finds a new home.",
      },
      {
        heading: "How furniture removal pricing works",
        text: "Couches, sofas, and sectionals are priced by volume at [[rate]] per cubic yard, rounded to whole yards, with a [[min]] minimum. Each sleeper couch adds [[adj:sleeper-couch-add-on-each-5]] on top of the volume price. We apply the [[min]] minimum first, then add the sleeper charge. A recliner or loveseat is [[item:recliner]], and a dresser is [[item:dresser]]. A recliner, loveseat, or dresser on its own is the [[min]] minimum.\n\nA roomful is priced by volume, from a [[min]] minimum up to [[yd:14]] for 14 cubic yards. About 4 cubic yards is [[yd:4]] and about 7 cubic yards is [[yd:7]]. We do not add furniture item prices on top of a volume price. A sleeper in that load still adds [[adj:sleeper-couch-add-on-each-5]], and a fridge, freezer, or AC in that load adds [[adj:freon]] Freon per unit. Labor, loading, hauling, and disposal are included. Extra labor for a hard carry, when it applies, is [[labor]] per hour per crew member.\n\nSend photos from a couple of angles, plus the floor the furniture is on. You get a number before we schedule, and we confirm it on site before anything is lifted.",
      },
      {
        heading: "How to prepare for pickup",
        text: "Empty drawers and take personal items out of cushions and shelves. Clear a walking path and open the doors between the piece and the exit. Mention stairs, an elevator, a narrow hallway, or a long carry from a backyard or alley.\n\nIf a doorway looks tight, we can take the piece apart on site. You do not need to do that first, and you do not need to drag anything to the curb. Point out what stays. If you hope to donate something, tell us about rips, stains, or pet hair so we know whether donation is realistic.",
      },
      {
        heading: "Stairs, apartments, and tight doorways",
        text: "Most furniture is not waiting in the driveway. Narrow stairwells, upper-floor apartments, basement turns, and alley pickups are part of the job across Parker and the south metro. Sleeper sofas and sectionals are the pieces that usually need to come apart. We protect floors and door frames and sweep up after the load is out.\n\nDenver walkups, alley parking, and office buildings have their own details: elevators, loading docks, and buildings that ask for a certificate of insurance.",
        links: [
          { slug: "furniture-removal", label: "Furniture removal in Denver", city: "denver" },
        ],
      },
      {
        heading: "Office furniture",
        text: "Desks, cubicles, conference tables, filing cabinets, and chairs come out the same way home furniture does. Office loads are priced by volume, starting at [[min]]. We can schedule around the workday for a single office, a tenant turnover, or a lease-end move-out. Larger commercial jobs have their own page.",
        links: [{ slug: "commercial-junk-removal", label: "Commercial junk removal" }],
      },
    ],
    faqs: [
      ["What furniture do you take?", "Couches, sectionals, recliners, sleeper sofas, dressers, tables, chairs, bed frames, bookshelves, entertainment centers, patio furniture, and office furniture. If it is built in or hazardous, ask us before you book."],
      ["Do I need to move the furniture outside first?", "No. Leave it where it sits. Our crew carries it out, including down stairs and through tight hallways."],
      ["How much does furniture removal cost?", "Couches, sofas, and sectionals are priced by volume at [[rate]] per cubic yard, rounded to whole yards, with a [[min]] minimum. Each sleeper couch adds [[adj:sleeper-couch-add-on-each-5]]. A recliner or loveseat is [[item:recliner]], and a dresser is [[item:dresser]]. A recliner, loveseat, or dresser on its own is the [[min]] minimum. A roomful is priced by volume, from [[min]] up to [[yd:14]] for 14 cubic yards. Furniture item prices are not added on top of a load price. A sleeper in that load still adds [[adj:sleeper-couch-add-on-each-5]], and a fridge, freezer, or AC in that load adds [[adj:freon]] Freon per unit. A photo quote gives you the number before we schedule."],
      ["Do you donate or recycle furniture?", "Clean, sturdy pieces go to donation when a partner will accept them. Metal frames and springs go to recycling when a yard will take them. Stained, torn, or broken furniture usually goes to a licensed disposal site. Tell us the condition so we do not plan on a donation that will be turned away."],
      ["How should I prepare?", "Empty drawers, clear a path, and tell us about stairs or a tight doorway. You do not need to disassemble anything or move it to the curb. If a piece will not fit through a door, we take it apart on site."],
      ["Will you take a sleeper sofa or a sectional apart?", "Yes. Sleepers and large sectionals are heavy and often will not clear a doorway in one piece. We break them down and carry them out."],
      ["Do you remove office furniture?", "Yes. Desks, cubicles, conference tables, filing cabinets, and chairs go in the same visit, from one office to a tenant turnover. The load is priced by volume, starting at [[min]]."],
      ["Which areas do you serve?", "Parker, Denver, Castle Rock, Centennial, Highlands Ranch, Lone Tree, Aurora, Littleton, Englewood, Lakewood, and the surrounding metro. The service areas page has the full list."],
    ],
    related: ["mattress-and-bulky-item-removal", "house-and-estate-cleanouts", "commercial-junk-removal"],
  },
{
    slug: "appliance-removal",
    name: "Appliance Removal",
    h1: "Appliance Removal, Fridge Removal & Disposal in the Denver Metro",
    metaTitle: "Appliance Removal & Disposal | Fridge Removal | EZ Haulaway",
    metaDescription:
      "Appliance removal, fridge removal and appliance disposal in Parker and the Denver metro. We carry it out and recycle the metal. Upfront free quotes.",
    summary: "Refrigerators, washers, dryers, stoves, dishwashers, and water heaters.",
    image: applianceAsset,
    imageAlt: "Crew loading a refrigerator onto the dump trailer",
    intro: [
      "Appliances are heavy, sharp-edged, and a real risk to your back and your flooring. We bring the dollies, the straps, and the crew.",
      "Whether your old unit sits in the garage or still needs to come out of the laundry room, we load it and take it away the same visit.",
    ],
    includes: [
      "Refrigerators and freezers",
      "Washers and dryers",
      "Stoves, ovens, and ranges",
      "Dishwashers and microwaves",
      "Water heaters and furnaces",
      "Small kitchen appliances",
    ],
    sections: [
      {
        heading: "Replacing an appliance?",
        text: "Delivery crews often will not take the old unit, or will only take it from the curb. We pull it from where it stands, out through the house, and onto the trailer.",
      },
      {
        heading: "Responsible disposal",
        text: "Appliances go to the right facility rather than a fence line. Anything still usable is better off donated than dumped, and we sort accordingly when we can.",
      },
    ],
    faqs: [
      ["Do you disconnect appliances?", "We can disconnect simple plug-in units. Anything on a gas or hard-plumbed line should be shut off by a qualified plumber or electrician first."],
      ["Can you get a fridge out of a basement?", "Yes. Stairs and tight turns are routine for us. Let us know when you book so we send the right crew size."],
      ["Do you take one appliance only?", "Yes. Single-item pickups are welcome."],
    ],
    related: ["electronics-and-e-waste-removal", "garage-cleanouts", "mattress-and-bulky-item-removal"],
  },
{
    slug: "hot-tub-removal",
    name: "Hot Tub Removal",
    h1: "Hot Tub Removal in Denver, Parker & Castle Rock, CO",
    metaTitle: "Hot Tub Removal Denver & Parker CO | EZ Haulaway",
    metaDescription:
      "Hot tub removal in Denver, Parker, Castle Rock and Highlands Ranch. We drain, cut and haul the spa in one visit. A standard spa is [[item:hot-tub-standard]].",
    summary: "Drain, cut down, and haul away old hot tubs, spas, and swim spas.",
    image: hotTubAsset,
    imageAlt: "Backyard hot tub ready for removal",
    intro: [
      "A hot tub that no longer runs is one of the hardest things to get rid of on your own. It is too heavy to move whole, too big for a dumpster, and still full of water, foam, and wiring.",
      "EZ Haulaway handles hot tub removal and disposal across Denver, Parker, Castle Rock, Centennial, and Highlands Ranch. We cut the spa down on site, load every piece, and leave you with an open patio when the job is done.",
    ],
    includes: [
      "Above-ground hot tubs and spas",
      "Swim spas and jetted tubs",
      "Surrounding decking and skirting",
      "Covers, lifters, and steps",
      "Pumps, heaters, and equipment",
      "Cleanup of the pad afterward",
    ],
    sections: [
      {
        heading: "How our hot tub removal works, start to finish",
        text: "We handle the hot tub electrical disconnection, using a licensed electrician when needed. Once the spa is safely disconnected, we drain the tub, pull the cover and skirting, and cut the shell and frame into sections we can carry by hand. Every piece leaves on our trailer, and we sweep the pad before we go. Most backyard spas take two to four hours.",
      },
      {
        heading: "No gate access? That is the normal job, not the hard one",
        text: "Denver metro backyards are tight, and most spas were set in place before the fence went up. Because we cut the tub down where it sits instead of trying to roll it out whole, narrow side gates, stairs, retaining walls, and shared fence lines are routine for us. No crane, no equipment tracking across your grass.",
      },
      {
        heading: "Real demolition experience behind the saw",
        text: "Hot tub removal is really a small demolition job, and that is where I started — roughly six years of construction and demolition work, including more than 300 decks. That matters when a spa is wrapped in decking, bolted to a slab, or sitting inches from your siding.",
      },
      {
        heading: "What hot tub removal costs in the Denver metro",
        text: "A standard hot tub (4–6 people) is [[item:hot-tub-standard]]. Smaller and larger spas are [[item:hot-tub-small]] and [[item:hot-tub-large]]. The price also depends on size, access, and whether decking comes out with it. Send a couple of photos from your phone and we will give you a firm number before we ever show up — no on-site upsell.",
        links: [{ slug: "hot-tub-removal", city: "castle-rock", label: "hot tub removal in Castle Rock" }],
      },
    ],
    faqs: [
      ["How much does hot tub removal cost in Denver?", "A standard hot tub (4–6 people) is [[item:hot-tub-standard]] in the Denver metro area. Smaller and larger spas are [[item:hot-tub-small]] and [[item:hot-tub-large]]. Price depends on the size of the spa, how tight the access is, and whether surrounding decking needs to come out too. Send photos and we will quote it firmly up front."],
      ["Do I need to drain the hot tub first?", "You do not have to. If it is already drained, that shortens the job and can lower the price."],
      ["Do you disconnect the electrical?", "Yes. We handle the hot tub electrical disconnection, using a licensed electrician when needed. Once the spa is safely disconnected, we drain, cut, and haul it."],
      ["What if there is no gate access to the backyard?", "We cut the tub into smaller sections so it can come out through whatever access exists — a narrow side gate, a walkout basement, or over a fence line."],
      ["Can you remove the deck around the hot tub too?", "Yes. Surrounding decking, skirting, and steps can all be removed on the same visit."],
      ["Do you take swim spas and above-ground pools?", "Yes. Swim spas, jetted tubs, and above-ground pools are all jobs we do regularly."],
    ],
    related: ["light-demolition", "deck-removal", "yard-and-landscaping-debris"],
  },
{
    slug: "light-demolition",
    name: "Light Demolition",
    h1: "Light Demolition in Denver, Parker & Castle Rock",
    metaTitle: "Light Demolition in Denver & Parker | EZ Haulaway",
    metaDescription:
      "Light demolition in Parker and the Denver metro: playsets, pergolas, and interior tear-outs, hauled on the scheduled visit. Free photo quote.",
    summary: "Playsets, pergolas, gazebos, and non-structural interior tear-outs, demolished and hauled.",
    image: lightDemolitionAsset,
    imageAlt: "EZ Haulaway crew dismantling a wood structure beside the dump trailer",
    intro: [
      "Some demolition jobs are a whole structure with its own page: a deck, a fence, a shed, or a hot tub. Everything else that still fits a trailer and hand tools lives here.",
      "I bring roughly six years of construction and demolition experience, including work on more than 300 decks. We show up with tools and a trailer, take the structure or the tear-out apart, and haul it the same visit. If the job needs an excavator, an engineer, or a licensed abatement crew, we will say so.",
    ],
    includes: [
      "Playsets and swing sets",
      "Pergolas, arbors, and freestanding gazebos",
      "Small hand-scale patio pads, not driveways",
      "Interior tear-outs: carpet, tile, non-structural drywall, cabinets",
      "Chicken coops and other small wood structures that are not a shed",
      "Haul-away of the debris in the same visit",
    ],
    sections: [
      {
        heading: "Start with the job that has its own page",
        text: "Decks, fences, sheds, and hot tubs are the demolition work we get asked for most, and each one has a full page so you are not guessing which service you booked. This page is the hub for the rest, and the place to start if the job is a mix.",
        links: [
          { slug: "deck-removal", label: "Deck removal and deck demolition" },
          { slug: "fence-removal", label: "Fence removal" },
          { slug: "shed-removal", label: "Shed removal" },
          { slug: "hot-tub-removal", label: "Hot tub removal" },
        ],
      },
      {
        heading: "Playset and swing set removal",
        text: "A wooden playset or a metal swing set comes apart in the yard. We take off the swings and the fort, pull or cut the anchors, and haul the wood, plastic, and metal. Legs set in concrete are the part that takes time. Tell us if the posts are buried, and whether you want the concrete out or cut at grade.\n\nA trampoline that is only a frame and a mat is often a bulky-item haul. If it is built into a play structure, it can go with this job. Send one photo of the whole set and one of a leg.",
        links: [{ slug: "mattress-and-bulky-item-removal", label: "Mattress and bulky-item removal, including trampolines" }],
      },
      {
        heading: "Pergolas and gazebos",
        text: "A freestanding pergola or gazebo comes down the way a small frame does: roof slats or panels, then posts. If it is bolted to a deck that is also going, book the deck page and mention the pergola so it is one visit. If the gazebo is only covering a hot tub, the hot tub page covers the spa and the cover over it.\n\nWe do not crane anything out. If it will not come apart by hand and fit through the gate in pieces, it is not this job.",
      },
      {
        heading: "Interior tear-outs",
        text: "Carpet, pad, tile, non-structural drywall, and cabinets that are screwed to the wall can come out and leave on the trailer. This is the work in a room you are redoing, not a gut of the house.\n\nWe do not remove load-bearing walls, and we do not open a wall to find out if it is structural. If you are not sure, ask a contractor or an engineer before we schedule. Cabinets that are only storage come out. A wall that is holding up the floor above does not.\n\nTile and mortar are heavy. A bathroom floor is a different load from a bedroom of carpet. Send photos of each room.\n\nIf the debris is already in a pile because you did the tear-out, that is construction debris removal, not demolition.",
        links: [{ slug: "construction-debris-removal", label: "Construction debris removal when the tear-out is already done" }],
      },
      {
        heading: "Older homes, paint, and materials we will not disturb",
        text: "We are not an EPA lead-safe certified firm, and we do not remove lead paint, asbestos, or mold. For interior work in a home built before 1978, painted drywall, trim, and old flooring can fall under those rules. Tell us the year the home was built. If the material should be tested first, we leave it alone or we decline that part of the job.\n\nA playset in the yard is not the same question as opening a wall inside an older house. Ask us which one you have. We would rather turn down a room than guess.",
      },
      {
        heading: "Small concrete, and what is too big",
        text: "A small patio pad or a few stepping areas we can break by hand and load may fit. A driveway, a garage slab, or anything that needs a jackhammer crew and a heavy truck does not. Concrete disposal of a pile that is already broken is a haul, and it is still limited by what the trailer can legally carry. Send photos and the thickness if you know it. We will tell you if it fits.",
      },
      {
        heading: "How the job goes, and what changes the price",
        text: "Photos, a price, then the tear-down. We confirm the number on site before we start. Most of these jobs are a few hours to a day, depending on anchors, access, and how much material there is.\n\nPrice follows the structure, not a flat demo rate. What we look at: how it is anchored, whether concrete comes out, how far we carry it, stairs for interior work, and weight. Tile, dirt, and concrete fill the trailer by weight. Carpet and a wood playset fill it by space. A small visit still starts at [[min]].\n\nYou do not have to empty a playset of toys before we arrive, but personal items should be out of cabinets we are taking. Clear a path to the trailer.",
      },
      {
        heading: "Permits",
        text: DEMOLITION_PERMIT_NOTE,
      },
      {
        heading: "What we do not do",
        text: "No structural demolition, no retaining walls that hold up a slope, no machine grading or excavation, no tree felling, and no biohazard. We do not do plumbing work. If a structure has power, we handle the electrical disconnection, using a licensed electrician when needed.\n\nHazardous materials, including paint, solvents, asbestos, and fuel, need a licensed disposal service. We will point at what we can take and leave the rest.",
      },
    ],
    faqs: [
      ["What counts as light demolition?", "Work that is not holding up the house and does not need heavy equipment: playsets, swing sets, pergolas, gazebos, small hand-broken pads, and interior tear-outs like carpet, tile, non-structural drywall, and cabinets. Decks, fences, sheds, and hot tubs have their own pages."],
      ["How much does it cost to remove a playset or swing set?", "It depends on the size, whether the legs are in concrete, and access to the trailer. Send a photo of the whole set and of one leg. We quote it before we schedule. There is no flat playset price on this page."],
      ["Do you remove pergolas and gazebos?", "Yes, when they come apart by hand. If the pergola is part of a deck that is also going, start with deck removal and mention it."],
      ["Can you tear out carpet, tile, drywall, and cabinets?", "Yes, when the work is non-structural. We do not remove load-bearing walls. Tile is heavy, so photos of each room matter. If the pile is already demoed, that is a construction debris haul."],
      ["Do you do demolition inside older homes?", "Tell us the year the home was built. We are not an EPA lead-safe certified firm, and we do not remove asbestos, mold, or lead paint. If painted surfaces or old flooring in a pre-1978 home should be tested first, we leave that material alone."],
      ["Do I need a permit?", "Sometimes. Unincorporated Douglas County may require a demolition permit when a structure is permanently removed, and towns have their own rules. We do not pull the permit. Check with your building department, or ask us which office to call."],
      ["Do you remove concrete patios?", "Only small pads we can break by hand and load. Driveways and thick slabs that need machines are outside this trailer. Send photos and we will say which one you have."],
      ["Can you demo and haul on the scheduled visit?", "That is the usual plan for a job this size, when the schedule is open. Call with photos and we will tell you the next open day."],
      ["Do I need to be home?", "Someone should walk the job at the start, especially for interior work, so we know what stays. You do not have to watch the whole tear-out."],
    ],
    related: ["deck-removal", "fence-removal", "shed-removal", "construction-debris-removal"],
  },
  deckRemoval,
  fenceRemoval,
{
    slug: "construction-debris-removal",
    name: "Construction Debris Removal",
    h1: "Construction & Renovation Debris Removal",
    metaTitle: "Construction Debris Removal Denver Metro | EZ Haulaway",
    metaDescription:
      "Drywall, lumber, flooring, roofing, and remodel debris cleared from job sites across Parker and the Denver metro area.",
    summary: "Drywall, lumber, flooring, roofing, and remodel debris.",
    image: constructionAsset,
    imageAlt: "Crew loading renovation debris at a jobsite",
    intro: [
      "Renting a dumpster means paying for the days it sits in the driveway. We show up when the pile is ready, load it, and leave.",
      "We work with homeowners mid-remodel and with contractors who need a site cleared between phases.",
    ],
    includes: [
      "Drywall, plaster, and insulation",
      "Lumber, trim, and framing scrap",
      "Flooring, carpet, tile, and underlayment",
      "Shingles and roofing tear-off",
      "Concrete, brick, and masonry in manageable amounts",
      "Cabinets, fixtures, and doors",
    ],
    sections: [
      {
        heading: "For contractors",
        text: "Repeat site clears, scheduled around your build phases. Clear communication on arrival windows so your crew is not waiting around.",
      },
      {
        heading: "For homeowners",
        text: "Finished the demo yourself and now have a garage full of drywall? That is a normal job for us and usually a single load.",
      },
    ],
    faqs: [
      ["Is there a weight limit?", "Dense material like concrete and tile is priced by weight as well as volume. Send photos and we will give you an honest number."],
      ["Can you come back multiple times during a remodel?", "Yes. Repeat pickups can be scheduled around your project timeline."],
      ["Do you take hazardous materials?", "No. Paint, solvents, asbestos, and chemicals need a licensed disposal service."],
    ],
    related: ["light-demolition", "deck-removal", "yard-and-landscaping-debris", "wood-pallet-removal"],
  },
{
    slug: "yard-and-landscaping-debris",
    name: "Yard & Landscaping Debris",
    h1: "Yard Waste & Landscaping Debris Removal",
    metaTitle: "Yard Debris Removal in Parker, CO | EZ Haulaway",
    metaDescription:
      "Branches, brush, limbs, and storm debris hauled from Parker and Denver metro yards. Sod and material delivery have their own pages.",
    summary: "Branches, brush, limbs, leaves, and storm debris.",
    image: yardAsset,
    imageAlt: "EZ Haulaway crew loading branches and yard debris into a tandem-axle dump trailer",
    intro: [
      "Yard waste fills a truck bed fast and most curbside services will not take it. We bring a trailer sized for the whole pile.",
      "After a spring storm or a landscaping project, one visit usually clears the yard completely.",
    ],
    includes: [
      "Tree branches, limbs, and brush",
      "Storm damage and fallen debris",
      "Leaves, clippings, and garden waste",
      "Planters, edging, and loose irrigation scrap",
      "Brush piles on acreage",
    ],
    sections: [
      {
        heading: "After the storm",
        text: "Colorado hail and wind leave a mess. We can clear downed limbs and debris so your yard is usable again.",
      },
      {
        heading: "Sod, rock, and material coming in",
        text: "Cutting out a lawn, hauling landscape rock, or bringing in a small load of dirt, mulch, or new rock is not this page. Those jobs have their own write-ups so the quote matches the work. If the yard has both a brush pile and a lawn coming out, mention both and we will price them together.",
        links: [
          { slug: "sod-and-lawn-removal", label: "Sod and lawn removal, including landscape rock haul-away" },
          { slug: "dirt-rock-mulch-delivery", label: "Small-load dirt, rock, and mulch delivery" },
        ],
      },
      {
        heading: "A coop in the brush pile",
        text: "A Parker-area job that started as yard debris was a chicken coop plus several piles of brush. We took the coop down and cleared the piles in the same visit. If the photos include a shed, a coop, a fence, or a playset, say so. Brush is this page. A structure is light demolition, or the shed or fence page when that is the whole job.",
        links: [
          { slug: "light-demolition", label: "Light demolition for coops, playsets, and pergolas" },
          { slug: "shed-removal", label: "Shed removal" },
        ],
      },
    ],
    faqs: [
      ["Do you cut down trees?", "We do not do tree felling. We haul away what has already been cut or fallen."],
      ["Can you take dirt and rock?", "Hauling a pile of dirt or landscape rock that is already in the yard is a weight job. Send photos. New dirt, rock, or mulch coming to you is small-load delivery, not this page."],
      ["Do you remove sod?", "Yes, as its own service. Sod and lawn removal covers the cutting and the haul-away."],
      ["Do I need to bag anything?", "No. Leave the pile as it is."],
      ["What does a yard cleanup consist of with you?", "Branches, limbs, brush, leaves, and storm debris, loaded and hauled. We do not mow, trim hedges, or fell trees. Sod, rock delivery, and standing structures are linked above."],
    ],
    related: ["sod-and-lawn-removal", "dirt-rock-mulch-delivery", "deck-removal", "light-demolition"],
  },
  sodAndLawnRemoval,
  dirtRockMulchDelivery,
{
    slug: "garage-cleanouts",
    name: "Garage Cleanouts",
    h1: "Garage Cleanouts in Parker & the Denver Metro",
    metaTitle: "Garage Cleanout Service Denver Metro | EZ Haulaway",
    metaDescription:
      "Get the garage back. EZ Haulaway clears years of stored junk from garages across Parker and the Denver metro area. Free quote.",
    summary: "Years of stored clutter cleared out so you can park in there again.",
    image: garageAsset.url,
    imageAlt: "Crew loading garage cleanout boxes into the trailer",
    intro: [
      "Garages collect everything nobody wants to decide about. Paint cans aside, most of it can leave on the scheduled visit.",
      "You point out what stays. We clear the rest and sweep the floor before we go.",
    ],
    includes: [
      "Boxes, bins, and stored clutter",
      "Old tools, hardware, and shelving",
      "Bikes, sports gear, and lawn equipment",
      "Broken appliances and electronics",
      "Tires, scrap metal, and yard tools",
      "Furniture stored 'temporarily'",
    ],
    sections: [
      {
        heading: "Sort as we go",
        text: "Most people do not know exactly what is in there. We work through it with you so nothing you want ends up on the trailer.",
      },
      {
        heading: "Storage units too",
        text: "Same service, different building. If you are closing out a storage unit, we can meet you there and clear it in one visit.",
      },
    ],
    faqs: [
      ["Can you take paint and chemicals?", "No. Paint, solvents, oil, and chemicals must go to a household hazardous waste facility."],
      ["How long does a garage take?", "Most two-car garages are a half day or less depending on how full they are."],
      ["Do you sweep up afterward?", "Yes, cleanup is part of the job."],
    ],
    related: ["house-and-estate-cleanouts", "appliance-removal", "storage-unit-cleanout", "dumpster-rental-alternative"],
  },
{
    slug: "house-and-estate-cleanouts",
    name: "House & Estate Cleanouts",
    h1: "House, Estate & Large-Scale Cleanouts in Parker and the Denver Metro",
    metaTitle: "Estate & Whole-House Cleanouts | Parker & Denver Metro",
    metaDescription:
      "Whole-house, estate and large cleanouts in Parker and the Denver metro. Firm price up front, before and after photos, insured, company invoicing.",
    summary: "Whole-house, estate and multi-load cleanouts: one firm price, photos on every job, insured.",
    image: estateAsset,
    imageAlt: "Crew carrying a panel out of a cluttered basement",
    realJob: {
      eyebrow: "Real job in Parker, CO",
      title: "A Parker Basement Cleared in About 45 Minutes",
      text: "This basement was full: boxes, a treadmill, a dresser, a TV, a bin of cables and a pile of general trash. Our crew carried everything out, loaded the trailer and left the floor clear and empty. These are the actual before and after photos from the job.",
      facts: [
        "Location: Parker, CO",
        "Time on site: about 45 minutes",
        "Hauled: boxes, treadmill, dresser, TV, cables and household trash",
      ],
      before: {
        src: basementBefore960,
        srcSet: `${basementBefore640} 640w, ${basementBefore960} 960w`,
        alt: "Before: a Parker basement packed with boxes and furniture",
      },
      after: {
        src: basementAfter960,
        srcSet: `${basementAfter640} 640w, ${basementAfter960} 960w`,
        alt: "After: the same Parker basement completely cleared",
      },
    },
    intro: [
      "A house cleanout is more than a hauling job. There is a deadline, a family or a buyer waiting, and usually more in the house than anyone expected. EZ Haulaway clears whole houses, estates, big basements and garages, and multi-load properties across Parker, Castle Rock, Denver and the south metro.",
      "A multi-load job usually starts within a day or two. You get one firm price for the whole job before we begin, we take before and after photos, and we leave the property swept. We are insured, and we can invoice companies, law firms and property managers.",
    ],
    includes: [
      "Whole-house cleanouts, from one room to every room",
      "Estate cleanouts for families and executors",
      "Pre-listing and post-closing cleanouts for real estate agents",
      "Foreclosure, vacant and rental property cleanouts",
      "Basements, attics, crawlspaces, garages and sheds in the same job",
      "Yard debris and outdoor clutter",
      "Hoarding situations handled discreetly",
    ],
    sections: [
      {
        heading: "How a large cleanout works",
        text: "**1. Send photos or a short walkthrough video.** Every room, the garage, the basement and any outbuildings.\n\n**2. Get one firm price for the whole job.** You know the full number before we start, even when it takes several loads.\n\n**3. We schedule the crew.** A multi-load job usually starts within a day or two, and we bring as many loads and people as the house needs.\n\n**4. We clear it and photograph it.** Anything you want kept is set aside as we go. We take before and after photos, sweep, and you or your agent get the photos for your file.",
      },
      {
        heading: "A closing cleanout in one visit",
        text: "One of our first big jobs started with a call from a buyer's real estate agent. The sellers had left a basement full of couches, boxes and junk. We cleared it in one visit so the new owners could move into a clean house and not deal with what was left behind.",
      },
      {
        heading: "For realtors, estate attorneys, and executors",
        text: "Agents, attorneys, and executors use the same cleanout. Send the address, the deadline, and photos. We quote the whole job, start a multi-load house usually within a day or two, and send before and after photos for the file. We can invoice a brokerage, a law firm, or the estate.\n\nHeirs are often out of state. We work from photos and phone updates, and we set aside keepsakes and paperwork you name before we start. We do not appraise belongings, run estate sales, or give legal advice. If the family wants a sale first, we clear what is left.\n\nWe carry **$1,000,000 general liability insurance**, and a certificate is available on request.",
      },
      {
        heading: "Basements, attics, and one room",
        text: "A basement or an attic is often the whole job, not a side note. We carry it up the stairs or down the pull-down ladder. A recent Parker basement — boxes, a treadmill, a dresser, a TV, cables, and trash — was empty in about 45 minutes. The photos are above.\n\nAttics are low, hot in summer, and full of boxes that have sat for years. Ask for a morning slot. Tell us about the stairs and where the trailer can park.\n\nA single basement is this service. A garage that is the only room is the garage page. A rental unit after an eviction or a make-ready is the rental page, because the buyer and the paperwork are different.",
        links: [
          { slug: "garage-cleanouts", label: "Garage cleanouts" },
          { slug: "rental-cleanout-and-make-ready", label: "Rental cleanouts, trash-outs, and make-ready haul-off" },
          { slug: "storage-unit-cleanout", label: "Storage unit cleanouts" },
        ],
      },
      {
        heading: "What we will not take",
        text: "We haul household goods and ordinary debris. We do not take paint, solvents, chemicals, fuel, asbestos, or mold, and we do not do biohazard cleanup. If a house has sewage, needles, or material that needs a licensed crew, we will say so and leave that part alone.\n\nUsable furniture goes to donation when a partner will accept it. We do not name a charity unless we know they will take the load. Metal and appliances go to recycling when a yard will take them. What is left goes to a licensed disposal site. Loads from Parker that are not donated or recycled go to the Sedalia landfill.\n\nMany south-metro neighborhoods are HOAs. A dumpster in the driveway is often against the rules. We are in and out the same visit, so nothing has to sit at the curb. If your HOA has its own rule about work hours, tell us.",
      },
      {
        heading: "Working with families",
        text: "If you need to set items aside for family members or donation, tell us up front. We will keep those separate as we work. If you live out of state, we coordinate with you, your agent or the executor by phone and photos.",
      },
      {
        heading: "Insured, invoiced and documented",
        text: "We carry **$1,000,000 general liability insurance**, and a certificate is available on request (see our About page). We can **invoice your business or law firm**, and we take **before and after photos on every job**.",
      },
    ],
    faqs: [
      ["Do I have to be there the whole time?", "No. Many clients walk us through at the start and check back at the end."],
      ["How fast can you start a whole-house cleanout?", "A multi-load job usually starts within a day or two. Smaller jobs can often be done sooner, and we will tell you honestly whether we can meet a closing date."],
      ["Can you invoice my company or law firm?", "Yes. We can invoice businesses, attorneys and property managers."],
      ["Will I get before and after photos?", "Yes. We take them on every job, and we can send them to you, your agent or the executor."],
      ["Is a whole-house cleanout one visit?", "Often, but large properties take more than one trip. We quote the whole job up front, so the price does not change as loads go out."],
    ],
    related: ["rental-cleanout-and-make-ready", "hoarder-cleanout", "garage-cleanouts", "commercial-junk-removal"],
  },
{
    slug: "mattress-and-bulky-item-removal",
    name: "Mattress & Bulky Item Removal",
    h1: "Mattress Disposal & Bulky Item Removal in Denver & Parker, CO",
    metaTitle: "Mattress Disposal Denver CO | Box Spring Pickup",
    metaDescription:
      "Mattress disposal, box spring removal and large item pickup in Denver, Parker, Castle Rock and Highlands Ranch. Single items welcome, carried out for you.",
    summary: "Mattresses, box springs and single large items: treadmills, pianos, pool tables.",
    image: bulkyAsset.url,
    imageAlt: "Crew lifting a bulky bin into the dump trailer",
    intro: [
      "Some items are just one thing — but that one thing weighs 300 pounds and will not fit down the stairs alone. Curbside pickup will not touch most of them, and the recycling center wants you to deliver it yourself.",
      "EZ Haulaway does single-item mattress disposal, box spring removal, and large item pickup across Denver, Parker, Castle Rock, Centennial, and Highlands Ranch. No minimum truckload, no pressure to find more junk to justify the trip, and no asking you to drag it to the curb first.",
    ],
    includes: [
      "Mattresses and box springs",
      "Bed frames, headboards, and adjustable bases",
      "Treadmills, ellipticals, and home gyms",
      "Pianos, organs, and pool tables",
      "Grills, smokers, and patio sets",
      "Safes, filing cabinets, and shelving",
      "Above-ground pools and trampolines",
    ],
    sections: [
      {
        heading: "We come inside and carry it out",
        text: "City bulk pickup and mattress recycling drop-offs both expect the item to already be at the curb or in your truck. We walk into the upstairs bedroom, the finished basement, or the third-floor apartment and carry it out ourselves. That is the whole point.",
      },
      {
        heading: "What single-item pickup costs",
        text: "Single items are priced individually rather than by volume. Mattresses are [[item:mattress-twin]] to [[item:mattress-king]] depending on size: twin or twin XL [[item:mattress-twin]], full [[item:mattress-full]], queen [[item:mattress-queen]], and king or California king [[item:mattress-king]]. A box spring is [[item:box-spring]] as an add-on. A treadmill is [[item:treadmill]], with a [[min]] minimum on any visit. Upright pianos are [[item:piano]]. You know the number before we arrive.",
      },
      {
        heading: "Heavy and awkward is the specialty",
        text: "Weight is one problem. Stairs, tight corners, and doorframes are the other. We bring enough crew, straps, and dollies for both, and we protect your floors and walls on the way out.",
      },
      {
        heading: "Clearing out other household pieces?",
        text: "Larger household pieces beyond the bed have their own page.",
        links: [{ slug: "furniture-removal", city: "denver", label: "Furniture Removal Denver" }],
      },
      {
        heading: "Quick scheduling",
        text: "Single items are the easiest jobs to fit into the schedule, so these often go out the same week. Call or text a photo and we will find you a slot.",
      },
    ],
    faqs: [
      ["How much does mattress disposal cost in Denver?", "Mattresses are [[item:mattress-twin]] to [[item:mattress-king]] depending on size. A box spring is [[item:box-spring]] as an add-on, with a [[min]] minimum per visit. If you have both, or a few other items going at the same time, it is usually the same trip and better value."],
      ["Do I have to put the mattress at the curb?", "No. We carry it out from wherever it is — bedroom, basement, or an upstairs apartment."],
      ["Is there a minimum charge?", "Yes, [[min]] covers a visit. Anything beyond that is priced by the item or by volume, whichever is cheaper for you."],
      ["Can you take a piano?", "Upright pianos are [[item:piano]]. Grand pianos depend on access — send photos first."],
      ["Do you take trampolines and above-ground pools?", "Yes, including disassembly on site."],
      ["What happens to an old mattress?", "Mattresses are taken to the appropriate disposal or recycling facility rather than dumped."],
    ],
    related: ["furniture-removal", "appliance-removal", "garage-cleanouts"],
  },
{
    slug: "electronics-and-e-waste-removal",
    name: "Electronics & E-Waste Removal",
    h1: "Electronics & E-Waste Removal in the Denver Metro",
    metaTitle: "Electronics & E-Waste Removal in Parker, CO | EZ Haulaway",
    metaDescription:
      "TVs, monitors, computers, printers, and office electronics collected for responsible recycling across the Denver metro area.",
    summary: "TVs, monitors, computers, printers, and office electronics.",
    image: electronicsAsset,
    imageAlt: "Crew collecting TVs and computers for recycling",
    intro: [
      "Electronics cannot go in the trash in most places, and hauling a 60-inch TV to a recycling center is nobody's idea of a Saturday.",
      "We pick it up and route it to the right facility.",
    ],
    includes: [
      "Televisions and monitors",
      "Desktops, laptops, and servers",
      "Printers, copiers, and scanners",
      "Stereo equipment and speakers",
      "Cables, keyboards, and accessories",
      "Office IT equipment in bulk",
    ],
    sections: [
      {
        heading: "Old tube TVs and monitors",
        text: "CRT screens are heavy and awkward, and many services turn them down. We take them.",
      },
      {
        heading: "Office tech refresh",
        text: "Upgrading a whole office at once? We can clear the old equipment in bulk on a schedule that works around your business hours.",
      },
    ],
    faqs: [
      ["Do you wipe hard drives?", "We do not perform data wiping. Remove or destroy drives containing sensitive data before pickup."],
      ["Are electronics recycled?", "Electronics are routed to appropriate recycling facilities rather than general landfill."],
      ["Can I leave items outside?", "If you will not be home, arrange it with us in advance and leave items accessible."],
    ],
    related: ["appliance-removal", "commercial-junk-removal", "garage-cleanouts"],
  },
{
    slug: "shed-removal",
    name: "Shed Removal",
    h1: "Shed Removal & Demolition in Denver, Parker & Castle Rock, CO",
    metaTitle: "Shed Removal Denver & Parker CO | EZ Haulaway",
    metaDescription: "Shed removal and demolition in Denver, Parker, Castle Rock and Highlands Ranch. We tear down wood, metal and plastic sheds and haul every board.",
    summary: "Tear down and haul away wood, metal, vinyl, and plastic backyard sheds.",
    image: shedImage,
    imageAlt: "Crew dismantling an old backyard shed",
    intro: [
      "A shed that has gone soft, leaky, or full of mice is not something you want to take apart on a weekend. We handle the whole thing: tear down the structure, load every board, and haul it off the same visit.",
      "EZ Haulaway does shed removal and backyard demolition across Denver, Parker, Castle Rock, Centennial, and Highlands Ranch. Wood, metal, vinyl, or plastic — if it is standing in your yard and you want it gone, it is a normal job for us. I bring roughly six years of construction and demolition experience, so the tear-down is planned, not improvised.",
    ],
    includes: [
      "Wood and T1-11 backyard sheds",
      "Metal and steel storage sheds",
      "Vinyl, resin, and plastic sheds",
      "Playhouses, chicken coops, and lean-tos",
      "Shelving, flooring, and leftover contents",
      "Nail and debris cleanup of the footprint",
    ],
    sections: [
      {
        heading: "Contents and all",
        text: "Most sheds we take are still full of paint cans, tools, bikes, and boxes. You do not need to empty it first — tell us what is inside and we will price the clear-out with the tear-down. Paint, chemicals, and solvents are the one exception; those need a licensed disposal service.",
      },
      {
        heading: "Slabs, skids, and what we leave behind",
        text: "Sheds on wood skids or a gravel pad come out cleanly and we rake the footprint so it is safe to walk on. If yours sits on a concrete slab, tell us up front and let us know whether you want the slab broken out too — that is priced as light demolition on top of the shed.",
      },
      {
        heading: "Tight backyards and gates",
        text: "Denver metro yards often have a narrow side gate or a neighbor's fence line a few feet away. We break the structure down in place so material can be carried out by hand instead of driving equipment across your grass.",
      },
      {
        heading: "What shed removal costs around here",
        text: "Shed removal is priced by the size of the structure, what is still inside it, and whether a slab comes out with it. Most standard backyard sheds fit in one trip. Send a photo with a rough size and we will give you a firm number up front instead of a range.",
      },
    ],
    faqs: [
      ["Do I need a permit to remove a shed?", DEMOLITION_PERMIT_NOTE],
      ["What if the shed has electricity run to it?", "We handle the electrical disconnection, using a licensed electrician when needed. Once the shed is safely disconnected, we take the structure down."],
      ["Can you take out the concrete slab underneath?", "Often yes, in manageable amounts. Send a photo with a rough size and we will quote the slab separately from the shed."],
      ["How long does shed removal take?", "A typical backyard shed comes down and gets loaded in a few hours. Larger structures or ones packed with contents can take most of a day."],
      ["What happens to the material?", "Metal is recycled, usable lumber and contents can be set aside if you want them, and the rest is hauled to the appropriate facility."],
    ],
    related: ["light-demolition", "deck-removal", "fence-removal", "garage-cleanouts"],
  },
{
    slug: "commercial-junk-removal",
    name: "Commercial Junk Removal",
    h1: "Commercial Junk Removal & Office Cleanouts",
    metaTitle: "Commercial Junk Removal & Office Cleanouts | EZ Haulaway",
    metaDescription: "Commercial junk removal in Parker, Castle Rock and Denver: office cleanouts, retail and warehouse clearing, turnovers. Company invoicing.",
    summary: "Offices, retail spaces, warehouses, and property manager turnovers.",
    image: commercialAsset,
    imageAlt: "Crew removing office furniture from a business",
    intro: ["Businesses need the mess gone without disrupting operations. We schedule around your hours and work efficiently once we are on site. **Commercial junk removal** from EZ Haulaway covers office cleanouts, retail and warehouse clearing, and tenant turnovers across Parker, Castle Rock, Centennial, Aurora and Denver.", "Property managers, contractors, and small business owners across the Denver metro area use us for repeat work, including **eviction cleanouts, trash-outs and make readies**, with company invoicing and before and after photos on every job."],
    includes: ["Office furniture, cubicles, and desks", "Retail fixtures, shelving, and displays", "Warehouse and storage clearing", "Restaurant and kitchen equipment", "Tenant turnovers, make readies and lease-end cleanouts", "Eviction cleanouts and trash-outs", "Ongoing scheduled pickups"],
    sections: [
      { heading: "Scheduled around your business", text: "Early mornings, evenings, or weekends — tell us when the space is free and we will plan the visit around it." },
      { heading: "Property managers", text: "Unit turnovers rarely come with much notice. Keep our number handy and we will tell you quickly whether we can fit the job in. Eviction cleanouts and make-ready haul-off have their own page.", links: [{ slug: "rental-cleanout-and-make-ready", label: "Rental cleanouts and make-ready haul-off" }] },
    ],
    faqs: [
      ["Do you work with recurring clients?", "Yes. Ongoing and repeat work can be scheduled in advance."],
      ["Can you provide an invoice for the business?", "Yes, we can invoice for commercial work."],
      ["Do you clear whole warehouses?", "Yes, though larger spaces may take multiple loads. We will walk it and give you a plan."],
    ],
    related: ["construction-debris-removal", "electronics-and-e-waste-removal", "house-and-estate-cleanouts", "wood-pallet-removal"],
  },
  woodPalletRemoval,
  dumpsterRentalAlternative,
  hoarderCleanout,
  storageUnitCleanout,
  rentalCleanout,
];
export const services = priced(raw_services);

for (const service of services) {
  const extra = serviceExtras[service.slug];
  if (extra) {
    service.sections.push(...extra.sections);
    const seen = new Set(service.faqs.map(([question]) => faqKey(question)));
    for (const faq of extra.faqs) {
      const key = faqKey(faq[0]);
      if (seen.has(key)) continue;
      seen.add(key);
      service.faqs.push(faq);
    }
  }
}

export const serviceBySlug = (slug: string) => services.find((service) => service.slug === slug);