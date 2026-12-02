import { afterEach, describe, expect, it, vi } from "vitest";
import { jpegName, jpegScale, quotePhotoFileName, toJpeg } from "./photo-jpeg";
import { QUOTE_PHOTO_PATH } from "./quote.functions";

const QUOTE_ID = "3f2b8c1e-5a6d-4e7f-9a0b-1c2d3e4f5a6b";

describe("quote-form photos as JPEG", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renames converted photos to .jpg", () => {
    expect(jpegName("IMG_4021.HEIC")).toBe("IMG_4021.jpg");
    expect(jpegName("garage.side.png")).toBe("garage.side.jpg");
    expect(jpegName("photo")).toBe("photo.jpg");
    expect(jpegName("")).toBe("photo.jpg");
  });

  it("shrinks the long side to 2048 px and never enlarges", () => {
    expect(jpegScale(4032, 3024)).toBeCloseTo(2048 / 4032);
    expect(jpegScale(3024, 4032)).toBeCloseTo(2048 / 4032);
    expect(jpegScale(1200, 900)).toBe(1);
    expect(jpegScale(0, 0)).toBe(1);
  });

  it("prefixes each file with its index so identical camera names do not collide", () => {
    const names = Array.from({ length: 10 }, (_, i) => quotePhotoFileName(i, "IMG_1.jpg"));
    expect(names[0]).toBe("0-IMG_1.jpg");
    expect(names[1]).toBe("1-IMG_1.jpg");
    expect(new Set(names).size).toBe(10);
    for (const name of names) {
      expect(QUOTE_PHOTO_PATH.test(`${QUOTE_ID}/${name}`)).toBe(true);
    }
  });

  it("keeps allowed image extensions and still matches the quote server path", () => {
    const samples = [
      ["0", "garage.side.png", "0-garage-side.png"],
      ["1", "IMG_4021.HEIC", "1-IMG_4021.heic"],
      ["2", "scan.JPEG", "2-scan.jpeg"],
      ["3", "pile.webp", "3-pile.webp"],
      ["4", "note.heif", "4-note.heif"],
      ["5", "anim.GIF", "5-anim.gif"],
      ["6", "photo", "6-photo.jpg"],
      ["7", "", "7-photo.jpg"],
    ] as const;
    for (const [index, input, expected] of samples) {
      const name = quotePhotoFileName(Number(index), input);
      expect(name).toBe(expected);
      expect(QUOTE_PHOTO_PATH.test(`${QUOTE_ID}/${name}`)).toBe(true);
      expect(name.split("/")).toHaveLength(1);
    }
  });

  it("trims a long base so the indexed name still fits the 60-character path check", () => {
    const name = quotePhotoFileName(9, `${"a".repeat(80)}.png`);
    const base = name.slice(0, name.lastIndexOf("."));
    expect(base.startsWith("9-")).toBe(true);
    expect(base.length).toBeLessThanOrEqual(60);
    expect(QUOTE_PHOTO_PATH.test(`${QUOTE_ID}/${name}`)).toBe(true);
    expect(`${QUOTE_ID}/${name}`.length).toBeLessThanOrEqual(120);
  });

  it("strips characters the path check does not allow, and does not relabel a rejected extension", () => {
    expect(quotePhotoFileName(0, "my photo (1).png")).toBe("0-my-photo--1-.png");
    expect(quotePhotoFileName(1, "../secret.png")).toBe("1----secret.png");
    expect(quotePhotoFileName(2, "scan.bmp")).toBe("2-scan.bmp");
    expect(QUOTE_PHOTO_PATH.test(`${QUOTE_ID}/${quotePhotoFileName(2, "scan.bmp")}`)).toBe(false);
    expect(QUOTE_PHOTO_PATH.test(`${QUOTE_ID}/nested/file.jpg`)).toBe(false);
    expect(QUOTE_PHOTO_PATH.test(`${QUOTE_ID}/../secret.jpg`)).toBe(false);
  });

  it("draws on a white canvas, honors EXIF orientation, and frees the bitmap", async () => {
    const ops: string[] = [];
    const close = vi.fn();
    let width = 0;
    let height = 0;
    const canvas = {
      get width() {
        return width;
      },
      set width(value: number) {
        width = value;
        ops.push(`w${value}`);
      },
      get height() {
        return height;
      },
      set height(value: number) {
        height = value;
        ops.push(`h${value}`);
      },
      getContext() {
        return {
          fillStyle: "",
          fillRect(x: number, y: number, w: number, h: number) {
            ops.push(`fill:${this.fillStyle}:${x},${y},${w},${h}`);
          },
          drawImage() {
            ops.push("draw");
          },
        };
      },
      toBlob(callback: (blob: Blob | null) => void, type?: string, quality?: number) {
        ops.push(`blob:${type}:${quality}`);
        callback(new Blob([Uint8Array.from([1, 2, 3])], { type: "image/jpeg" }));
      },
    };
    vi.stubGlobal("createImageBitmap", (_file: unknown, options?: unknown) => {
      ops.push(`bitmap:${JSON.stringify(options)}`);
      return Promise.resolve({ width: 4000, height: 2000, close });
    });
    vi.stubGlobal("document", { createElement: () => canvas });

    const out = await toJpeg(new File(["png"], "shot.png", { type: "image/png" }));

    expect(out.name).toBe("shot.jpg");
    expect(out.type).toBe("image/jpeg");
    expect(ops).toContain('bitmap:{"imageOrientation":"from-image"}');
    const fillAt = ops.indexOf("fill:#ffffff:0,0,2048,1024");
    const drawAt = ops.indexOf("draw");
    expect(fillAt).toBeGreaterThan(-1);
    expect(drawAt).toBeGreaterThan(fillAt);
    expect(close).toHaveBeenCalledTimes(1);
    expect(width).toBe(0);
    expect(height).toBe(0);
    expect(ops.indexOf("w0")).toBeGreaterThan(drawAt);
    expect(ops.indexOf("h0")).toBeGreaterThan(drawAt);
  });

  it("closes the bitmap and clears the canvas when the photo cannot be encoded", async () => {
    const close = vi.fn();
    let width = 10;
    let height = 10;
    vi.stubGlobal("createImageBitmap", () => Promise.resolve({ width: 10, height: 10, close }));
    vi.stubGlobal("document", {
      createElement: () => ({
        get width() {
          return width;
        },
        set width(value: number) {
          width = value;
        },
        get height() {
          return height;
        },
        set height(value: number) {
          height = value;
        },
        getContext: () => null,
        toBlob() {
          throw new Error("toBlob should not run without a context");
        },
      }),
    });

    const original = new File(["x"], "sideways.heic", { type: "image/heic" });
    await expect(toJpeg(original)).resolves.toBe(original);
    expect(close).toHaveBeenCalledTimes(1);
    expect(width).toBe(0);
    expect(height).toBe(0);
  });

  it("returns the original file when the browser cannot read it", async () => {
    vi.stubGlobal("createImageBitmap", () => Promise.reject(new Error("HEIC")));
    const original = new File(["heic"], "IMG.HEIC", { type: "image/heic" });
    await expect(toJpeg(original)).resolves.toBe(original);
  });
});
