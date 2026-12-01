-- Keep instant-estimate photos (Ben, Dec 1 2026: website quote photos expire
-- before the EZ Crew app can see and store them). The estimator already shrinks
-- each photo to a 1024px JPEG in the browser; the server now saves those copies
-- in the private quote-photos bucket under estimates/<estimate event id>/ and
-- records the paths, so the crew feed can send signed links like it does for
-- the quote form.
alter table public.estimate_events
  add column if not exists photo_paths text[] not null default '{}';

alter table public.ai_estimate_requests
  add column if not exists photo_paths text[] not null default '{}';
