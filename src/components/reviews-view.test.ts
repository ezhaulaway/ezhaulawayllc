import { describe, expect, it } from "vitest";
import { fallback, reviewList, type Review } from "./reviews-view";

const google = (name: string): Review => ({
  name,
  text: "From Google",
  rating: 5,
  relativeTime: "a month ago",
  authorPhoto: null,
  reviewUrl: null,
});

describe("reviewList", () => {
  it("shows the saved reviews when Google sends none", () => {
    expect(reviewList([])).toEqual(fallback);
  });
  it("puts Google's reviews first and never shows the same person twice", () => {
    const [saved] = fallback;
    const list = reviewList([google("New Reviewer"), google(` ${saved!.name.toUpperCase()} `)]);
    expect(list).toHaveLength(2 + fallback.length - 1);
    expect(list.slice(0, 2).every((review) => review.text === "From Google")).toBe(true);
  });
});
