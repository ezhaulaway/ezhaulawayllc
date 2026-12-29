import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { rewriteSameDayCopy } from "@/lib/blog-html";

const ROOTS = ["src/content", "src/routes", "src/components", "src/lib/llms-text.ts"];
const PROMISE = /same[- ]day|within hours|leave today|come today|pickup today/i;

function filesUnder(path: string): string[] {
  const stat = statSync(path);
  if (stat.isFile()) return [path];
  return readdirSync(path).flatMap((name) => filesUnder(join(path, name)));
}

describe("same-day promise wording", () => {
  it("does not offer or promise same-day pickup in public content", () => {
    const hits: string[] = [];
    for (const root of ROOTS) {
      for (const file of filesUnder(root)) {
        if (!/\.(ts|tsx)$/.test(file) || file.endsWith(".test.ts") || file.endsWith(".test.tsx")) continue;
        const lines = readFileSync(file, "utf8").split("\n");
        lines.forEach((line, index) => {
          const trimmed = line.trim();
          if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) return;
          if (PROMISE.test(line)) hits.push(`${file}:${index + 1}: ${trimmed}`);
        });
      }
    }
    expect(hits).toEqual([]);
  });

  it("rewrites imported same-day promises and leaves a competitor fee line alone", () => {
    expect(rewriteSameDayCopy("<p>We offer same-day pickup when the trailer is free.</p>")).toBe(
      "<p>We offer the next open time when the trailer is free.</p>",
    );
    expect(rewriteSameDayCopy("<p>A same-day fee may apply.</p>")).toBe("<p>A same-day fee may apply.</p>");
  });
});
