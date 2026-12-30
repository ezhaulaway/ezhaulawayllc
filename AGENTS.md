<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Prices come from the crew app (ezhaulawaycrew /api/public/pricing) via src/lib/price-store.ts; write prices in content as [[min]]/[[labor]]/[[load:N]]/[[item:Name]]/[[adj:id]] tokens, never literal dollar amounts — so the app stays the single price control center.
- The Service Areas page uses a local SVG coverage map rather than a map API, keeping it fast, private, and free of usage charges.
- MCP server (public, read-only) lives in src/lib/mcp/; tools expose only public site data — never leads or customer tables.
- The dedicated `/instant-estimate` campaign page reuses `AiEstimator`; keep estimate generation and lead submission in that shared component so pricing and lead behavior cannot drift.
- City content sections may declare contextual service links in location data; the shared city renderer uses typed local city-service routes so each topic links to its own city page without duplicating page templates.
- Service content may opt out of city pages with `cityPages: false`; local directories and navigation then link to its global service page, avoiding thin duplicated city routes.
- Service sections may declare contextual service links in content data; the shared service renderer renders these with typed routes to keep editorial links reusable.
- Homepage FAQ answers live in shared content consumed by both the accordion and route structured data so the visible answers and search metadata cannot drift.
- Header, footer, and homepage link directories use lightweight navigation identities rather than full service/city content; keep identities and ordering aligned so detailed page copy stays outside their initial download.
- The homepage loads the shared estimator near its section, and shared quote forms load on demand; preserve the estimator intro in initial HTML so content remains visible without downloading form logic immediately.
- Dynamic city/service route loaders import detailed content on demand, including custom city-service copy, so unrelated routes do not pull those datasets into the homepage's critical download.
- Shared web fonts are self-hosted Latin variable fonts declared in global CSS with font-display: swap and system fallbacks, avoiding external font connections and hydration-dependent activation.
- Responsive header logos use one picture element with low fetch priority, so hidden logo variants are not downloaded alongside the homepage photo.
- Live pages are allow-listed in `src/content/live-pages.ts`; loaders, `public/sitemap.xml` (regenerate with `bun scripts/build-sitemap.ts`) and link lists read from it, so retired pages never get linked or indexed.
- Responsive image variants use per-page-family registries sharing one helper; hero preloads and image srcsets must match so mobile avoids duplicate downloads and unrelated asset lists stay out of initial bundles.
- Deferred below-fold controls render matching static views in SSR, including all FAQ answers; interaction modules load near the viewport and must not alter visible text or form behavior.
- FAQ content opens without height animation; only opacity and transform animate to keep motion compositor-friendly.
- Homepage motion (Dec 30, 2026): `useScrollReveal` hides only `data-reveal` items still below the screen, after load; reviews are in the server HTML once, and the extra copies for the moving loop are added in the browser and hidden from screen readers. Animate opacity and transform only, keep the Pause button, and show everything still with reduced motion.
