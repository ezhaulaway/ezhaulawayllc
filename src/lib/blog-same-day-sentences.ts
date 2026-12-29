/**
 * Exact sentence edits for imported posts. Each replacement is a full phrase
 * from the stored article, so competitor, city, and national lines stay as written.
 */
const SENTENCES: Array<[string, string]> = [
  [
    'id="can-you-do-it-the-same-day"',
    'id="how-soon-can-you-haul-the-dirt"',
  ],
  ["Can you do it the same day?", "How soon can you haul the dirt?"],
  [
    "If you need same-day service, say so when you send the photo.",
    "If you need an early opening, say so when you send the photo.",
  ],
  [
    'id="do-you-offer-same-day-hot-tub-removal"',
    'id="how-soon-can-you-remove-a-hot-tub"',
  ],
  ["Do you offer same-day hot tub removal?", "How soon can you remove a hot tub?"],
  [
    "mention that you need same-day service.",
    "mention the date you need.",
  ],
  [
    "what property managers should line up before a same-day pickup.",
    "what property managers should line up before the pickup.",
  ],
  [
    "Order a same-day slot early.",
    "Ask for the next open time early.",
  ],
  [
    "We do offer same-day service when our schedule allows, so text us with photos if you’re in a pinch.",
    "Call or text with photos and we will tell you the next time that works.",
  ],
  ['href="#same-day-and-fast-pickup"', 'href="#scheduling-and-pickup"'],
  ['id="same-day-and-fast-pickup"', 'id="scheduling-and-pickup"'],
  ["Same-day and fast pickup", "Scheduling and pickup"],
  [
    "If you need same-day service, say so in your first message so we can check the schedule right away.",
    "If you need an early opening, say so in your first message so we can check the schedule.",
  ],
  [
    "Same-day service is possible when we have room in the schedule, and we handle many requests from residents who need it.",
    "Call or text and we will tell you the next open time.",
  ],
  [
    "Same-day pickups depend on the crew schedule.",
    "Pickup timing depends on the crew schedule.",
  ],
  [
    "Same-day and next-day slots depend on the crew’s schedule, so ask when you send the photo.",
    "Call or text when you send the photo, and we will tell you the next open time.",
  ],
];

export function rewriteImportedSameDaySentences(value: string): string {
  let out = value;
  for (const [from, to] of SENTENCES) out = out.split(from).join(to);
  return out;
}
