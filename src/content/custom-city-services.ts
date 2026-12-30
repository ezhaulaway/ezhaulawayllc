import { priced } from "@/lib/price-store";
import { PHONE } from "@/content/site";

/**
 * Hand-written local content for priority city+service pages.
 * Keyed by `${citySlug}/${serviceSlug}`. Pages listed here get unique
 * paragraphs, a unique local section, a custom meta description and
 * page-specific FAQs so they are not near-identical to the other
 * city+service pages.
 */
const RAW_CUSTOM_PAGES: Record<
  string,
  {
    title?: string;
    h1?: string;
    description: string;
    intro: string[];
    localHeading: string;
    localText: string[];
    faqs: Array<[string, string]>;
    sections?: Array<{
      heading: string;
      paragraphs: string[];
      subsections?: Array<{ heading: string; text: string }>;
    }>;
  }
> = {
  "castle-rock/hot-tub-removal": {
    description:
      "Hot tub removal in Castle Rock, CO. A standard spa (4–6 people) is [[item:hot-tub-standard]]. We cut up and haul out old spas, including the decks and pads they sit on. Free quotes.",
    intro: [
      "Castle Rock backyards are full of hot tubs that came with the house — and half of them haven't run in years. Whether your spa is dead, cracked, or you're reclaiming the patio in The Meadows, Founders Village or Castlewood Ranch, we remove the whole thing: shell, cabinet, cover, pump and wiring.",
      "Most hot tubs won't fit through a gate or over a fence in one piece, so we cut them into manageable sections with a reciprocating saw, carry every piece out by hand, and load it into our 16-foot dump trailer. We handle the hot tub electrical disconnection, using a licensed electrician when needed. Once it is safely disconnected, we cut, haul, and sweep the pad.",
      "A standard Castle Rock hot tub (4–6 people) is [[item:hot-tub-standard]]. Smaller and larger spas are [[item:hot-tub-small]] and [[item:hot-tub-large]]. The job goes up with size, access and whether the tub is sunk into a deck. Text us a few photos and we'll give you a firm price before we ever start the saw.",
    ],
    localHeading: "Hot Tub Removal Across Castle Rock Neighborhoods",
    localText: [
      "We work all over Castle Rock — from the older spas built into decks in The Meadows and Founders Village to newer swim spas in Crystal Valley and Terrain that need two crews and a full trailer. Tight side yards and HOA rules are normal here, and we plan around both: we protect your fence and landscaping on the carry-out and leave the site clean enough for your next project.",
      "If your hot tub sits on a concrete pad or is framed into a deck, we can take the surrounding decking and pad breaking as part of the same visit — it's one of the most common add-ons we do in Castle Rock. Everything gets sorted for disposal and recycling, and you get one price for the whole job up front.",
    ],
    faqs: [
      [
        "How much does hot tub removal cost in Castle Rock?",
        `A small hot tub is [[item:hot-tub-small]], a standard spa (4–6 people) is [[item:hot-tub-standard]], and a large spa or swim spa is [[item:hot-tub-large]]. A tub sunk into a deck or a long carry is a call or text for a quote. Text photos to ${PHONE} for a firm quote — the price we give you is the price you pay.`,
      ],
      [
        "Can you remove a hot tub that's built into my deck?",
        "Yes — this is one of the most common jobs we do in Castle Rock. We cut the tub out, remove the surrounding framing if you want it gone, and can break up the concrete pad underneath as part of the same visit.",
      ],
      [
        "Do I need to disconnect the power and water first?",
        "We handle the hot tub electrical disconnection, using a licensed electrician when needed. You can leave the water as it is; we drain the spa.",
      ],
    ],
  },
  "castle-rock/furniture-removal": {
    title: "Furniture Removal Castle Rock CO | Fast Couch & Mattress Hauling",
    h1: "Furniture Removal Castle Rock, CO",
    description:
      "Furniture removal in Castle Rock, CO from [[min]]. Couches, sectionals, dressers, recliners and office furniture carried out and hauled away. Free estimates.",
    intro: [
      "Need **furniture removal in Castle Rock**? EZ Haulaway carries out couches, sectionals, recliners, dressers, beds, tables and desks from any room in your home — upstairs bedrooms, finished basements and garages included. You point, we lift, load and haul.",
      "Single-item pickups start at [[min]]. Multiple pieces are priced by whole cubic yards: about [[yd:7]] for 7 cubic yards and [[yd:14]] for 14 cubic yards. Mix furniture with boxes, mattresses or garage junk and it all goes on one quote.",
      "We check furniture for **donation** before anything goes to the landfill. Sofas, tables and dressers in good shape can go to local thrift and donation centers, while broken pieces are sorted for wood and metal recycling where possible.",
    ],
    localHeading: "Furniture Pickup Across Castle Rock",
    localText: [
      "We remove furniture in The Meadows, Founders Village, Castlewood Ranch, Crystal Valley, Terrain, Red Hawk and around downtown Castle Rock. Many homes here have tight stair turns and walkout basements, so we bring blankets, straps and a dolly and protect walls and door frames on the way out. Sectionals and sleeper sofas can be taken apart if they won’t fit through a doorway.",
      "Moving, downsizing or staging a home for sale? We handle **old furniture removal** for realtors and property managers too, and can work with a lockbox when you can’t be there. For businesses, we haul office desks, chairs, cubicle panels and filing cabinets — see our commercial junk removal service for bigger office cleanouts.",
    ],
    sections: [
      {
        heading: "Room-by-Room Furniture Removal in Castle Rock",
        paragraphs: [
          "Most furniture removal jobs are not one item. They are a living room refresh, a bedroom swap or a basement that finally gets cleared. Here is what we commonly haul from each part of a Castle Rock home, so you can plan one visit instead of three.",
        ],
        subsections: [
          {
            heading: "Living Room and Family Room Furniture",
            text: "We remove **sectionals, sleeper sofas, leather recliners**, loveseats, coffee tables, end tables and entertainment centers. Couches, sofas, and sectionals are priced by volume at [[rate]] per cubic yard, with the [[min]] minimum as a floor. Each sleeper couch adds [[adj:sleeper-couch-add-on-each-5]]. An entertainment center is a call or text for a quote. Sleeper sofas are heavier than they look, so we bring two people and straps for every carry-out.",
          },
          {
            heading: "Bedroom Furniture and Mattresses",
            text: "We haul **bed frames, headboards, dressers, armoires**, nightstands and bunk beds. We take apart bed frames and bunk beds on site when they will not fit through a doorway. Mattresses are [[item:mattress-twin]] to [[item:mattress-king]] depending on size. A box spring is [[item:box-spring]] as an add-on, and both can go on the same trip as the rest of the bedroom set.",
          },
          {
            heading: "Dining Room Furniture",
            text: "Dining tables, chairs, hutches and buffets are common pickups during a remodel or downsizing. A dining set or hutch is a call or text for a quote. Glass doors and shelves are wrapped or removed first so nothing breaks on the way out.",
          },
          {
            heading: "Home Office and Basement Furniture",
            text: "We remove **office desks, filing cabinets, bookshelves**, futons, old bar stools and exercise equipment from basements and home offices. A treadmill is [[item:treadmill]]. A desk is a call or text for a quote. Basement jobs often mix furniture with boxes and storage junk, and it all goes on one quote.",
          },
        ],
      },
      {
        heading: "Tight Stairs and Walkout Basements",
        paragraphs: [
          "Many Castle Rock homes have two-story great rooms, split-level layouts and finished basements with tight stair turns. Getting a heavy couch or dresser out without scuffing drywall takes planning. We measure the tightest doorway first, pad railings and door frames, and remove legs, cushions and drawers to lighten the load.",
          "If a **sectional or sleeper sofa** will not make the turn, we can take it apart at the seams or cut it down, since it is headed for disposal anyway. Walkout basements are often easiest through the back door, so we plan the shortest carry route and protect your lawn and patio along the way.",
        ],
      },
      {
        heading: "Furniture Donation and Recycling in Castle Rock",
        paragraphs: [
          "We look for a second life for furniture before anything goes to the landfill. Clean, working pieces with no rips, stains, pet damage or broken frames are the best candidates for **furniture donation**. Each donation center sets its own standards, so we cannot promise every item will be accepted.",
          "Pieces that cannot be donated get sorted. Metal frames and hardware go to **scrap metal recycling**, and the rest is taken to the proper disposal facility. If you want a donation receipt for your taxes, tell us when you book and we will let you know which items are likely to qualify.",
        ],
      },
      {
        heading: "How Our Furniture Removal Pricing Works",
        paragraphs: [
          "Couches, sofas, and sectionals are priced by volume at [[rate]] per cubic yard, with the [[min]] minimum as a floor. Each sleeper couch adds [[adj:sleeper-couch-add-on-each-5]]. A recliner or loveseat on its own is the [[min]] minimum. When you have several items, we price by how many cubic yards they take: about [[yd:7]] for 7 cubic yards and about [[yd:14]] for 14 cubic yards. The price includes carrying, loading, hauling, disposal fees and a quick sweep.",
          "Send photos for a **free furniture removal estimate**, or use the instant estimate on our site. We confirm the final price in person before we lift anything, so there are no surprise charges.",
        ],
      },
    ],
    faqs: [
      [
        "How much does furniture removal cost in Castle Rock?",
        "A single piece starts at [[min]]. Larger jobs are priced by volume, around [[yd:7]] for 7 cubic yards and [[yd:14]] for 14 cubic yards. We confirm the price on-site before loading.",
      ],
      [
        "Do I need to bring the furniture outside?",
        "No. We carry it out from wherever it sits, including upstairs bedrooms and basements.",
      ],
      [
        "Do you donate furniture?",
        "Yes, when it is in usable condition. Acceptance depends on the donation center, so we sort and recycle whatever they can’t take.",
      ],
    ],
  },
  "castle-rock/appliance-removal": {
    title: "Appliance Removal Castle Rock CO | Refrigerator & Washer Hauling",
    h1: "Appliance Removal Castle Rock, CO",
    description:
      "Appliance removal in Castle Rock, CO. Refrigerators, freezers, washers, dryers, stoves and water heaters hauled away and recycled. Free estimates.",
    intro: [
      "Need **appliance removal in Castle Rock**? We haul away refrigerators, freezers, washers, dryers, dishwashers, stoves, microwaves and water heaters — from kitchens, laundry rooms, basements and garages.",
      "Appliances are heavy, awkward and often tucked into tight laundry closets. Our crew uses an appliance dolly and straps, protects floors and door frames, and handles the stairs. Single appliances start at [[min]], and multiple appliances or extra junk are priced by volume, about [[yd:7]] for 7 cubic yards.",
      "Most appliances are mostly steel, so we take them to **scrap metal recycling** instead of the landfill. Refrigerators and freezers contain refrigerant that must be handled by a certified recycler, and we deliver them to facilities that accept them.",
    ],
    localHeading: "Appliance Pickup for Castle Rock Homes",
    localText: [
      "Remodels and upgrades are common across Castle Rock, from older homes near downtown to newer builds in Crystal Valley and Terrain. If your new appliance delivery doesn’t include haul-away, or you have an old garage fridge or chest freezer that finally quit, we can usually schedule within a few days.",
      "Please make sure gas lines, water lines and hardwired electrical are safely shut off and disconnected before we arrive. Standard plug-in appliances and washer hoses are no problem. Let us know about stairs or tight turns when you request your estimate so we bring the right equipment.",
    ],
    sections: [
      {
        heading: "Refrigerator and Freezer Removal",
        paragraphs: [
          "Refrigerators, **chest freezers**, mini fridges and garage freezers need careful handling because of the refrigerant inside. We take them to recyclers that recover the refrigerant before the metal is processed. A full-size fridge or freezer is [[item:fridge-full]]. A side-by-side refrigerator is a call or text for a quote.",
          "Please empty all food and ice and unplug the unit a day before pickup so it can drain. If your fridge has a water line for the ice maker, shut off the valve behind it. We handle the rest, including tight kitchen exits and garage stairs.",
        ],
      },
      {
        heading: "Washer and Dryer Removal",
        paragraphs: [
          "Stacked laundry units and second-floor laundry rooms are common in Castle Rock homes. Our crew uses an appliance dolly and straps to bring **washers and dryers** down stairs without damaging floors or walls. A washer or dryer is [[item:washer-dryer]].",
          "Before we arrive, turn off the water valves behind the washer. Unplug electric dryers. Gas dryers need the gas line shut off and capped by a qualified person first. We can remove drip pans and leftover hoses as part of the job.",
        ],
      },
      {
        heading: "Stoves, Dishwashers and Water Heaters",
        paragraphs: [
          "We haul **electric and gas ranges**, wall ovens, microwaves, dishwashers and old water heaters. A water heater is [[item:water-heater]]. A stove or dishwasher is a call or text for a quote. Water heaters must be drained and disconnected before removal.",
        ],
      },
      {
        heading: "Appliance Pickup Prep Checklist",
        paragraphs: [
          "A little prep makes pickup fast. **Empty fridges and freezers**, unplug them early, and shut off water lines. Have gas lines and hardwired 240-volt connections safely disconnected. Clear a path to the door, and tell us about stairs, tight turns or a long carry when you request your estimate.",
        ],
      },
      {
        heading: "Scrap Metal Recycling for Old Appliances",
        paragraphs: [
          "Most appliances are mostly steel, with copper and aluminum inside. We separate them from regular trash and take them to **scrap metal recycling**, keeping heavy appliances out of Douglas County landfills. Working appliances in good shape may be donated when a local center can accept them.",
          "People sometimes ask about free appliance pickup. Scrap value no longer covers the fuel, two-person labor and disposal fees, so we charge a fair, upfront price instead. Single appliances start at [[min]], and you get a **free estimate** before any work begins.",
        ],
      },
    ],
    faqs: [
      [
        "How much does appliance removal cost in Castle Rock?",
        "One appliance starts at [[min]]. Several appliances or appliances mixed with other junk are priced by volume, about [[yd:7]] for 7 cubic yards.",
      ],
      [
        "Do you take refrigerators and freezers?",
        "Yes. We take them to recyclers that properly handle refrigerant. Please empty food out first.",
      ],
      [
        "Will you disconnect my gas dryer or stove?",
        "Gas and hardwired connections need to be safely disconnected before we arrive. We handle everything after that.",
      ],
    ],
  },
  "parker/shed-removal": {
    description:
      "Shed removal and tear-down in Parker, CO from [[yd:7]]. We demolish and haul old sheds, wood, metal or plastic, and leave the spot clean. Free quotes.",
    intro: [
      "We're based right here in Parker, so shed removal is practically our hometown specialty. From leaning metal sheds in older Parker neighborhoods to rotting wood sheds out toward Pinery and Stonegate, we tear them down, load every scrap into our trailer, and rake the spot clean.",
      "Most Parker shed removals run [[yd:7]] to [[yd:14]] depending on size, construction and what's still stored inside. If the shed is full of old tools, paint cans and junk, we clear that out first and price it with the load — one visit, one price, nothing left behind.",
      "Concrete footings and anchor posts are no problem. Post concrete gets priced with the load, and footings that can't come out cleanly can be cut at grade so you can sod or landscape right over the spot.",
    ],
    localHeading: "Parker's Local Shed Tear-Down Crew",
    localText: [
      "Because we live and work in Parker, we can usually get to a shed removal faster than anyone — often within a few days, and same-week is normal. We've torn down sheds in Canterberry, Cottonwood, Hidden River, Idyllwilde and just about every Parker neighborhood in between, so tight side yards, shared fences and HOA sightlines are nothing new to us.",
      "A lot of Parker sheds sit on gravel beds or old pavers rather than concrete. We'll tell you honestly what the ground under yours needs — sometimes the cleanest finish is hauling the gravel too, and we'll include that in the quote if you want the spot fully reset for grass, a garden bed or a new shed.",
    ],
    faqs: [
      [
        "How much does shed removal cost in Parker?",
        `Most Parker shed tear-downs run [[yd:7]] to [[yd:14]]. A small metal shed with easy access sits at the low end; a large wood shed full of stored junk sits at the high end. Text photos to ${PHONE} and we'll give you a firm price.`,
      ],
      [
        "Do you haul away what was inside the shed too?",
        "Yes — we clear out the contents first and price everything as one load. Old tools, lawn equipment, shelves and boxes all go in the trailer with the shed itself.",
      ],
      [
        "What about the concrete footings or slab?",
        "Post concrete gets priced with the load. Footings that won't come out cleanly can be cut at grade so you can landscape over the spot. Full slab removal is available too — just mention it when you send photos.",
      ],
    ],
  },
  "aurora/deck-removal": {
    description: "Deck removal in Aurora, CO. 300+ decks of construction experience. We take down old decks, stairs and rails and haul them away. Free quotes.",
    intro: [
      "Aurora's housing boom left a lot of aging cedar decks, from the older neighborhoods near Heather Ridge and Buckingham to newer builds out by Southlands where a builder-grade deck is already failing.",
      "This isn't a side service for us. Our crew comes from construction with 300+ decks of hands-on experience, so we know how a deck is put together — ledger boards, joist hangers, footings and all — and we take it apart without prying on your siding.",
      "Deck removal in Aurora is quoted from photos. The price depends on size, height, and whether you want the footings pulled. A small related haul still starts at our [[min]] minimum. Text photos for a firm quote before we start. A fence on the same property is [fence removal](/services/fence-removal), and it can be the same visit when you want both.",
    ],
    localHeading: "Deck Tear-Out Across Aurora",
    localText: [
      "We work across Aurora — second-story decks in Saddle Rock, ground-level cedar decks in Meadowood and Mission Viejo, and yards along the Buckley corridor. Tight lots and alley access are everyday situations. If a privacy fence on your side of the line is coming out too, say so. Shared lines stay on your side of the property line.",
      "If you're replacing the deck, we coordinate timing with your contractor so the old structure is gone before the new build starts. If you're reclaiming the yard, we can pull the footings or cut them at grade. We do not regrade the lot. A small load of fill after the deck is gone is [dirt, rock, and mulch delivery](/services/dirt-rock-mulch-delivery).",
    ],
    faqs: [
      [
        "How much does deck removal cost in Aurora?",
        `It depends on size, height off the ground, stairs, and whether the footings come out. Text photos to ${PHONE} for a firm quote before we start. Fence removal is quoted on its own if the fence is the whole job.`,
      ],
      [
        "Will tearing off the deck damage my house?",
        "No — our crew has 300+ decks of construction experience, so we know how ledger boards are flashed and fastened. We detach the deck from the house carefully and leave the rim and siding intact.",
      ],
      [
        "Do you remove the concrete footings too?",
        "Yes. Footings can be pulled and hauled with the load, or cut at grade if you'd rather landscape over them. Just let us know which you prefer when we quote the job.",
      ],
    ],
  },
  "denver/furniture-removal": {
    title: "Denver Furniture Removal Company | Office from [[min]]",
    description:
      "Family-owned Denver furniture removal company. Homes and offices: sofas, sectionals, and office furniture from [[min]]. Free photo quote. EZ in, junk out.",
    intro: [
      "Need a sofa, a sectional, or a whole room of furniture out of a Denver home? We carry it from the room it sits in and haul it away the same visit. You point. We lift.",
      "A recliner, loveseat, or chair on its own falls under our [[min]] minimum. Couches, sofas, and sectionals are priced by volume at [[rate]] per cubic yard, rounded to whole yards, with the [[min]] minimum as a floor. Each sleeper couch adds [[adj:sleeper-couch-add-on-each-5]]. A roomful is priced by volume, up to [[yd:14]] for 14 cubic yards. Furniture item prices are not added on top of a volume price. A sleeper in that load still adds [[adj:sleeper-couch-add-on-each-5]], and a fridge, freezer, or AC in that load adds [[adj:freon]] Freon per unit.",
      "Only an old mattress or box spring? That job has its own page: [mattress removal in Denver](/service-areas/denver/mattress-and-bulky-item-removal). If the mattress is leaving with the bedroom set, it can ride on the same trailer.",
    ],
    localHeading: "Furniture pickup across Denver",
    localText: [
      "Denver furniture is rarely waiting in the driveway. Capitol Hill and Baker walkups, Wash Park bungalow stairs, Congress Park landings, LoDo freight elevators, and alley garages in Highland are normal stops. We look at the tightest doorway before we lift, pad railings and door frames, and take a sectional or sleeper apart when it will not make the turn.",
      "We are a family-owned crew based in Parker, and Denver is on the weekly route. Most furniture pickups land within a few days. If that day is already booked, we say so and give you the next window. There is [[travel]]. We name that fee on the quote before we schedule.",
    ],
    sections: [
      {
        heading: "Sofa, couch, and sectional removal",
        paragraphs: [
          "Sofas are the Denver call we get most. A 2–3 seat couch, a loveseat, a recliner, a sleeper with a metal frame, or a sectional that was assembled in the living room and has never left it. Sleepers are heavier than they look, so two of us carry them, with straps.",
          "If a sectional will not fit through the door in one piece, we unbolt the sections. Tell us the floor, how many seats, and whether it is a sleeper. A photo from the side, plus the doorway, is enough for a price before we come out.",
        ],
      },
      {
        heading: "Office furniture and cubicle removal",
        paragraphs: [
          "Desks, cubicle panels, conference tables, filing cabinets, and stacks of chairs come out of offices in Cherry Creek, downtown, and the Denver Tech Center. We can start early or finish after the workday so people are not stepping around the trailer.",
          "A few pieces are priced like a household pickup. A full suite is priced by how many cubic yards it fills, starting at [[min]]. For a lease-end move-out or a whole floor, see [commercial junk removal in Denver](/services/commercial-junk-removal). That page covers office cleanouts, including electronics that have to be recycled rather than thrown out.",
        ],
      },
      {
        heading: "Furniture pickup from apartments and upper floors",
        paragraphs: [
          "You do not have to drag the couch to the curb or the alley. Denver's large-item pickup only takes what you set out yourself, on the city's schedule. We come inside, carry the piece down the stairs or through the elevator, and load it.",
          "Tell us about a reserved elevator, a loading dock, street parking, or an alley so we plan the stop before we arrive. Some downtown, Cherry Creek, and Capitol Hill buildings want a certificate of insurance before a crew can come in. Say so when you book and we can send it. We pad the elevator if the building asks, and we keep the load moving so we are not blocking neighbors.",
        ],
      },
      {
        heading: "What happens to the furniture",
        paragraphs: [
          "After the trailer is loaded, we sort it. Pieces that are clean and sturdy, with no rips, stains, pet damage, or a broken frame, are the ones a donation partner might take. Each place sets its own rules, so a yes is not guaranteed. If you want a donation receipt, tell us when you book and we will say which items are likely to qualify.",
          "What does not get donated is not all trash. Metal frames and springs go to a recycling yard when one will take them. Foam and fabric from a couch usually do not, and those go to a licensed disposal site with the rest of the load.",
        ],
      },
      {
        heading: "How Denver furniture removal pricing works",
        paragraphs: [
          "Couches, sofas, and sectionals are priced by volume at [[rate]] per cubic yard, with the [[min]] minimum as a floor. Each sleeper couch adds [[adj:sleeper-couch-add-on-each-5]]. A recliner or loveseat is [[item:recliner]], and a dresser is [[item:dresser]]. A recliner, loveseat, or dresser on its own is the [[min]] minimum. A roomful is priced by volume: [[yd:4]] for about 4 cubic yards, [[yd:7]] for about 7 cubic yards, and [[yd:14]] for 14 cubic yards. Furniture item prices are not added on top of a load price. A sleeper in that load still adds [[adj:sleeper-couch-add-on-each-5]], and a fridge, freezer, or AC in that load adds [[adj:freon]] Freon per unit.",
          "Labor, loading, hauling, and disposal are included. There is no automatic stair fee. If a carry is hard enough to add labor, that rate is [[labor]] per hour per crew member, and we tell you before we lift. The full chart is on our [pricing page](/pricing). Send photos for a free quote, or use the [free instant estimate](/instant-estimate).",
        ],
      },
    ],
    faqs: [
      [
        "How much does furniture removal cost in Denver?",
        "Couches, sofas, and sectionals are priced by volume at [[rate]] per cubic yard, with the [[min]] minimum as a floor. Each sleeper couch adds [[adj:sleeper-couch-add-on-each-5]]. A recliner, loveseat, or other single piece on the item list falls under our [[min]] minimum. A roomful is priced by volume, up to [[yd:14]] for 14 cubic yards. Furniture item prices are not added on top of a load price. A sleeper in that load still adds [[adj:sleeper-couch-add-on-each-5]], and a fridge, freezer, or AC in that load adds [[adj:freon]] Freon per unit. Text photos to " +
          PHONE +
          " for a firm number before any work starts.",
      ],
      [
        "Do you haul away sofas and sectionals in Denver?",
        "Yes. Couches, loveseats, recliners, sleeper sofas, and large sectionals are the furniture we remove most often in Denver. We take a sleeper or sectional apart when a doorway or a stair turn is too tight.",
      ],
      [
        "Can you pick up furniture from an upstairs apartment?",
        "Yes. We carry furniture down stairs and out of apartments and condos. Tell us about elevators, alley access, parking rules, or a building that needs a certificate of insurance so we plan the stop before we arrive.",
      ],
      [
        "Do you remove office furniture and cubicles in Denver?",
        "Yes. Desks, cubicle panels, conference tables, filing cabinets, and chairs come out in the same visit. A few pieces are priced like a home pickup. A full office is priced by volume, starting at [[min]].",
      ],
      [
        "Do I have to put the couch on the curb?",
        "No. Denver's large-item pickup is curbside, and you do the dragging. We come inside and carry it out. If you would rather we only load what is already at the curb, say so when you book.",
      ],
      [
        "What happens to my furniture after you haul it away?",
        "Clean, sturdy pieces go to donation when a partner will accept them. Metal frames and springs go to recycling when a yard will take them. Stained, torn, or broken furniture usually goes to a licensed disposal site. Tell us the condition so we do not plan on a donation that will be turned away.",
      ],
      [
        "How soon can you pick up furniture in Denver?",
        "We are in Denver every week, and most furniture jobs are on the calendar within a few days. Call or text and we will tell you the next window that actually works.",
      ],
    ],
  },
  "denver/mattress-and-bulky-item-removal": {
    title: "Mattress Removal & Large Item Pickup Denver CO | EZ Haulaway",
    h1: "Mattress Removal Denver",
    description:
      "Mattress removal and large item pickup in Denver, CO. Mattresses, box springs and bulky items carried out. Upfront pricing, free estimate.",
    sections: [
      {
        heading: "Large Item Pickup in Denver, Colorado",
        paragraphs: [
          "Need **large item pickup in Denver**? Beyond mattresses, we pick up treadmills, pianos, hot tubs, appliances and playsets. Household furniture has its own page: [Furniture Removal Denver](/service-areas/denver/furniture-removal). If two people can carry it and it isn't hazardous, we can usually take it.",
          "Denver's city large-item collection only takes what you set out at the curb or alley, on a set schedule. We come inside, carry the item out and haul it away, often the same week you call.",
          "One big item usually falls under our [[min]] minimum. Treadmills are about [[item:treadmill]] and pianos are [[item:piano]]. Several large items are priced together by volume, up to [[yd:14]] for 14 cubic yards.",
        ],
        subsections: [
          {
            heading: "Heavy and awkward items",
            text: "Pianos, safes and hot tubs need more hands and the right straps. Tell us about stairs and tight turns so we plan the carry-out.",
          },
          {
            heading: "Large item pickup for move-outs",
            text: "Moving out of a Denver apartment or house? We clear everything that isn't going with you in one trip, so the unit is ready for cleaning.",
          },
        ],
      },
    ],
    intro: [
      "Need **mattress removal in Denver**? We pick up old mattresses, box springs, bed frames and other bulky items from any room in your home — bedroom, basement or third-floor walkup — and haul them away in one visit. No dragging a mattress to the curb, no renting a truck.",
      "Our two-person crew does **all the heavy lifting**. We carry the mattress down the stairs, through the hallway and out to our 16-foot trailer, then sweep up before we leave. You just show us what goes.",
      "Mattresses are **[[item:mattress-twin]]** to **[[item:mattress-king]]** depending on size. A box spring is **[[item:box-spring]]** as an add-on. Add more items and the job is priced by volume, starting at our **[[min]] minimum**. Labor, hauling and disposal are included — **no hidden fees**.",
    ],
    localHeading:
      "Mattress Disposal, Box Spring Removal and Bulky Item Pickup Across the Denver Metro Area",
    localText: [
      "**Old mattress removal** in Denver usually means tight spaces. Narrow stairwells in Capitol Hill, basement bedrooms in Wash Park bungalows, freight elevators in LoDo and RiNo lofts — we plan the way out before we lift and protect walls, railings and door frames.",
      "We take every size: **twin, full, queen, king and California king mattresses**, plus box springs, memory foam, hybrid and pillow-top beds, futon mattresses, cribs and adjustable bases. Bed frames and headboards go too, and we'll take them apart if needed.",
      "**Mattress recycling** matters to us. Mattresses take up a huge amount of landfill space, so we separate steel springs, foam and wood for recycling whenever possible. Clean, usable mattresses go to local **donation** partners when they'll accept them.",
      "Beyond mattresses, our **bulky item removal** covers treadmills ([[item:treadmill]]), pianos ([[item:piano]]) and exercise equipment — anything too big or heavy to handle yourself. For household furniture, see [Furniture Removal Denver](/service-areas/denver/furniture-removal).",
      "Moving out of a Denver apartment, swapping in a new bed, or clearing a rental between tenants? We handle **same-week mattress pickup** for homeowners, renters and property managers, and we price multi-item jobs together so you save versus separate pickups.",
      "Getting a price is easy: text a photo or use our free instant estimate. You'll get **upfront pricing** before we start, and we show up on time in the window we give you.",
      "Searching for mattress removal Denver homeowners actually recommend? Our **family-owned**, **licensed and insured** crew from Parker works Denver neighborhoods every week — Highland, Sloan's Lake, Park Hill, Stapleton, University and Washington Virginia Vale included.",
      "**Box spring disposal** is part of the job. Box springs are bulky, awkward and full of wood and steel, so we load them right alongside the mattress. **Bed frame removal** is included too — metal rails, wooden platforms, bunk beds, daybeds and trundles. We bring the tools to take them apart.",
      "Why not just leave it in the alley? Denver's large-item program has limits on what and when, and a mattress left out in rain or snow gets heavy, moldy and impossible to donate. Booking a **mattress pickup** keeps it out of the alley and off your to-do list.",
      "Bed bug concerns or a stained mattress? Let us know when you book. We wrap and load it carefully so nothing touches the rest of your home, and it goes straight to disposal instead of donation.",
      "Property managers and landlords: we clear **multiple mattresses** from rentals, Airbnbs and student housing in one trip, with one invoice and photos when the job is done.",
      "Hotels, senior living and furniture stores swapping out beds can book **bulk mattress removal** too. Larger jobs are priced by volume, from **[[yd:4]]** for about 4 cubic yards up to **[[yd:14]]** for 14 cubic yards.",
      "**Alley and street parking in Denver.** Many Denver homes have alley-access garages, and streets in neighborhoods like Baker, Cheesman Park and Congress Park fill up fast. We plan where the trailer goes before we arrive, use the alley when we can, and keep the load moving so we're not blocking neighbors or garbage trucks.",
      "**High-rise and condo pickups.** Downtown, Cherry Creek and Union Station buildings often require elevator reservations, loading dock times and certificate of insurance paperwork. Let us know the building rules when you book. We work within your reserved time, pad the elevator if needed, and carry the mattress straight through to the trailer.",
      "**Student moves and dorm changeouts.** Around the University of Denver and Auraria campus, end-of-semester moves leave behind a lot of twin XL mattresses, futons and cheap bed frames. We clear rentals and student housing quickly so landlords can clean and re-lease before the next term.",
      "**Keeping mattresses out of the landfill.** A single mattress takes up a lot of landfill space and breaks down very slowly. When a recycler accepts them, the steel, foam, fiber and wood get recovered and reused. That's why we sort mattresses from the rest of the load instead of tossing everything together.",
      "**Scheduling questions, same-week pickup.** Text a photo of what needs to go and we'll reply with a price. Most Denver jobs get scheduled within a few days, with an arrival window that fits your plans.",
      "**Colorado mattress recycling and eco friendly disposal.** Colorado mattress recycling has grown fast, with recyclers such as Spring Back Colorado taking apart old mattresses so steel, foam and fabric can be reused. When a recycler accepts the load, our old mattress drop-offs go there instead of the landfill. That eco friendly disposal keeps a queen mattress or a full mattress and box spring set from filling Denver's solid waste management system. We serve the whole Denver metro, including Commerce City, Aurora, Lakewood and Englewood.",
      "**Mattress and box spring sets, priced together.** Most calls are for a mattress and box spring, often a queen mattress with a metal frame. We load the whole set at once, and responsible disposal is part of every job. This is mattress disposal and junk removal from one local crew, with no dumpster and no curbside wait.",
      "**Bed bugs and old mattress disposal.** If you suspect bed bugs, tell us when you book. We wrap the old mattress before carrying it out, and it goes to disposal instead of donation. Commerce City and Denver metro apartments get the same careful handling.",

      "Our promise is simple: **on-time arrival**, **careful carry-out**, **no hidden fees**, and a clean room when we leave. Call or text " +
        PHONE +
        " or start your **free instant estimate**.",
    ],
    faqs: [
      [
        "How much does mattress removal cost in Denver?",
        "Mattresses are [[item:mattress-twin]] to [[item:mattress-king]] depending on size. A box spring is [[item:box-spring]] as an add-on. Larger jobs are priced by volume starting at our [[min]] minimum. Text photos to " +
          PHONE +
          " for a firm price.",
      ],
      [
        "Do you carry the mattress down the stairs?",
        "Yes. We remove mattresses from any room, including upstairs bedrooms, basements and apartments. You never have to move it yourself.",
      ],
      [
        "What sizes of mattresses do you take?",
        "All of them — twin, full, queen, king and California king, plus box springs, futons, crib mattresses and adjustable bases.",
      ],
      [
        "What happens to my old mattress?",
        "Usable mattresses go to donation when partners accept them. Others are broken down so steel, foam and wood can be recycled, keeping as much as possible out of the landfill.",
      ],
    ],
  },
  "aurora/mattress-and-bulky-item-removal": {
    title: "Mattress Removal Aurora CO | Mattress Disposal & Pickup | EZ Haulaway",
    h1: "Mattress Removal Aurora",
    description:
      "Mattress removal in Aurora, CO. We carry out mattresses, box springs, bed frames and bulky items, then donate or recycle. Free estimate.",
    intro: [
      "Need **mattress removal in Aurora**? We pick up old mattresses, box springs, bed frames and other bulky items from any room in your home — upstairs bedroom, basement or apartment — and haul everything away in one visit. No dragging it to the curb and no truck rental.",
      "Our **family-owned crew** does **all the heavy lifting**. We carry the mattress down the stairs, out the door and onto our 16-foot trailer, then sweep up before we go. You just show us what goes.",
      "Mattresses are **[[item:mattress-twin]]** to **[[item:mattress-king]]** depending on size. A box spring is **[[item:box-spring]]** as an add-on. Add more items and the job is priced by volume, starting at our **[[min]] minimum**. Labor, hauling and disposal are included — **no hidden fees**.",
      "Looking for mattress removal Aurora residents can book fast? Call or text " +
        PHONE +
        " or send a photo through our **free instant estimate** for a price in about a minute.",
    ],
    localHeading: "Mattress Disposal and Bulky Item Pickup Across Aurora",
    localText: [
      "Aurora is big, and we cover all of it — Southlands, Tallyn's Reach, Saddle Rock, Meadowood, Hoffman Heights, Murphy Creek and the apartments along the I-225 corridor. Whether it's a single-family home or a third-floor walkup, we plan the way out before we lift.",
      "We take every size: **twin, full, queen, king and California king mattresses**, plus box springs, memory foam, hybrid and pillow-top beds, futon mattresses, crib mattresses and adjustable bases. **Bed frame removal** is included, and we take frames apart when needed.",
      "**Mattress recycling** matters. Mattresses take up a lot of landfill space, so we send them for recycling when we can, and clean, usable mattresses go to **donation** partners that accept them.",
      "Why not leave it out with the trash? Most Aurora trash haulers and HOAs limit bulky items, and a mattress left outside in rain or snow gets heavy and moldy fast. A scheduled **mattress pickup** keeps it off the curb and out of HOA trouble.",
      "Beyond mattresses, our **bulky item removal** covers treadmills ([[item:treadmill]]), pianos ([[item:piano]]), couches, sofas, and sectionals priced by volume at [[rate]] per cubic yard, recliners, dressers, armoires and exercise equipment — anything too big or heavy to handle yourself.",
      "**Landlords and property managers**: we clear multiple mattresses and furniture from rentals and tenant turnovers in one trip, with one invoice. Bigger jobs are priced by volume, from **[[yd:4]]** for about 4 cubic yards up to **[[yd:14]]** for 14 cubic yards.",
      "**Bed frames and headboards.** Metal bed frames, wooden platform bed frames, bunk bed frames, daybeds, trundles and headboards all go too. We bring the tools to take bed frames apart in the room, so they fit down the stairs without scraping walls.",
      "**Adjustable bases and heavy beds.** Power adjustable bases, split-king frames and memory foam mattresses can weigh well over 100 pounds. We unplug them, break them down when possible, and carry them out with two people so nothing gets dropped on the stairs or scraped against a wall.",
      "**House vs. apartment pickup.** In Aurora single-family homes, we usually back the trailer up to the driveway and carry the mattress straight out the front door. In apartments and condos along Havana, Iliff and the I-225 corridor, we plan for elevators, stairwells and parking rules before we arrive, and we work quickly so we don't block other residents.",
      "**Moving, upgrading or clearing a rental?** Mattress removal often comes with other jobs. Aurora families getting ready to move, couples upgrading to a king, and landlords turning over a unit can bundle mattresses with couches, dressers, bed frames and other unwanted items in one visit. Bundled junk removal is priced by volume, so you save versus booking separate pickups.",
      "**What happens after pickup.** We separate mattresses from the rest of the load. When a recycler accepts them, steel springs, foam and wood get recovered instead of buried. Clean, usable mattresses go to donation centers that accept mattresses. Stained, damaged or bed bug mattresses are wrapped and sent straight to disposal.",
      "**Mattress disposal vs. drop off sites.** Your own city may list drop off sites for bulky items, but many drop off sites don't accept mattresses, and you still need a truck to get there. Donation centers often refuse used mattresses too. Our mattress disposal service skips all of that: we come to you, load it, and handle the drop-off.",
      "**More than mattresses.** Our junk removal crew also hauls unwanted items from the same home — old furniture, garage clutter, yard debris and light construction debris from a bedroom remodel. We don't take hazardous waste like paint, chemicals or propane tanks, but we can point you to Aurora's hazardous waste drop-off options.",
      "**Booking mattress removal in Aurora is simple.** Text a photo, get a price, pick an arrival window and we handle the rest. Same-week mattress pickup is common across Aurora, from Southlands and Saddle Rock to Hoffman Heights and Murphy Creek. Need more than a mattress? Our Aurora junk removal crew clears whole homes too.",
      "Our promise: **upfront pricing**, **on-time arrival**, **careful carry-out** and a clean room when we leave. We're **licensed and insured** and based just down the road in Parker, and our crew does **all the heavy lifting** on every mattress pickup.",
    ],
    faqs: [
      [
        "How much does mattress removal cost in Aurora?",
        "Mattresses are [[item:mattress-twin]] to [[item:mattress-king]] depending on size. A box spring is [[item:box-spring]] as an add-on. Larger jobs are priced by volume starting at our [[min]] minimum. Text photos to " +
          PHONE +
          " for a firm price.",
      ],
      [
        "Do you carry the mattress out of my home?",
        "Yes. We remove mattresses from any room, including upstairs bedrooms, basements and apartments. You never have to move it yourself.",
      ],
      [
        "What sizes do you take?",
        "All of them — twin, full, queen, king and California king, plus box springs, futons, crib mattresses and adjustable bases.",
      ],
      [
        "What happens to my old mattress?",
        "Usable mattresses go to donation when partners accept them. Others go to recycling when possible, keeping as much as we can out of the landfill.",
      ],
    ],
  },
  "centennial/electronics-and-e-waste-removal": {
    title: "Electronic Disposal Centennial CO | E-Waste Recycling | EZ Haulaway",
    h1: "Electronic Disposal Centennial",
    description:
      "Electronics disposal in Centennial, CO. TVs, computers, monitors and printers picked up from your home or office and recycled. Free estimate.",
    intro: [
      "Need **electronic disposal in Centennial**? We pick up old TVs, computers, monitors, printers, stereo gear, game consoles and boxes of cords from your home, garage or office — and take them to proper **electronics recycling** instead of the landfill.",
      "Colorado bans most electronics from landfills, so you can't just put an old TV or computer in the trash. Our family-owned crew does **all the heavy lifting**, carries it out from any room, and handles the drop-off for you.",
      "Small electronics pickups fall under our [[min]] minimum. Bigger loads are priced by volume, and we can take other junk on the same trip. Labor and hauling are included — **no hidden fees**.",
      "Searching for electronic disposal Centennial homes and offices can book this week? Call or text " +
        PHONE +
        " or send a photo through our free instant estimate.",
    ],
    localHeading: "Old Electronics Pickup Across Centennial and Arapahoe County",
    localText: [
      "We work all over Centennial — Southglenn, Willow Creek, Piney Creek, Smoky Hill, Cherry Knolls and the business parks near Arapahoe Road and the Tech Center. Basement entertainment centers, home offices and storage closets are our usual starting points.",
      "**What we take**: flat screen TVs and old tube (CRT) TVs, computer monitors, desktop towers, laptops, printers, copiers, fax machines, servers, networking gear, stereo and speaker systems, DVD players, game consoles, microwaves and boxes of cables and chargers.",
      "**Protect your data.** Before pickup, we recommend wiping or removing the hard drive from every computer, and factory-resetting phones and tablets. If you aren't sure how, pull the hard drive and keep it, or ask an IT shop about hard drive destruction. Your personal information should stay with you.",
      "**Drop-off vs. doorstep pickup.** Arapahoe County and the City of Centennial run occasional electronics recycling events, and residents can ask at the Centennial Civic Center about upcoming dates. Those events are great for one small item, but they mean loading your car, finding the date, and dealing with wait times in the drop-off line. If you have a heavy TV, a basement full of old electronics, or no free Saturday, we come to you and carry it out instead.",
      "**Donate what still works.** Working laptops, monitors and small electronics can sometimes go to local charities like the Salvation Army Centennial Corps or other donation centers. Let us know what still powers on and we'll set it aside for donation when a partner will accept it. Everything else goes to a certified electronics recycling outlet.",
      "**Office electronics recycling**: Centennial businesses moving, upgrading or downsizing can clear out computers, monitors, printers and office furniture in one visit. We schedule around your hours to keep downtime low.",
      "**Big-screen and console TVs** are heavy and awkward, especially from a basement. We bring the hands and straps to get them up the stairs safely, without scratching walls or floors.",
      "Responsible disposal is the whole point. We sort old electronics from the rest of the load and take them to recycling outlets where metals, glass and circuit boards get recovered. Arapahoe County residents get the same careful handling whether it's one printer or a full office.",
      "Why hire a crew for old electronics? A CRT TV can weigh over 150 pounds, and older office gear is bulky and sharp-edged. Our crew handles the lifting and the drive so you don't risk your back or your car's upholstery. Most Centennial pickups take under an hour once we arrive.",
      "Our promise: **upfront pricing**, on-time arrival and a clean space when we leave. We're **licensed and insured** and based just down the road in Parker, so same-week pickup is common across Centennial and the rest of Arapahoe County.",
    ],
    faqs: [
      [
        "How much does electronic disposal cost in Centennial?",
        "A small pickup falls under our [[min]] minimum. Larger loads are priced by volume, and you'll get a firm price before we load anything. Text photos to " +
          PHONE +
          ".",
      ],
      [
        "Can I throw a TV or computer in the trash in Colorado?",
        "No. Colorado bans most electronics from landfills. We take them to proper e-waste recycling for you.",
      ],
      [
        "Do you take old tube TVs?",
        "Yes. CRT TVs and console TVs are some of the heaviest items we haul, and we carry them out for you.",
      ],
      [
        "Should I wipe my computer first?",
        "Yes. We recommend removing or wiping hard drives and resetting phones and tablets before pickup to protect your data.",
      ],
    ],
  },
  "denver/appliance-removal": {
    title: "Appliance Removal Denver CO | Fridge Removal & Disposal | EZ Haulaway",
    h1: "Appliance Removal Denver",
    description:
      "Appliance removal and fridge removal in Denver, CO. Washers, dryers, stoves and freezers carried out and recycled. Upfront pricing, free estimate.",
    intro: [
      "Need **appliance removal in Denver**? We haul refrigerators, freezers, washers, dryers, stoves, dishwashers and water heaters from your kitchen, basement or garage.",
      "We do the lifting, use dollies and straps on the stairs, and protect your floors on the way out.",
      "A full-size fridge, freezer, or AC picked up by itself is [[item:fridge-full]], Freon included. Other sizes are a call or text for a quote. If a fridge, freezer, or AC is part of a bigger job, the job is priced by volume and Freon is [[adj:freon]] per unit.",
    ],
    localHeading: "Old Appliance Pickup Anywhere in Denver",
    localText: [
      "Replacing a kitchen or laundry set? We can take the old appliances plus any other junk from the remodel in the same trip, priced by volume.",
      "Denver homes make appliances hard to move. Bungalow basements in Washington Park and Platt Park have steep, narrow stairs. Capitol Hill walkups have tight landings. Alley garages in Highland and Berkeley hold old garage fridges and chest freezers. We plan the route out before we lift.",
      "Appliances go to metal recycling whenever possible instead of the landfill. Send a photo through the instant estimate for a quick price.",
    ],
    sections: [
      {
        heading: "Fridge Removal in Denver",
        paragraphs: [
          "**Fridge removal** is our most common Denver appliance job. We take full-size, side-by-side, French door and garage fridges, plus mini fridges and chest freezers. Empty the food, unplug it a day early so it defrosts, and shut off the ice-maker line. We do the rest.",
          "A full-size refrigerator picked up by itself is [[item:fridge-full]], Freon included. A side-by-side is a call or text for a quote. If the fridge is part of a bigger job, Freon is [[adj:freon]] per unit.",
        ],
      },
      {
        heading: "Appliance Disposal and Recycling",
        paragraphs: [
          "Denver's regular trash pickup won't take most appliances, and new-appliance delivery crews often take the old one only from the curb. Our **appliance disposal** service comes inside and carries it out for you.",
          "**Appliance recycling** is part of every job. Fridges and freezers go to recyclers that recover the refrigerant first. Washers, dryers, stoves and water heaters go to scrap metal recycling, so the steel and copper get reused.",
        ],
      },
      {
        heading: "Before Your Appliance Pickup",
        paragraphs: [
          "Unplug the appliance and shut off any water line. Gas stoves, gas dryers and gas water heaters should be disconnected by a pro before we arrive. Tell us about stairs, elevators or alley access when you book so we bring the right crew.",
        ],
      },
    ],
    faqs: [
      [
        "How much does appliance removal cost in Denver?",
        "A full-size fridge, freezer, or AC picked up by itself is [[item:fridge-full]], Freon included. Other sizes are a call or text for a quote. If one is part of a bigger job, the job is priced by volume and Freon is [[adj:freon]] per unit.",
      ],
      [
        "Do I need to disconnect my appliance first?",
        "It's best to unplug it and shut off the water to a washer or fridge line. Gas appliances should be disconnected by a pro before we arrive.",
      ],
      [
        "Where do old appliances go?",
        "We take them to metal recycling whenever possible, so they don't end up in a landfill.",
      ],
      [
        "How do I get rid of a refrigerator in Denver?",
        "Empty it, unplug it and book fridge removal. We carry it out of the kitchen, basement or garage and take it to a recycler that handles the refrigerant.",
      ],
    ],
  },
  "parker/appliance-removal": {
    title: "Appliance Removal Parker CO | Fridge Removal & Disposal | EZ Haulaway",
    h1: "Appliance Removal Parker",
    description:
      "Appliance removal and fridge removal in Parker, CO from a local Parker crew. Washers, dryers, stoves and freezers carried out and recycled. Free quotes.",
    intro: [
      "Need **appliance removal in Parker**? We're based here, so old fridges, freezers, washers, dryers, stoves, dishwashers and water heaters are usually on our trailer within a few days.",
      "Our crew carries the appliance out of the kitchen, laundry room, basement or garage. You don't drag anything to the curb.",
      "A full-size fridge, freezer, or AC picked up by itself is [[item:fridge-full]], Freon included. Other sizes are a call or text for a quote. If one is part of a bigger job, the job is priced by volume and Freon is [[adj:freon]] per unit.",
    ],
    localHeading: "Fridge Removal and Appliance Disposal Across Parker",
    localText: [
      "We pick up appliances in Stonegate, Pradera, Idyllwilde, Clarke Farms, The Pinery, Canterberry Crossing and every Parker neighborhood in between. Walkout basements, second-floor laundry rooms and three-car garages full of old freezers are routine.",
      "**Fridge removal** is the job we get most. Empty the food, unplug it a day early and shut off the ice-maker line. We handle the dolly, stairs and loading.",
      "**Appliance disposal** done right means **appliance recycling**. Fridges and freezers go to recyclers that recover the refrigerant, and other appliances go to scrap metal recycling instead of the landfill.",
      "Remodeling a kitchen or laundry room? Add the old cabinets, countertops and boxes to the same trip. Bigger loads are priced by volume, from [[yd:4]] for about 4 cubic yards to [[yd:14]] for 14 cubic yards.",
    ],
    faqs: [
      [
        "How much does appliance removal cost in Parker?",
        "A full-size fridge, freezer, or AC picked up by itself is [[item:fridge-full]], Freon included. Other sizes are a call or text for a quote. If one is part of a bigger job, the job is priced by volume and Freon is [[adj:freon]] per unit.",
      ],
      [
        "Will Parker trash pickup take my old fridge?",
        "Usually not with regular trash. Book fridge removal and we carry it out and take it to recycling.",
      ],
      [
        "Do I need to disconnect the appliance?",
        "Unplug it and shut off any water line. Gas appliances should be disconnected by a pro before we arrive.",
      ],
    ],
  },
};
export const customCityServices = priced(RAW_CUSTOM_PAGES);
