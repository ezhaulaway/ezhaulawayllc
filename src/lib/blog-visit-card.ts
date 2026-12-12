// Removes the generic "Visit EZ Haulaway" template card from imported blog HTML.
// Other data-blg-cta blocks stay, and every other word of the post stays.
// Separate from link cleanup so the two render/sync steps can merge without sharing a function.

function tagEnd(html: string, start: number): number {
  let quote = "";
  for (let i = start; i < html.length; i++) {
    const char = html[i] ?? "";
    if (quote) {
      if (char === quote) quote = "";
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === ">") return i;
  }
  return -1;
}

function isDivOpen(html: string, index: number): boolean {
  return html.startsWith("<div", index) && !/[a-z0-9]/i.test(html[index + 4] ?? "");
}

/** End index (exclusive) of the <div> that starts at `start`, or -1. */
function balancedDivEnd(html: string, start: number): number {
  let depth = 0;
  let i = start;
  while (i < html.length) {
    if (isDivOpen(html, i)) {
      const close = tagEnd(html, i);
      if (close === -1) return -1;
      depth++;
      i = close + 1;
      continue;
    }
    if (html.startsWith("</div", i) && !/[a-z0-9]/i.test(html[i + 5] ?? "")) {
      const close = tagEnd(html, i);
      if (close === -1) return -1;
      depth--;
      i = close + 1;
      if (depth === 0) return i;
      continue;
    }
    i++;
  }
  return -1;
}

/** The card's button says "Visit EZ Haulaway". A button that only says "Visit" is a different card. */
function isVisitEzHaulawayCard(block: string): boolean {
  return /<a\b[^>]*>\s*Visit EZ Haulaway\s*</.test(block);
}

/** Drops each Visit EZ Haulaway card block. Anything that is not that card is copied through. */
export function removeVisitEzHaulawayCard(html: string): string {
  const marker = /<div\b[^>]*\bdata-blg-cta\b/gi;
  let out = "";
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = marker.exec(html))) {
    const start = match.index;
    if (start < cursor) continue;
    const end = balancedDivEnd(html, start);
    if (end === -1) break;
    const block = html.slice(start, end);
    if (!isVisitEzHaulawayCard(block)) {
      marker.lastIndex = start + 1;
      continue;
    }
    out += html.slice(cursor, start);
    cursor = end;
    marker.lastIndex = end;
  }
  out += html.slice(cursor);
  return out;
}
