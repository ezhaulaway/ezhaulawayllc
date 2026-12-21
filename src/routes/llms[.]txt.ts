import { createFileRoute } from "@tanstack/react-router";
import { buildLlmsText } from "@/lib/llms-text";
import { SNAPSHOT_GUIDE } from "@/lib/price-guide";
import { loadPriceGuide } from "@/lib/pricing.functions";

const LLMS_HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "public, max-age=300",
};

async function llmsGuide() {
  try {
    return await loadPriceGuide(250);
  } catch {
    return SNAPSHOT_GUIDE;
  }
}

/** Live public facts. One EZ Crew guide fills every price in the response. */
export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: async () => {
        const guide = await llmsGuide();
        return new Response(buildLlmsText(guide), { headers: LLMS_HEADERS });
      },
      HEAD: async () => new Response(null, { status: 200, headers: LLMS_HEADERS }),
    },
  },
});
