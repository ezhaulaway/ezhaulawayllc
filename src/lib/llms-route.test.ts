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

    const head = await handlers.HEAD();
    expect(head.status).toBe(200);
    expect(head.headers.get("Content-Type")).toContain("text/plain");
    expect(await head.text()).toBe("");
  });
});
