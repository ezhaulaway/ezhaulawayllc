import { useEffect, useState, type CSSProperties } from "react";
import { Pause, Play, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GOOGLE_PROFILE_URL, GOOGLE_REVIEW_URL, reviews as savedReviews } from "@/content/site";
export type Review = {
  name: string;
  text: string;
  rating: number;
  relativeTime: string;
  authorPhoto: string | null;
  reviewUrl: string | null;
};
export type ReviewsData = {
  reviews?: Review[];
  mapsUri?: string | null;
  rating?: number | null;
  totalCount?: number | null;
};
export const fallback: Review[] = savedReviews.map((review) => ({
  ...review,
  rating: 5,
  relativeTime: "",
  authorPhoto: null,
  reviewUrl: null,
}));

/** Google sends at most five reviews. The saved ones follow them, skipping anyone Google already sent. */
export function reviewList(live: Review[]): Review[] {
  const names = new Set(live.map((review) => review.name.trim().toLowerCase()));
  return [...live, ...fallback.filter((review) => !names.has(review.name.trim().toLowerCase()))];
}

const CARD_AND_GAP = 336; // w-80 plus gap-4
const SECONDS_PER_CARD = 8;

function ReviewCard({ review }: { review: Review }) {
  return (
    <li className="flex w-80 shrink-0 flex-col rounded-lg bg-card p-6 text-card-foreground">
      <div
        role="img"
        className="flex gap-1 text-primary"
        aria-label={`${review.rating} out of 5 stars`}
      >
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={
              index < Math.round(review.rating) ? "size-5 fill-current" : "size-5 opacity-30"
            }
          />
        ))}
      </div>
      <p className="mt-4 line-clamp-5 leading-7">“{review.text}”</p>
      <div className="mt-auto flex items-center gap-3 pt-5">
        {review.authorPhoto ? (
          <img
            src={review.authorPhoto}
            alt=""
            width={36}
            height={36}
            loading="lazy"
            className="size-9 rounded-full object-cover"
          />
        ) : null}
        <div>
          <p className="font-display font-bold">{review.name}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Google Review{review.relativeTime ? ` · ${review.relativeTime}` : ""}
          </p>
        </div>
      </div>
    </li>
  );
}

export function ReviewsView({ data }: { data?: ReviewsData | null | undefined }) {
  const list = reviewList(data?.reviews ?? []);
  const profileUrl =
    data?.mapsUri && !data.mapsUri.includes("share.google") ? data.mapsUri : GOOGLE_PROFILE_URL;
  // The server HTML holds each review once. Extra copies, hidden from screen readers, are only for the moving loop.
  const [copies, setCopies] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = list.length;
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () =>
      setCopies(reduced.matches ? 0 : Math.ceil(window.innerWidth / (count * CARD_AND_GAP)));
    update();
    window.addEventListener("resize", update);
    reduced.addEventListener("change", update);
    return () => {
      window.removeEventListener("resize", update);
      reduced.removeEventListener("change", update);
    };
  }, [count]);
  const moving = copies > 0;
  return (
    <>
      <div className="mx-auto mt-3 flex min-h-11 max-w-7xl flex-wrap items-center justify-between gap-3 px-5 lg:px-8">
        <p className="text-sm text-secondary-foreground/75">
          {data?.rating && data.totalCount
            ? `${data.rating.toFixed(1)} out of 5 from ${data.totalCount} Google reviews`
            : null}
        </p>
        {moving ? (
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-secondary-foreground/40 px-4 text-sm font-semibold hover:bg-secondary-foreground/10"
          >
            {paused ? (
              <Play className="size-4" aria-hidden />
            ) : (
              <Pause className="size-4" aria-hidden />
            )}
            {paused ? "Play reviews" : "Pause reviews"}
          </button>
        ) : null}
      </div>
      <div
        className="review-lane mt-6 flex gap-4 px-5"
        data-moving={moving}
        data-paused={paused}
        style={{ "--drift": `${count * SECONDS_PER_CARD}s` } as CSSProperties}
      >
        {Array.from({ length: copies + 1 }).map((_, copy) => (
          <ul
            key={copy}
            aria-hidden={copy > 0 || undefined}
            className="review-track flex shrink-0 gap-4"
          >
            {list.map((review) => (
              <ReviewCard key={`${review.name}-${review.text.slice(0, 24)}`} review={review} />
            ))}
          </ul>
        ))}
      </div>
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
          <Button asChild variant="outline" className="text-foreground">
            <a href={profileUrl} target="_blank" rel="noopener noreferrer">
              Read More Reviews on Google
            </a>
          </Button>
          <Button asChild>
            <a href={GOOGLE_REVIEW_URL} target="_blank" rel="noopener noreferrer">
              Leave Us a Review
            </a>
          </Button>
        </div>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-secondary-foreground/75">
          Just hauled for you? Mentioning what we took and your town — like “hot tub removal in
          Castle Rock” or “shed tear-down in Parker” — helps your neighbors find us when they search
          for the same job.
        </p>
      </div>
    </>
  );
}
