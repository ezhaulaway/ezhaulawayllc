// Quote-form photos are saved as JPEG (Ben, Dec 1 2026: iPhone HEIC photos from the
// website only open on an iPhone, so the EZ Crew app on a computer, and EZ itself,
// could not see them). The browser redraws each photo at up to 2048 px on its long
// side, which also cuts a 3–10 MB phone photo to well under 1 MB. If a browser
// cannot read a file, the original is uploaded unchanged, as before.

export const JPEG_MAX_SIDE = 2048;
export const JPEG_QUALITY = 0.85;

/** The upload's file name, with a .jpg ending when the photo was converted. */
export function jpegName(name: string): string {
  const dot = name.lastIndexOf(".");
  return `${dot > 0 ? name.slice(0, dot) : name || "photo"}.jpg`;
}

/** Scale that fits a width × height photo inside JPEG_MAX_SIDE, never enlarging. */
export function jpegScale(width: number, height: number): number {
  const longSide = Math.max(width, height);
  return longSide > 0 ? Math.min(1, JPEG_MAX_SIDE / longSide) : 1;
}

/** A JPEG copy of the photo, or the original file when it can't be redrawn. */
export async function toJpeg(file: File): Promise<File> {
  try {
    const img = await createImageBitmap(file);
    const scale = jpegScale(img.width, img.height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(img, 0, 0, canvas.width, canvas.height);
    img.close?.();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
    if (!blob || blob.size === 0) return file;
    return new File([blob], jpegName(file.name), { type: "image/jpeg" });
  } catch {
    return file;
  }
}
