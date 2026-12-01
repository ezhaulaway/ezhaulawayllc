import { describe, expect, it } from "vitest";
import { decodeEstimatePhoto, estimatePhotoPath, isEstimatePhotoPath } from "./estimate-photos";

const ID = "3f2b8c1e-5a6d-4e7f-9a0b-1c2d3e4f5a6b";

describe("estimate photos", () => {
  it("decodes a JPEG data URL from the estimator", () => {
    const p = decodeEstimatePhoto("data:image/jpeg;base64,/9j/4AAQ");
    expect(p?.type).toBe("image/jpeg");
    expect(Array.from(p!.bytes.slice(0, 3))).toEqual([0xff, 0xd8, 0xff]);
  });

  it("refuses anything that is not an image data URL", () => {
    expect(decodeEstimatePhoto("https://example.com/a.jpg")).toBeNull();
    expect(decodeEstimatePhoto("data:text/html;base64,PGgxPg==")).toBeNull();
    expect(decodeEstimatePhoto("data:image/jpeg;base64,")).toBeNull();
  });

  it("names each photo under the estimate's folder", () => {
    expect(estimatePhotoPath(ID, 0, "image/jpeg")).toBe(`estimates/${ID}/0.jpg`);
    expect(estimatePhotoPath(ID, 3, "image/webp")).toBe(`estimates/${ID}/3.webp`);
  });

  it("only accepts paths this server writes", () => {
    expect(isEstimatePhotoPath(`estimates/${ID}/0.jpg`)).toBe(true);
    expect(isEstimatePhotoPath(`${ID}/photo.jpg`)).toBe(false);
    expect(isEstimatePhotoPath(`estimates/../secret/0.jpg`)).toBe(false);
  });
});
