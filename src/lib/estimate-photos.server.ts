// Saves the instant estimator's photos in the private quote-photos bucket so
// the crew feed can hand the EZ Crew app signed links to them. Never throws:
// a photo that fails to save must not cost the customer their estimate.
import { decodeEstimatePhoto, estimatePhotoPath } from "./estimate-photos";

type Admin = (typeof import("@/integrations/supabase/client.server"))["supabaseAdmin"];

export async function saveEstimatePhotos(admin: Admin, eventId: string, images: string[]): Promise<string[]> {
  const paths: string[] = [];
  for (let n = 0; n < images.length; n++) {
    const photo = decodeEstimatePhoto(images[n]!);
    if (!photo) continue;
    const path = estimatePhotoPath(eventId, n, photo.type);
    try {
      const { error } = await admin.storage
        .from("quote-photos")
        .upload(path, photo.bytes, { contentType: photo.type, upsert: true });
      if (error) {
        console.error("estimate photo upload error", error.message);
        continue;
      }
      paths.push(path);
    } catch (e) {
      console.error("estimate photo upload failed", e);
    }
  }
  if (paths.length) {
    try {
      const { error } = await admin.from("estimate_events").update({ photo_paths: paths }).eq("id", eventId);
      if (error) console.error("estimate photo paths save error", error.message);
    } catch (e) {
      console.error("estimate photo paths save failed", e);
    }
  }
  return paths;
}
