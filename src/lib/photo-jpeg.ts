// Quote-form photos are saved as JPEG (Ben, Dec 1 2026: iPhone HEIC photos from the
// website only open on an iPhone, so the EZ Crew app on a computer, and EZ itself,
// could not see them). The browser redraws each photo at up to 2048 px on its long
// side, which also cuts a 3–10 MB phone photo to well under 1 MB. Safari can decode
// HEIC; other browsers cannot, so those photos upload as the original file. If a
// browser cannot read a file, the original is uploaded unchanged, as before.

export const JPEG_MAX_SIDE = 2048;
export const JPEG_QUALITY = 0.85;

/** Basename limit in the quote server's photo path check, before the extension. */
const QUOTE_PHOTO_BASE_MAX = 60;

const QUOTE_PHOTO_EXT = /^(?:jpe?g|png|webp|heic|heif|gif)$/;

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

/**
 * Storage file name `<index>-<safe name>`. Two photos that both become IMG_1.jpg
 * would otherwise collide, and the bucket upload does not overwrite. The base
 * stays within 60 characters, so the strict path check does not need to loosen.
 * An allowed image extension is kept. A missing extension becomes jpg. Any other
 * extension is kept as a plain token so a file the bucket would reject is not
 * relabeled as a JPEG.
 */
export function quotePhotoFileName(index: number, name: string): string {
  const n = Number.isInteger(index) && index >= 0 ? index : 0;
  const prefix = `${n}-`.slice(0, QUOTE_PHOTO_BASE_MAX - 1);
  const parts = name.split(".");
  const rawExt = parts.length > 1 ? (parts.pop() ?? "").toLowerCase() : "";
  const cleanedExt = rawExt.replace(/[^a-z0-9]/g, "");
  const ext = QUOTE_PHOTO_EXT.test(cleanedExt) ? cleanedExt : cleanedExt || "jpg";
  const room = QUOTE_PHOTO_BASE_MAX - prefix.length;
  const base =
    parts
      .join(".")
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .slice(0, room) || "photo".slice(0, room);
  return `${prefix}${base}.${ext}`;
}

/** A JPEG copy of the photo, or the original file when it can't be redrawn. */
export async function toJpeg(file: File): Promise<File> {
  let img: ImageBitmap | undefined;
  let canvas: HTMLCanvasElement | undefined;
  try {
    // from-image applies the photo's EXIF rotation instead of leaving that to the browser default.
    img = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = jpegScale(img.width, img.height);
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));
    canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) return file;
    // JPEG has no alpha. A white backdrop keeps transparent PNG and GIF pixels from turning black.
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.drawImage(img, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas?.toBlob(resolve, "image/jpeg", JPEG_QUALITY);
    });
    if (!blob || blob.size === 0) return file;
    return new File([blob], jpegName(file.name), { type: "image/jpeg" });
  } catch {
    return file;
  } finally {
    // Release the decoded bitmap and the canvas buffer on every path, including
    // the early returns. Older iOS Safari keeps that memory until the canvas is 0×0.
    try {
      if (img) img.close();
    } finally {
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
    }
  }
}
