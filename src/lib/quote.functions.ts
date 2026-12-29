import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { isReachablePhone } from "@/lib/phone";

/** Uuid folder, one file, image extension. Stricter than the bucket policy on the file name itself. */
export const QUOTE_PHOTO_PATH =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[A-Za-z0-9_-]{1,60}\.(?:jpe?g|png|webp|heic|heif|gif)$/;

const quoteSchema = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z
    .string()
    .trim()
    .min(1)
    .max(30)
    .refine(isReachablePhone, "Please add a phone number we can reach you at."),
  location: z.string().trim().min(1).max(100),
  details: z.string().trim().min(1).max(2000),
  // Paths are created by our form as <uuid folder>/<index>-<safe file name>; anything else is refused
  // so a caller cannot point the office alert at files they did not upload in this request.
  photoPaths: z
    .array(z.string().max(120).regex(QUOTE_PHOTO_PATH))
    .max(10)
    .default([])
    .refine((paths) => new Set(paths.map((p) => p.split("/")[0])).size <= 1, "Photos must share one folder"),
  // Hidden field real visitors never see or fill in. Bots that fill every field are dropped.
  website: z.string().max(200).optional(),
});

export type QuoteInput = z.infer<typeof quoteSchema>;

function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}

function createSupabaseFetch(key: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }
    if (isNewSupabaseApiKey(key) && headers.get("Authorization") === `Bearer ${key}`) {
      headers.delete("Authorization");
    }
    headers.set("apikey", key);
    return fetch(input, { ...init, headers });
  };
}

export const submitQuoteRequest = createServerFn({ method: "POST" })
  .validator((data: unknown) => quoteSchema.parse(data))
  .handler(async ({ data }) => {
    if (data.website) return { success: true };

    const { allowRequest, QUOTE_RULE } = await import("@/lib/abuse-guard.server");
    if (!(await allowRequest(QUOTE_RULE))) {
      throw new Error("Too many requests. Please call or text us.");
    }

    const { createClient } = await import("@supabase/supabase-js");

    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) {
      throw new Error("Backend is not configured");
    }

    const supabasePublic = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
      global: { fetch: createSupabaseFetch(key) },
    });

    const quoteId = crypto.randomUUID();

    const { error } = await supabasePublic.from("quote_requests" as any).insert({
      id: quoteId,
      name: data.name,
      phone: data.phone,
      location: data.location,
      details: data.details,
      photo_paths: data.photoPaths,
      status: "new",
    } as any);

    if (error) {
      console.error("quote insert error", error);
      throw new Error("Could not save your request. Please call or text us.");
    }

    // Notify the office. A failed alert must never fail the customer's request.
    try {
      let photoUrls: string[] = [];
      if (data.photoPaths.length > 0) {
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data: signed } = await supabaseAdmin.storage
            .from("quote-photos")
            .createSignedUrls(data.photoPaths, 60 * 60 * 24 * 14);
          photoUrls = (signed ?? [])
            .map((s) => s.signedUrl)
            .filter((u): u is string => Boolean(u));
        } catch (signErr) {
          console.error("quote photo signing failed", signErr);
        }
      }
      const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
      await sendTemplateEmail("new-quote-request", "", {
        templateData: {
          name: data.name,
          phone: data.phone,
          location: data.location,
          details: data.details,
          photoCount: data.photoPaths.length,
          photoUrls,
          submittedAt: new Date().toLocaleString("en-US", {
            timeZone: "America/Denver",
            dateStyle: "medium",
            timeStyle: "short",
          }),
        },
        idempotencyKey: `new-quote-request-${quoteId}`,
      });
    } catch (emailError) {
      console.error("quote alert email failed", emailError);
    }

    return { success: true };
  });
