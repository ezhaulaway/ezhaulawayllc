// Regenerates public/sitemap.xml from src/content/live-pages.ts: bun scripts/build-sitemap.ts
// Each <lastmod> is the newest git commit date (YYYY-MM-DD) of that page's source files.
// If those source files are unchanged, the committed lastmod is kept so a later
// squash merge does not rewrite every date to the merge day.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { liveUrlPaths } from "../src/content/live-pages";

const BASE = "https://www.ezhaulawayllc.com";
const MANIFEST_PATH = "src/content/sitemap-lastmod.json";

const TOP_LEVEL_SOURCES: Record<string, string[]> = {
  "/": [
    "src/routes/index.tsx",
    "src/components/home-page.tsx",
    "src/content/home-faqs.ts",
    "src/content/page-extras.ts",
  ],
  "/instant-estimate": ["src/routes/instant-estimate.tsx"],
  "/what-we-take": ["src/routes/what-we-take.tsx", "src/content/page-extras.ts"],
  "/how-it-works": ["src/routes/how-it-works.tsx", "src/content/page-extras.ts"],
  "/pricing": ["src/routes/pricing.tsx", "src/content/page-extras.ts"],
  "/service-areas": [
    "src/routes/service-areas.index.tsx",
    "src/content/page-extras.ts",
    "src/content/service-areas.ts",
  ],
  "/about": ["src/routes/about.tsx", "src/content/page-extras.ts"],
  "/contact": ["src/routes/contact.tsx"],
  "/faq": ["src/routes/faq.tsx"],
  "/privacy-policy": ["src/routes/privacy-policy.tsx"],
};

const SERVICE_CONTENT_FILES = [
  "src/content/services.ts",
  "src/content/service-extras.ts",
  "src/content/specialty-services.ts",
  "src/content/demolition-services.ts",
  "src/content/landscape-services.ts",
  "src/content/property-services.ts",
  "src/content/wood-pallet-removal.ts",
];

const CITY_CONTENT_FILES = [
  "src/content/locations.ts",
  "src/content/city-faqs.ts",
  "src/content/city-angles.ts",
  "src/content/city-highlights.ts",
  "src/content/local-seo.ts",
  "src/content/location-images.ts",
];

type LastmodRecord = { lastmod: string; hash: string };
type LastmodManifest = Record<string, LastmodRecord>;

const gitDateCache = new Map<string, string>();
const fileTextCache = new Map<string, string>();

function fileText(file: string): string {
  const cached = fileTextCache.get(file);
  if (cached != null) return cached;
  if (!existsSync(file)) throw new Error(`Sitemap source file is missing: ${file}`);
  const text = readFileSync(file, "utf8");
  fileTextCache.set(file, text);
  return text;
}

function gitCommitDate(file: string): string {
  const cached = gitDateCache.get(file);
  if (cached) return cached;
  if (!existsSync(file)) throw new Error(`Sitemap source file is missing: ${file}`);
  const date = execFileSync("git", ["log", "-1", "--format=%cs", "--", file], {
    encoding: "utf8",
  }).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`No git commit date for ${file}`);
  }
  gitDateCache.set(file, date);
  return date;
}

function newestDate(files: string[]): string {
  const dates = files.map(gitCommitDate).sort();
  const newest = dates.at(-1);
  if (!newest) throw new Error(`No source files for lastmod: ${files.join(", ")}`);
  return newest;
}

function fileMentions(file: string, needle: string): boolean {
  return existsSync(file) && fileText(file).includes(needle);
}

function serviceSources(slug: string): string[] {
  const files = ["src/routes/services.$slug.tsx"];
  for (const file of SERVICE_CONTENT_FILES) {
    if (fileMentions(file, `"${slug}"`) || fileMentions(file, `slug: "${slug}"`)) files.push(file);
  }
  return files;
}

function citySources(): string[] {
  return ["src/routes/service-areas.$city.tsx", ...CITY_CONTENT_FILES];
}

function cityServiceSources(city: string, service: string): string[] {
  const files = [
    "src/routes/service-areas.$city_.$service.tsx",
    "src/content/services.ts",
    "src/content/locations.ts",
    "src/content/local-seo.ts",
  ];
  if (fileMentions("src/content/custom-city-services.ts", `"${city}/${service}"`)) {
    files.push("src/content/custom-city-services.ts");
  }
  if (city === "parker" && fileMentions("src/content/parker-neighborhoods.ts", service)) {
    files.push("src/content/parker-neighborhoods.ts");
  }
  return files;
}

export function sourceFilesForPath(path: string): string[] {
  const top = TOP_LEVEL_SOURCES[path];
  if (top) return top;
  const service = /^\/services\/([^/]+)$/.exec(path);
  if (service?.[1]) return serviceSources(service[1]);
  const city = /^\/service-areas\/([^/]+)$/.exec(path);
  if (city?.[1]) return citySources();
  const cityService = /^\/service-areas\/([^/]+)\/([^/]+)$/.exec(path);
  if (cityService?.[1] && cityService[2]) return cityServiceSources(cityService[1], cityService[2]);
  throw new Error(`No sitemap source mapping for ${path}`);
}

export function sourceHashForPath(path: string): string {
  const hash = createHash("sha256");
  for (const file of sourceFilesForPath(path).slice().sort()) {
    hash.update(file);
    hash.update("\0");
    hash.update(fileText(file));
    hash.update("\0");
  }
  return hash.digest("hex");
}

function readManifest(): LastmodManifest {
  if (!existsSync(MANIFEST_PATH)) return {};
  return JSON.parse(readFileSync(MANIFEST_PATH, "utf8")) as LastmodManifest;
}

export function lastmodForPath(path: string, manifest: LastmodManifest = readManifest()): string {
  const hash = sourceHashForPath(path);
  const previous = manifest[path];
  if (previous && previous.hash === hash && /^\d{4}-\d{2}-\d{2}$/.test(previous.lastmod)) {
    return previous.lastmod;
  }
  return newestDate(sourceFilesForPath(path));
}

if (import.meta.main) {
  const previous = readManifest();
  const nextManifest: LastmodManifest = {};
  const body = liveUrlPaths()
    .map((path) => {
      const lastmod = lastmodForPath(path, previous);
      nextManifest[path] = { lastmod, hash: sourceHashForPath(path) };
      return `  <url><loc>${BASE}${path}</loc><lastmod>${lastmod}</lastmod></url>`;
    })
    .join("\n");
  writeFileSync(
    "public/sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
  );
  writeFileSync(MANIFEST_PATH, `${JSON.stringify(nextManifest, null, 2)}\n`);
  console.log(liveUrlPaths().length, "URLs");
}
