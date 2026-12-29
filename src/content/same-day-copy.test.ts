import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { prepareBlogSource } from "@/lib/blog-source";
import { rewriteImportedSameDaySentences } from "@/lib/blog-same-day-sentences";
import { SNAPSHOT_GUIDE } from "@/lib/price-guide";

const ROOTS = ["src/content", "src/routes", "src/components", "src/lib/llms-text.ts"];
const PROMISE =
  /same[- ]day (pickup|service|removal|slots?|appointments?)|same[- ]day or next[- ]day|offer(?:s|ing)? same[- ]day|same day or next day|within hours of|leave today|come today|pickup today/i;

function filesUnder(path: string): string[] {
  const stat = statSync(path);
  if (stat.isFile()) return [path];
  return readdirSync(path).flatMap((name) => filesUnder(join(path, name)));
}

function envValue(name: string): string | undefined {
  const fromProcess = process.env[name];
  if (fromProcess) return fromProcess;
  try {
    const line = readFileSync(".env", "utf8")
      .split("\n")
      .find((entry) => entry.startsWith(`${name}=`));
    return line?.slice(name.length + 1).trim().replace(/^"|"$/g, "");
  } catch {
    return undefined;
  }
}

describe("same-day promise wording", () => {
  it("does not offer or promise same-day pickup in our own public copy", () => {
    const hits: string[] = [];
    for (const root of ROOTS) {
      for (const file of filesUnder(root)) {
        if (!/\.(ts|tsx)$/.test(file) || file.endsWith(".test.ts") || file.endsWith(".test.tsx")) continue;
        const lines = readFileSync(file, "utf8").split("\n");
        lines.forEach((line, index) => {
          const trimmed = line.trim();
          if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("* ")) return;
          if (PROMISE.test(line)) hits.push(`${file}:${index + 1}: ${trimmed}`);
        });
      }
    }
    expect(hits).toEqual([]);
  });

  it("rewrites our imported same-day sentences and leaves neutral lines alone", () => {
    const html = [
      "<p>Can you do it the same day?</p>",
      "<p>We do offer same-day service when our schedule allows, so text us with photos if you’re in a pinch.</p>",
      "<p>Same-day and next-day slots depend on the crew’s schedule, so ask when you send the photo.</p>",
      "<p>it happens every nine weeks on the same day as your regular trash and recycling collection.</p>",
      "<p>the removal itself is often done within hours of the crew arriving.</p>",
      "<p>Send a photo today and we will give you a price you can say yes to.</p>",
      "<p>same-day junk removal adds an average of $80 to $400 to a typical job</p>",
      '<a href="https://junkpro.cc/junk-removal-fees-surge-80-400-for-same-day-service">same-day fee</a>',
    ].join("");
    const out = rewriteImportedSameDaySentences(html);
    expect(out).toContain("How soon can you haul the dirt?");
    expect(out).toContain("Call or text with photos and we will tell you the next time that works.");
    expect(out).toContain("Call or text when you send the photo, and we will tell you the next open time.");
    expect(out).toContain("on the same day as your regular trash");
    expect(out).toContain("within hours of the crew arriving");
    expect(out).toContain("Send a photo today");
    expect(out).toContain("same-day junk removal adds an average of $80 to $400");
    expect(out).toContain("for-same-day-service");
    expect(out).not.toContain("the scheduled day");
    expect(out).not.toContain("the the");
  });

  it("checks rendered imported posts after the blog rewrite", async () => {
    const url = envValue("SUPABASE_URL");
    const key = envValue("SUPABASE_PUBLISHABLE_KEY");
    if (!url || !key) return;
    const response = await fetch(
      `${url.replace(/\/$/, "")}/rest/v1/blg_articles?select=slug,title,meta_description,content_html,faq_json_ld,json_ld`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` } },
    );
    expect(response.ok).toBe(true);
    const rows = (await response.json()) as Array<{
      slug: string;
      title: string;
      meta_description: string | null;
      content_html: string | null;
      faq_json_ld: unknown;
      json_ld: unknown;
    }>;
    const ours =
      /we (do )?offer same[- ]day|need same[- ]day service|same[- ]day pickup|same[- ]day slot|same[- ]day and (fast pickup|next-day)|can you do it the same day|same[- ]day pickups depend|do you offer same[- ]day/i;
    for (const row of rows) {
      const prepared = prepareBlogSource(
        {
          meta_description: row.meta_description,
          content_html: row.content_html,
          json_ld: row.json_ld,
          faq_json_ld: row.faq_json_ld,
          faqs: null,
        },
        SNAPSHOT_GUIDE,
      );
      const rendered = [
        prepared.meta_description ?? "",
        prepared.content_html ?? "",
        JSON.stringify(prepared.faq_json_ld ?? ""),
        JSON.stringify(prepared.json_ld ?? ""),
      ].join("\n");
      expect(rendered, row.slug).not.toMatch(/the the scheduled day|the scheduled day/);
      expect(rendered, row.slug).not.toMatch(ours);
    }
    const furniture = rows.find((row) => row.slug === "furniture-disposal-denver");
    const preparedFurniture = prepareBlogSource(
      {
        meta_description: furniture?.meta_description ?? null,
        content_html: furniture?.content_html ?? null,
        json_ld: furniture?.json_ld ?? null,
        faq_json_ld: furniture?.faq_json_ld ?? null,
        faqs: null,
      },
      SNAPSHOT_GUIDE,
    );
    expect(preparedFurniture.content_html).toContain(
      "on the same day as your regular trash and recycling collection",
    );
    const hotTub = rows.find((row) => row.slug === "hot-tub-removal-cost");
    const preparedHotTub = prepareBlogSource(
      {
        meta_description: hotTub?.meta_description ?? null,
        content_html: hotTub?.content_html ?? null,
        json_ld: hotTub?.json_ld ?? null,
        faq_json_ld: hotTub?.faq_json_ld ?? null,
        faqs: null,
      },
      SNAPSHOT_GUIDE,
    );
    expect(preparedHotTub.content_html).toContain("within hours of the crew arriving");
  });
});
