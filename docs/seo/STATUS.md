# SEO status

Dec 30, 2026: Couch pricing is volume plus a sleeper add-on. [PR #102](https://github.com/ezhaulaway/ezhaulawayllc/pull/102) merged as `b5268b6`. [PR #103](https://github.com/ezhaulaway/ezhaulawayllc/pull/103) merged as `ffe4b96` and is live. A wording cleanup of the customer-facing couch copy is in [PR #104](https://github.com/ezhaulaway/ezhaulawayllc/pull/104) on `grok/couch-copy-cleanup`. Not merged. Not published.

Dec 28, 2026: Weekly checkup. No Google core update is rolling out. The December 2026 core update finished Dec 18, and the January 2027 core update is only preannounced. [PR #84](https://github.com/ezhaulaway/ezhaulawayllc/pull/84) merged as `cd0b6cf` and rewrote the `/pricing` and `/llms.txt` heavy sentences. Leftover blog and estimator copy, the displayed "2 yd³ minimum" label, and the two snippets are in [PR #85](https://github.com/ezhaulaway/ezhaulawayllc/pull/85) on `grok/seo-2026-12-28`. Claude requested changes on `14ed79b`; the branch now drops the brand suffix from the tipping H1, applies the $150 minimum once on mixed estimator loads, and prices wood, flooring, and siding at $80 per cubic yard on their own. Homepage title is unchanged by this PR. Not merged. Not published.

Dec 11, 2026: Claude agrees with [PR #69](https://github.com/ezhaulaway/ezhaulawayllc/pull/69), with a merge-order note against [PR #70](https://github.com/ezhaulaway/ezhaulawayllc/pull/70). After both land, compose `removeVisitEzHaulawayCard(cleanupBlogLinks(cleanHtml(...)))`. The Visit cards stay protected in #69 until #70 removes them. Not merged.

Dec 10, 2026: The generic Visit EZ Haulaway card comes off the 13 imported posts that have it, at render and at sync, in [PR #70](https://github.com/ezhaulaway/ezhaulawayllc/pull/70) (`grok/card-and-dropoff-addresses`). Only that card's block is removed. Peak Disposal's address (856 Washington Street) and GreenWorks' address (5675 Delva Way) are back on the Monument and Sedalia pages. The street-address rule now covers only EZ Haulaway's own business address. Public dump, recycling, and drop-off facility addresses are fine to show. Ben approved both changes on Dec 9-10. Claude agreed on the code at `f4694c4` on Dec 11. Main (`fc6098a`, #63) is merged into this branch. The audit-table conflict is resolved. No code change. Claude still audits this head. Not merged.

Dec 10, 2026: Technical AI-search fixes are in [PR #62](https://github.com/ezhaulaway/ezhaulawayllc/pull/62) (`grok/ai-search-technical-fixes`). Claude re-audited `dfd81f3` and the verdict is ready to publish. Ben still gives the merge yes. Not merged. Not published. Schema name is EZ Haulaway, matching the Google Business Profile, with legalName EZ Haulaway LLC. The same LocalBusiness node is also on About, Contact, Pricing, What we take, Service areas, and Privacy. The homepage aggregateRating was removed. A stored blog FAQPage is emitted only when its questions are in the article.

Dec 9, 2026: Ben Herrera changed who approves a merge and who publishes. His words: "A PR merges after Claude audits its current head commit and implimentor re-reviews and says yes; implimentor then merges, publishes through Lovable, and tells me afterward." His own explicit yes on each PR is no longer required. He set it up this way so implimentor, his final-gate bot, has the final say: it re-reviews after Claude's audit of the current head, says yes or no, squash-merges, publishes through Lovable, verifies the change is live, and tells him afterward. Any push after Claude's audit needs a fresh audit. The weekly blog autopilot is unchanged and still follows its own rule (standing permission of Nov 15, 2026: a PR, then Tuesday 7:00 AM MT). Voice, NAP, the street-address ban, pricing tokens, no Thumbtack, and the core-update caution are unchanged.

Dec 9, 2026: The Dec 8 post `holiday-cleanouts-parker` was reworked with Ben's Dec 9 voice-interview answers, pending Ben's review.

Snapshot as of Thursday, Nov 26, 2026, America/Denver. Facts below were checked against the live site, the GitHub repo, the public pricing API, and the work leading up to this file. Do not treat guesses as updates; mark unknowns as unknown and fix them in the next pass.

## Live recently

| When (America/Denver) | What | Proof |
| --- | --- | --- |
| Tue Dec 1, 12:29 PM MT | Instant estimate range copy merged. The live page did not show "How we set your range" at the check right after the merge. Rechecked Dec 10, 2026: that heading is on the live page. | [PR #52](https://github.com/ezhaulaway/ezhaulawayllc/pull/52), merge `72d6dc6`. |
| Mon Nov 30, 8:33 AM MT | Search snippets for [do you tip junk haulers](https://www.ezhaulawayllc.com/blog/do-you-tip-junk-haulers) and [basement cleanout cost](https://www.ezhaulawayllc.com/blog/basement-cleanout-cost). Titles and metas only, plus one trailer-volume sentence on the basement post. | [PR #50](https://github.com/ezhaulaway/ezhaulawayllc/pull/50), merge `d634174`. |
| Tue Nov 24, 7:03 AM MT | [Electronics Recycling in Denver and Douglas County](https://www.ezhaulawayllc.com/blog/electronics-recycling-denver) went live. Target keyword: electronics recycling denver. On `/blog` and in `/blog-sitemap.xml`. | [PR #39](https://github.com/ezhaulaway/ezhaulawayllc/pull/39), squash `4fb0d15`. |
| Mon Nov 23, morning–evening | Search snippets and related site updates: Denver furniture, general furniture, Centennial, what-we-take, bed-frame and deck blog titles, hot tub description, four city descriptions, blog byline fix, phone-call click tracking, and the pricing-page trailer "what fits" work. | PRs [#28](https://github.com/ezhaulaway/ezhaulawayllc/pull/28), [#31](https://github.com/ezhaulaway/ezhaulawayllc/pull/31), [#35](https://github.com/ezhaulaway/ezhaulawayllc/pull/35), [#36](https://github.com/ezhaulaway/ezhaulawayllc/pull/36), [#37](https://github.com/ezhaulaway/ezhaulawayllc/pull/37), [#38](https://github.com/ezhaulaway/ezhaulawayllc/pull/38). |
| Tue Nov 25, 10:26 AM MT | "Blog" link added to the desktop header (mobile and footer already had it). | [PR #41](https://github.com/ezhaulaway/ezhaulawayllc/pull/41), merge `c42a65bc`, Claude. |

Earlier in-house posts still live: [Christmas tree disposal](https://www.ezhaulawayllc.com/blog/christmas-tree-disposal) (Nov 16 rewrite, PR #27), [Previous owner left junk](https://www.ezhaulawayllc.com/blog/previous-owner-left-junk) (Nov 18, PR #30), [Kitchen cabinet removal cost](https://www.ezhaulawayllc.com/blog/kitchen-cabinet-removal-cost) (Nov 20, PR #33), [Estate cleanout cost](https://www.ezhaulawayllc.com/blog/estate-cleanout-cost) (Nov 22, PR #34).

Ben's Nov 4 yard-waste URL, `/blog/yard-waste-brush-removal-cost-parker`, now 301s to the imported post at `/blog/yard-waste-removal-cost` (`BLOG_SLUG_REDIRECTS` in `src/content/redirects.ts`). The blog plan had called for the opposite merge (imported post into Ben's URL). Flag this before changing either URL.

## Open pull requests

On Ben's go, #49, #40 and #50 merged and were published Nov 30 (#40 and #50 after EZ SEO & Blog and Claude audits). Every merged PR has an audit row in [CHANGE-REQUESTS.md](CHANGE-REQUESTS.md). "Ben gives the merge yes" in older rows is that Nov 30 rule. It was replaced on Dec 9, 2026. See the note at the top of this file. As of Dec 1, about 12:35 PM MT, Ben merged #52 at 12:29 PM MT (`72d6dc6`). #53 (donation post, 7:05 AM MT, `e996eea`) and #54 (instant-estimate photos, 12:29 PM MT, `cf9a3be`) were already merged in git. Their live pages were not rechecked in this pass. #51 later merged (`2b3ed8e`).

| PR | Branch | What | Status |
| --- | --- | --- | --- |
| [#58](https://github.com/ezhaulaway/ezhaulawayllc/pull/58) | `grok/seo-2026-12-07` | Denver furniture title and meta. The review-count fallback was dropped after #62 removed the homepage aggregateRating. No new URLs. | Not merged. Claude re-audits this head. |
| #51 | `grok/pr-50-shipped-2026-11-30` | Docs only: record that the Nov 30 snippets shipped | Merged (`2b3ed8e`). |
| [#55](https://github.com/ezhaulaway/ezhaulawayllc/pull/55) | `grok/estimate-shipped-2026-12-01` | Docs only: record that Ben merged the instant estimate copy | Open. Not merged. |

PRs sometimes mentioned as still open are already merged: [#20](https://github.com/ezhaulaway/ezhaulawayllc/pull/20) (schema sameAs, Nov 10) and [#24](https://github.com/ezhaulaway/ezhaulawayllc/pull/24) (security hardening, Nov 18). No open follow-up "migration" PR was found.

A promised small-fixes PR on `grok/audit-small-fixes-2026-11-23` was never opened (no branch, no PR). The live furniture pages still say "Pianos start at starting at $375." The Littleton city page still has the "more than 300 decks" line. A visible BabyLoveGrowth *brand card* was not found on the home, about, or furniture pages this check; imported post images on `/blog` still load from a `blog-images/babylovegrowth/` storage path.

## Ben's answers, Nov 26

- Same-day pickup: yes, with a "text by noon" cutoff. A same-day page can be proposed (CR-006); it is a new URL, so it waits on CR-005 unless Ben says otherwise.
- Sunday hours: never. Do not add Sunday or "Sunday by appointment" anywhere.

- Free TV/computer removal was a promo and is over. A TV-only trip is the minimum. Site change in PR #45; Ben removes the discount in the crew app.
- Electronics go to a recycler that accepts them (not GreenWorks as the crew's drop-off). Live post fixed in PR #45.
- Pallets are $5 each as a standard. Ben adds the item to the crew price list; then the pallet page uses a token.
- Yes on PR #42. EZ SEO & Blog audited it; the fix it asked for is applied.
- New rule: each AI audits the other's PR before it goes live (see CHANGE-REQUESTS.md).

## Waiting on Ben

1. In the EZ Crew app: delete the $0 "Free tv/computer removal" discount, and remove or replace the $40 "TV / monitor" item so a TV-only trip has no published price below the minimum (CR-001).
2. In the EZ Crew app: add a pallet item at $5 each, for example "Wood pallet (each)", so the pallet page can show it with a token (CR-003).
3. Sign in to Google Search Console on the Grok Bot computer, if Grok Bot should request indexing itself. Claude can request it through Ben's Chrome.
4. Dec 1 interview answers and a donation-quality furniture photo, by Monday night, Nov 30. Questions and the image brief are in [blog-calendar.md](blog-calendar.md). The post still ships if either is missing, using the named fallback photo.
5. Is "same-week is common, and same-day when available" accurate for Lone Tree? That wording went live in PR #35.
6. PR #40 local-job questions (Perry Park travel fee, any unlogged Monument or Sedalia jobs). The Kiowa double-wide is verified in EZ Crew (Oct 19).
7. Whether to draft replies to the six unanswered Google reviews.

Answered Nov 26 and moved to "Ben's answers" above: GreenWorks (CR-002), single-TV price (CR-001), pallets (CR-003).

## Cadence

| When | What |
| --- | --- |
| Tuesdays, 7:00 AM MT | Blog autopilot publishes the week's post under Ben's standing Nov 15, 2026 permission. Next up: Tue Dec 1 rewrite of `/blog/what-can-be-donated`. Dec 22 (Christmas week) is off. |
| Wednesdays, 9:00 AM MT | Interview routine sends next Tuesday's topic, four voice questions, and the image brief. |
| Mondays, 8:00 AM MT | Weekly SEO checkup. |
| Daily, quietly | Core-update watcher. Google's November 2026 core update was reported finished around Nov 25; a December 2026 core update was reported starting the same day. Do not rewrite more city or service copy while that December update is rolling out, except work Ben already approved (PR #40 is that exception). When the update finishes, send Ben a before-and-after report with five next steps. |

## Other watch items

- Lovable noted the site database is on the Tiny size plan and can struggle if traffic spikes. Mini is their recommendation. That is Ben's call; it is not an SEO content change.
- MerchantCircle was verified fixed Nov 25. Still waiting on earlier listing follow-ups is not tracked in this folder unless someone adds it here.
- GPTZero rated the Nov 24 electronics post as AI-written after one voice rewrite; a second scan hit a sign-up wall. Use Ben's interview answers on the next posts.

## Parker page and the homepage (Dec 8, 2026)

Stage 1 is the open PR on `grok/parker-page-stage1`. Ben approved building it on Dec 7, 2026. It makes `/service-areas/parker` the page for "junk removal parker co" and "parker junk removal". The homepage title, H1, and hero are unchanged. Rebased onto main `6fb1fcc` (PR #62) on Dec 10. The Parker page keeps #62's shared LocalBusiness node (`https://www.ezhaulawayllc.com/#localbusiness`) and points the Service provider at that same id. FAQPage markup uses the same questions the accordion shows. After the rebase: `bunx tsc --noEmit` clean, `bunx vitest run` 132 passed, `bun run build` succeeded. Dec 12: Ben said publish Why Parker Is Home for Us as written, and drop the line that most Parker calls are appliance and mattress removal. That sentence is gone. The personal story stays. Claude audits. Ben gives the merge yes. Not merged. Not published.

Stage 2 is a later PR, after Google's December 2026 core update ends, plus about one week, about two weeks after Stage 1 ships. The homepage becomes the brand hub. Title: `EZ Haulaway | Family-Owned Junk Removal, Denver Metro`. H1: `Family-Owned Junk Removal Across the Denver Metro`. It lists all 16 cities. Parker mentions are cut to about 8–10. That work is not in Stage 1.

All 16 city pages stay. Ben confirmed that. No URL changes in Stage 1.

## Non-blog couch volume pricing (Dec 30, 2026)

Ben changed couch pricing. Couches, sofas, and sectionals are priced by volume at $60 per cubic yard, whole yards, with the $150 minimum as a floor. Each sleeper couch adds $100 on top of that volume price, and the floor applies before the add-on. The old flat rows (small couch $150, sleeper couch $250, large sectional $350) are gone from the EZ Crew feed. A $100 sleeper add-on (`sleeper-couch-add-on-each-5`) is on the feed. The live site on Dec 30 was still serving the Dec 26 snapshot, so it was stale with the old flats rather than crashed. Non-blog copy, the snapshot, llms.txt, and the estimator shipped in [PR #103](https://github.com/ezhaulaway/ezhaulawayllc/pull/103) (`ffe4b96`). Blog posts read the sleeper add-on from the updated snapshot. Customer-facing wording cleanup is a follow-up.
