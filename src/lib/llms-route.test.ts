import { afterEach, describe, expect, it, vi } from "vitest";
import { SNAPSHOT_GUIDE } from "@/lib/price-guide";

describe("/llms.txt handlers", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
    vi.restoreAllMocks();
  });

  it("returns GET and HEAD successfully and falls back when the pricing fetch fails", async () => {
    vi.stubGlobal(
      "fetch",
      () => Promise.reject(new Error("pricing feed unavailable")),
    );
    const { Route } = await import("@/routes/llms[.]txt");
    const handlers = Route.options.server?.handlers as {
      GET: () => Promise<Response>;
      HEAD: () => Promise<Response>;
    };
    const get = await handlers.GET();
    expect(get.status).toBe(200);
    expect(get.headers.get("Content-Type")).toContain("text/plain");
    const body = await get.text();
    expect(body).toContain("# EZ Haulaway");
    expect(body).toContain(`Price guide version: ${SNAPSHOT_GUIDE.version}`);
    expect(body).not.toContain("$120 minimum");
    expect(body).not.toContain("$225");
    expect(body).toContain("$150 minimum");
    expect(body).toContain("$60 per cubic yard");
    expect(body).toContain(
      "Heavy materials (concrete, asphalt, plaster, dirt, rock, tile, shingles): $100 per cubic yard",
    );
    expect(body).toContain("Wood, flooring, and siding: $80 per cubic yard");
    expect(body).toContain(
      "The $150 minimum is the floor for every load, so 1 cubic yard of heavy material is $150 and 2 cubic yards is $200",
    );
    expect(body).not.toContain("2 cubic yard minimum");
    expect(body).toContain("Mattress — twin / twin XL: $150");
    expect(body).toContain("Mattress — king / cal king: $200");
    expect(body).toContain("Box spring add-on: $75");
    expect(body).toContain("Full-size fridge, freezer, or AC picked up by itself: $200, Freon included");
    expect(body).toContain("Fridge / Freezer (full size): $200");
    expect(body).toContain("AC unit: $200");
    expect(body).not.toContain("Mattress: call or text for a quote");
    expect(body).not.toContain("Box spring: call or text for a quote");
    expect(body).not.toMatch(/Mattress: \$150/);
    expect(body).not.toContain("Couch small (2-3 seat)");
    expect(body).not.toContain("Sleeper Couch: $250");
    expect(body).not.toContain("Sectional couch large");
    expect(body).toContain("Couches, sofas, and sectionals: priced by volume at $60 per cubic yard");
    expect(body).toContain("Sleeper couch add-on (each): $100");

    const head = await handlers.HEAD();
    expect(head.status).toBe(200);
    expect(head.headers.get("Content-Type")).toContain("text/plain");
    expect(await head.text()).toBe("");
  });
});
