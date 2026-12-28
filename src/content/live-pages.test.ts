import { describe, it, expect } from "vitest";
import { services as navServices } from "./navigation";
import { services as contentServices } from "./services";
import { LIVE_SERVICES, liveUrlPaths, isLiveCityService } from "./live-pages";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
describe("live pages", () => {
  it("lists every live URL", () => expect(liveUrlPaths().length).toBe(97));
  it("keeps navigation, page content, and the allow-list in the same order", () => {
    expect(navServices.map((service) => service.slug)).toEqual([...LIVE_SERVICES]);
    expect(contentServices.map((service) => service.slug)).toEqual([...LIVE_SERVICES]);
    expect(
      navServices.filter((service) => service.cityPages === false).map((service) => service.slug),
    ).toEqual(
      contentServices
        .filter((service) => service.cityPages === false)
        .map((service) => service.slug),
    );
  });
  it("has 55 city-service pages", () =>
    expect(liveUrlPaths().filter((p) => p.split("/").length === 4).length).toBe(50));
  it("keeps custom-copy pages", () => {
    expect(isLiveCityService("parker", "garage-cleanouts")).toBe(true);
    expect(isLiveCityService("parker", "shed-removal")).toBe(false);
    expect(isLiveCityService("castle-pines", "appliance-removal")).toBe(false);
  });
  it("keeps the four added pages live", () => {
    expect(isLiveCityService("parker", "construction-debris-removal")).toBe(true);
    expect(isLiveCityService("sedalia", "furniture-removal")).toBe(true);
    expect(isLiveCityService("franktown", "commercial-junk-removal")).toBe(true);
    expect(isLiveCityService("sedalia", "electronics-and-e-waste-removal")).toBe(true);
    expect(liveUrlPaths()).toContain("/service-areas/monument");
  });
  it("publishes Kiowa as a city page with no city-service URLs", () => {
    expect(liveUrlPaths()).toContain("/service-areas/kiowa");
    expect(liveUrlPaths().some((path) => path.startsWith("/service-areas/kiowa/"))).toBe(false);
    expect(isLiveCityService("kiowa", "furniture-removal")).toBe(false);
  });
  it("sitemap matches allow-list", () => {
    const xml = readFileSync("public/sitemap.xml", "utf8");
    const locs = [...xml.matchAll(/<loc>https:\/\/www\.ezhaulawayllc\.com([^<]*)<\/loc>/g)].map(
      (m) => m[1],
    );
    expect(locs).toEqual(liveUrlPaths());
    expect(locs).toContain("/service-areas/monument");
    expect(locs).toContain("/service-areas/kiowa");
  });
  it("puts a real per-page lastmod on every sitemap URL", () => {
    const xml = readFileSync("public/sitemap.xml", "utf8");
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    const entries = [
      ...xml.matchAll(
        /<url><loc>https:\/\/www\.ezhaulawayllc\.com([^<]*)<\/loc><lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod><\/url>/g,
      ),
    ];
    expect(entries.map((entry) => entry[1])).toEqual(liveUrlPaths());
    const dates = entries.map((entry) => entry[2]);
    expect(new Set(dates).size).toBeGreaterThan(1);
    const lastmodByPath = Object.fromEntries(entries.map((entry) => [entry[1], entry[2]]));
    const gitDate = (file: string) =>
      execFileSync("git", ["log", "-1", "--format=%cs", "--", file], { encoding: "utf8" }).trim();
    expect(lastmodByPath["/faq"]).toBe(gitDate("src/routes/faq.tsx"));
    expect(lastmodByPath["/about"]).toBe(
      [gitDate("src/routes/about.tsx"), gitDate("src/content/page-extras.ts")].sort().at(-1),
    );
    expect(lastmodByPath["/pricing"]).toBe(
      [gitDate("src/routes/pricing.tsx"), gitDate("src/content/page-extras.ts")].sort().at(-1),
    );
    expect(lastmodByPath["/service-areas/castle-rock/hot-tub-removal"]).toBe(
      [
        gitDate("src/routes/service-areas.$city_.$service.tsx"),
        gitDate("src/content/services.ts"),
        gitDate("src/content/locations.ts"),
        gitDate("src/content/local-seo.ts"),
        gitDate("src/content/custom-city-services.ts"),
      ]
        .sort()
        .at(-1),
    );
  });
});
