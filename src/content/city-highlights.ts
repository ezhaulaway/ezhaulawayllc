/**
 * Near-fold facts on the Parker and Castle Rock city pages.
 * The starting price is the [[min]] token from the live price guide.
 */
export const CITY_HIGHLIGHTS: Record<string, readonly string[]> = {
  parker: [
    "Pickups start at [[min]].",
    "A Parker address does not add a distance fee.",
    "Free photo quotes, or a [free instant estimate](/instant-estimate).",
    "Usable items are resold or donated, and recyclables are recycled.",
  ],
  "castle-rock": [
    "Pickups start at [[min]].",
    "Same-day and next-day appointments often available.",
    "Free photo quotes, or a [free instant estimate](/instant-estimate).",
    "Usable items are donated, and recyclables are recycled.",
  ],
};
