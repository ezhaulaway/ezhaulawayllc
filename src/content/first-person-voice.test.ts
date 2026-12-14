import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { locationBySlug } from "@/content/locations";
import { reviews } from "@/content/site";
import { BLOG_AUTHOR_NAME, BLOG_BYLINE } from "@/lib/blog-schema";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Third person about Ben in page copy. First person ("I'm Ben") and the name "Ben Herrera" do not match. */
const THIRD_PERSON =
  /\bBen (was|is|has|brings|spent|runs|started|met)\b|\bBen['’]s\b|\bHis first job\b|\bHe met Zoe\b|\b(owned|run) by Ben\b|\bMeet Ben\b|\bAbout Ben\b|\btalk to Ben\b|\breaches Ben\b|\bContact Ben\b|\bto Ben and\b|\bBen and Zoe\b|\bBen from EZ\b|\bBen, owner\b|\bBen of EZ\b|\bBen (loading|carrying|wheeling|sitting)\b/g;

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

describe("first-person voice", () => {
  it("keeps Ben's Parker story in his words", () => {
    const home = locationBySlug("parker")?.content?.find(
      (section) => section.heading === "Why Parker Is Home for Us",
    );
    expect(home?.paragraphs).toEqual([
      "Parker matters to me because I was born and raised here. My first job was at Mountain Man Nut & Fruit on Dransfeld, right in the middle of Parker, and I met my wife, Zoe, at the Starbucks off Parker and Lincoln. I love this town and the people in it, and I enjoy serving my community any way I can and meeting the awesome people who live here.",
    ]);
  });

  it("flags third-person Ben was / Ben is phrases in page copy", () => {
    const hits: string[] = [];
    for (const path of walk(SRC)) {
      const copy = pageCopy(readFileSync(path, "utf8"));
      for (const match of copy.matchAll(THIRD_PERSON)) {
        const line = copy.slice(0, match.index).split("\n").length;
        hits.push(`${path}:${line}: ${match[0]}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it("leaves the quoted review, the author name, and the byline alone", () => {
    expect(reviews[0]?.text).toContain("Ben and DJ");
    expect(BLOG_AUTHOR_NAME).toBe("Ben Herrera");
    expect(BLOG_BYLINE).toBe("By Ben Herrera, owner of EZ Haulaway");
  });
});
