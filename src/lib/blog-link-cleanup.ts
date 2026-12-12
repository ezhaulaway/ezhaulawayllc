// Link-target cleanup for imported blog HTML. Titles, slugs, and visible wording stay.
// The Visit EZ Haulaway card is removed by removeVisitEzHaulawayCard after this step.
// Checked with curl -sI on Dec 10, 2026. Internal destinations are the Location headers.

const CREDIT_PARAGRAPH =
  /\s*<p>\s*<a\b[^>]*\bhref\s*=\s*(?:"https?:\/\/(?:www\.)?babylovegrowth\.ai\/?"|'https?:\/\/(?:www\.)?babylovegrowth\.ai\/?')[^>]*>[\s\S]*?<\/a>\s*<\/p>/gi;
const CREDIT_ANCHOR =
  /<a\b[^>]*\bhref\s*=\s*(?:"https?:\/\/(?:www\.)?babylovegrowth\.ai[^"']*"|'https?:\/\/(?:www\.)?babylovegrowth\.ai[^']*')[^>]*>[\s\S]*?<\/a>/gi;

/** Old path (no trailing slash) → final path. curl -sI Location, then a 200. */
const INTERNAL_REDIRECTS: Record<string, string> = {
  "/service-areas/aurora/deck-and-fence-removal": "/service-areas/aurora/deck-removal",
  "/service-areas/castle-pines/garage-cleanouts": "/services/garage-cleanouts",
  "/service-areas/castle-rock/construction-debris-removal": "/services/construction-debris-removal",
  "/service-areas/castle-rock/deck-and-fence-removal": "/services/deck-removal",
  "/service-areas/castle-rock/yard-and-landscaping-debris": "/services/yard-and-landscaping-debris",
  "/service-areas/denver/commercial-junk-removal": "/services/commercial-junk-removal",
  "/service-areas/denver/construction-debris-removal": "/services/construction-debris-removal",
  "/service-areas/denver/electronics-and-e-waste-removal": "/services/electronics-and-e-waste-removal",
  "/service-areas/franktown/yard-and-landscaping-debris": "/services/yard-and-landscaping-debris",
  "/service-areas/highlands-ranch/construction-debris-removal": "/services/construction-debris-removal",
  "/service-areas/highlands-ranch/deck-and-fence-removal": "/services/deck-removal",
  "/service-areas/highlands-ranch/yard-and-landscaping-debris": "/services/yard-and-landscaping-debris",
  "/service-areas/littleton/construction-debris-removal": "/services/construction-debris-removal",
  "/service-areas/lone-tree/deck-and-fence-removal": "/services/deck-removal",
  "/service-areas/parker/deck-and-fence-removal": "/services/deck-removal",
  "/service-areas/parker/mattress-and-bulky-item-removal": "/services/mattress-and-bulky-item-removal",
  "/services/apartment-make-ready-haul-off": "/services/rental-cleanout-and-make-ready",
  "/services/deck-and-fence-removal": "/services/deck-removal",
};

/** Exact href → final URL. curl -sI Location, then a 200. */
const EXTERNAL_REDIRECTS: Record<string, string> = {
  "https://libertysafe.com/blogs/the-vault/decommissioning-old-safes-safe-removal-and-disposal-best-practices":
    "https://libertysafe.com/blogs/safe-keeping/decommissioning-old-safes-safe-removal-and-disposal-best-practices",
  "https://www.denvergov.org/files/assets/public/v/5/community-planning-and-development/documents/ds/other-forms-and-guides/residential-permitting-guide.pdf":
    "https://www.denvergov.org/files/assets/public/v/8/community-planning-and-development/documents/ds/other-forms-and-guides/residential-permitting-guide.pdf",
  "https://goodwillcolorado.org/donations/material-donations/":
    "https://goodwillcolorado.org/material-donations/",
  "https://goodwillcolorado.org/donations/material-donations":
    "https://goodwillcolorado.org/material-donations/",
  "https://www.douglas.co.us/building-division/permits/demolition-permit/":
    "https://www.douglasco.gov/building-division/permits/demolition-permit/",
  "https://www.douglas.co.us/building-division/permits/demolition-permit":
    "https://www.douglasco.gov/building-division/permits/demolition-permit/",
  "https://zerowaste.dc.gov/page/what-goes-where": "https://zerowaste.dc.gov/what-goes-where",
  "https://vanschiecleaningservices.nl/verhuis-schoonmaak":
    "https://vanschiecleaningservices.nl/verhuisschoonmaak/",
  "https://vanschiecleaningservices.nl/verhuis-schoonmaak/":
    "https://vanschiecleaningservices.nl/verhuisschoonmaak/",
  "https://shipshapemoving.com/tips-and-tricks": "https://shipshapemoving.com/tips-and-tricks/",
  "https://shipshapemoving.com/services/home-movers": "https://shipshapemoving.com/services/home-movers/",
  "https://www.cambridgema.gov/Services/FurnitureApplianceLargeItemDisposal#!rc-cpage=252959":
    "https://www.cambridgema.gov/services/furnitureappliancelargeitemdisposal",
  "https://blog.polusacquisitionsgroup.com/blog/hoarder-house-sale":
    "https://polusacquisitionsgroup.com/blog/hoarder-house-sale",
};

/** Other junk-removal or hauling companies. Every link to these hosts is dropped. */
const UNWRAP_HOSTS = new Set([
  "junkpro.cc",
  "denverjunksolutions.com",
  "aandeconstructionutah.com",
]);

const LATESTCOST_DEAD = "/deck-demolition-cost-pricing-demolition-projects";

function decodeHref(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function encodeHref(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function barePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}

function withCanonicalHost(url: string): string {
  return url.replace(
    /^(https?:\/\/)ezhaulawayllc\.com(?=\/|$)/i,
    "$1www.ezhaulawayllc.com",
  );
}

function retarget(decoded: string): string | null {
  if (shouldUnwrap(decoded)) return null;
  const external = EXTERNAL_REDIRECTS[decoded];
  if (external) return external;
  if (decoded.startsWith("/")) {
    const dest = INTERNAL_REDIRECTS[barePath(decoded.split(/[?#]/)[0] ?? decoded)];
    if (!dest) return decoded;
    const rest = decoded.slice((decoded.split(/[?#]/)[0] ?? decoded).length);
    return dest + rest;
  }
  let next = withCanonicalHost(decoded);
  try {
    const url = new URL(next);
    if (url.hostname === "www.ezhaulawayllc.com") {
      const dest = INTERNAL_REDIRECTS[barePath(url.pathname)];
      if (dest) {
        next = `${url.protocol}//${url.host}${dest}${url.search}${url.hash}`;
      }
    }
  } catch {
    return next;
  }
  return EXTERNAL_REDIRECTS[next] ?? next;
}

function shouldUnwrap(url: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
  if (UNWRAP_HOSTS.has(host)) return true;
  return host === "latestcost.com" && barePath(parsed.pathname) === LATESTCOST_DEAD;
}

function rewriteAnchors(html: string): string {
  return html.replace(/<a\b([^>]*?)>([\s\S]*?)<\/a>/gi, (full, attrs: string, inner: string) => {
    const href = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    if (!href) return full;
    const raw = href[1] ?? href[2] ?? "";
    const quote = href[1] != null ? '"' : "'";
    const decoded = decodeHref(raw);
    const next = retarget(decoded);
    if (next == null) return inner;
    if (next === decoded) return full;
    const value = quote === '"' ? encodeHref(next) : next.replace(/'/g, "&#39;");
    const nextAttrs = attrs.replace(href[0], `href=${quote}${value}${quote}`);
    return `<a${nextAttrs}>${inner}</a>`;
  });
}

/** Rewrites bare-domain and redirect hrefs, and drops credit, dead, and competitor links. */
export function cleanupBlogLinks(html: string): string {
  return rewriteAnchors(html.replace(CREDIT_PARAGRAPH, "").replace(CREDIT_ANCHOR, ""));
}
