// Instant-estimate photos, kept so the EZ Crew app can see and store them
// (Ben, Dec 1 2026). The browser already shrinks each photo to a 1024px JPEG
// data URL; these pure helpers turn one into bytes and name where it is saved.
// Saving happens in estimate-photos.server.ts. Tested.

export const ESTIMATE_PHOTO_FOLDER = "estimates";

const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/;
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/** Bytes and type of a photo the estimator sent, or null if it isn't one. */
export function decodeEstimatePhoto(dataUrl: string): { bytes: Uint8Array; type: string } | null {
  const m = DATA_URL.exec(dataUrl);
  if (!m) return null;
  const bin = atob(m[2]!);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.length ? { bytes, type: m[1]! } : null;
}

/** Storage path for an estimate's n-th photo, inside the quote-photos bucket. */
export function estimatePhotoPath(eventId: string, n: number, type: string): string {
  return `${ESTIMATE_PHOTO_FOLDER}/${eventId}/${n}.${EXT[type] ?? "jpg"}`;
}

/** True for paths this server wrote for an estimate, and nothing else. */
export function isEstimatePhotoPath(path: string): boolean {
  return /^estimates\/[0-9a-f-]{36}\/[0-9]{1,2}\.(?:jpg|png|webp)$/.test(path);
}
