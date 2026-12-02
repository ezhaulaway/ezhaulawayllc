import { describe, expect, it } from "vitest";
import { jpegName, jpegScale } from "./photo-jpeg";

describe("quote-form photos as JPEG", () => {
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
});
