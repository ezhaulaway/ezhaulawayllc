import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { locationBySlug } from "@/content/locations";
import { Route as AboutRoute } from "@/routes/about";
import { reviews } from "@/content/site";
import { BLOG_AUTHOR_NAME, BLOG_BYLINE } from "@/lib/blog-schema";
import { buildLlmsText } from "@/lib/llms-text";
import { SNAPSHOT_GUIDE } from "@/lib/price-guide";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Third person about Ben in page copy. First person ("I'm Ben") and the name "Ben Herrera" do not match. */
const THIRD_PERSON =
  /\bBen (was|is|has|brings|spent|runs|started|met)\b|\bBen['’]s\b|\bHis first job\b|\bHe met Zoe\b|\b(owned|run) by Ben\b|\bMeet Ben\b(?!\s+Herrera)|\bAbout Ben\b(?!\s+Herrera)|\btalk to Ben\b|\breaches Ben\b|\bContact Ben\b|\bto Ben and\b|\bBen and Zoe\b|\bBen from EZ\b|\bBen, owner\b|\bBen of EZ\b|\bBen (loading|carrying|wheeling|sitting)\b/g;

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(path);
  }
  return out;
}

/** Drop comments so internal notes ("Ben, Dec 1") are not treated as page copy. */
function pageCopy(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .filter((line) => !/^\s*\/\//.test(line))
    .map((line) => line.replace(/\s+\/\/.*$/, ""))
    .join("\n");
}

/** Alt text and llms.txt name Ben in plain facts. They are not spoken page copy. */
function voiceCopy(path: string, source: string): string | null {
  if (path.endsWith(`${join("lib", "llms-text.ts")}`)) return null;
  return pageCopy(source)
    .replace(/\balt\s*=\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g, "")
    .replace(/\balt\s*=\s*\{("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')\}/g, "")
    .replace(/"(?:Ben Herrera|Ben and Zoe)[^"]*"/g, "");
}

describe("first-person voice", () => {
  it("keeps Ben's Parker story in his words", () => {
    const home = locationBySlug("parker")?.content?.find(
      (section) => section.heading === "Why Parker Is Home for Us",
    );
    expect(home?.paragraphs).toEqual([
      "Parker matters to me because I was born and raised here. My first job was at Mountain Man Nut & Fruit on Dransfeldt, right in the middle of Parker, and I met my wife, Zoe, at the Starbucks off Parker and Lincoln. I love this town and the people in it, and I enjoy serving my community any way I can and meeting the awesome people who live here.",
    ]);
  });

  it("names Ben Herrera on the About title and meta", async () => {
    const headFn = AboutRoute.options.head;
    if (typeof headFn !== "function") throw new Error("about head is missing");
    const head = await headFn({ loaderData: undefined } as unknown as Parameters<typeof headFn>[0]);
    const title = head.meta?.find((item) => item && "title" in item && item.title)?.title ?? "";
    const description =
      head.meta?.find((item) => item && "name" in item && item.name === "description")?.content ?? "";
    expect(title).toBe("About EZ Haulaway — Meet Ben Herrera & Our Family Crew");
    expect(description).toBe(
      "I'm Ben Herrera. My wife Zoe and I run EZ Haulaway, a family-owned junk removal crew in Parker. See how we work, why we donate first, and what customers say.",
    );
    expect(title.length).toBeLessThanOrEqual(60);
    expect(description.length).toBeLessThanOrEqual(160);
  });

  it("flags third-person Ben was / Ben is phrases in page copy", () => {
    const hits: string[] = [];
    for (const path of walk(SRC)) {
      const copy = voiceCopy(path, readFileSync(path, "utf8"));
      if (copy == null) continue;
      for (const match of copy.matchAll(THIRD_PERSON)) {
        const line = copy.slice(0, match.index).split("\n").length;
        hits.push(`${path}:${line}: ${match[0]}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it("names Ben in photo alt text and states the owners as plain facts", () => {
    const alts = [
      "Ben Herrera, owner of EZ Haulaway, smiling in front of the red FX4 truck and black dump trailer in Parker, CO",
      "Ben Herrera, owner of EZ Haulaway, giving a thumbs up in front of the dump trailer at a jobsite",
      "Ben Herrera and his wife, Zoe, standing in front of their dump trailer and red pickup",
      "Ben Herrera, owner of EZ Haulaway, loading a cabinet into the EZ Haulaway dump trailer with a dolly",
      "Ben Herrera, owner of EZ Haulaway, stepping off the tailgate of the red Ford truck in Parker, CO",
      "Ben Herrera, owner of EZ Haulaway, carrying a bin of junk toward the black EZ Haulaway dump trailer",
      "Ben Herrera, owner of EZ Haulaway, loading boxes from a wagon into the EZ Haulaway dump trailer",
      "Ben Herrera and his wife, Zoe, sitting on the edge of a loaded EZ Haulaway dump trailer parked beside the red pickup",
      "Ben Herrera, owner of EZ Haulaway, carrying a box through a basement during a cleanout",
      'alt="Ben Herrera, owner of EZ Haulaway"',
      "Ben Herrera, owner of EZ Haulaway, loading a cabinet on a dolly into the black dump trailer",
      "Ben Herrera, owner of EZ Haulaway, wheeling a cabinet down a Parker driveway on a dolly",
      "Ben Herrera, owner of EZ Haulaway, standing with arms crossed in front of the black dump trailer",
    ];
    const sources = [
      "components/home-page.tsx",
      "routes/about.tsx",
      "routes/instant-estimate.tsx",
      "lib/blog-html.ts",
    ].map((file) => readFileSync(join(SRC, file), "utf8"));
    const combined = sources.join("\n");
    for (const alt of alts) expect(combined).toContain(alt);
    expect(combined).not.toMatch(/alt="Me\b|"Me,? |"Zoe and me\b/);
    expect(combined).not.toContain("Zoe Herrera");

    const llms = buildLlmsText(SNAPSHOT_GUIDE);
    expect(llms).toContain("- Owners: Ben Herrera and his wife, Zoe\n");
    expect(llms).not.toContain("Zoe Herrera");
    expect(llms).not.toContain("I'm Ben");
  });

  it("leaves the quoted review, the author name, and the byline alone", () => {
    expect(reviews[0]?.text).toContain("Ben and DJ");
    expect(BLOG_AUTHOR_NAME).toBe("Ben Herrera");
    expect(BLOG_BYLINE).toBe("By Ben Herrera, owner of EZ Haulaway");
  });
});
