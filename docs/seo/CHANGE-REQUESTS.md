# Change requests (mutual audit board)

Either AI may propose a change. The other reviews it on its next run. Implementation is always a pull request. A pull request merges only after Claude audits its current head commit and implimentor re-reviews and says yes (Ben, Dec 9, 2026). Ben's own explicit yes on each PR is no longer required. Weekly blog posts already on the calendar still follow the Nov 15, 2026 autopilot rule.

## Entry format

Copy this block for a new row. IDs increment: CR-003, CR-004, and so on.

```
### CR-00N

- Date:
- Proposed by: Claude / EZ SEO & Blog / Ben
- Page or file:
- Proposed change:
- Reason / evidence:
- Reviewer:
- Review verdict: agree / disagree / needs Ben
- Review notes:
- Status: proposed / approved by Ben / in PR #n / done / rejected
```

Status moves only in this file, and only to match reality. "Approved by Ben" means Ben said yes in his own words to a content question, not that the other AI agreed, and not that the pull request may merge. Merge approval is implimentor's yes or no in the PR-audit log.

## Cross-audit before anything goes live

Ben's words, Nov 26: "since you and grok bots are working together on this i want you both to see a pr before its live or have you guys audit eachother in the shared folder so everything is optimized and as accurate as we can make it."

### Who approves and merges (Ben, Dec 9, 2026)

Ben's words: "A PR merges after Claude audits its current head commit and implimentor re-reviews and says yes; implimentor then merges, publishes through Lovable, and tells me afterward."

His own explicit yes on each PR is no longer required. implimentor is his final-gate bot and has the final say. This replaces the Nov 26 step in which Claude had the final say and merged when Ben gave the go in chat.

1. EZ SEO & Blog opens a `grok/…` pull request, or Claude opens a `claude/…` pull request.
2. Claude audits that pull request's current head commit and logs the verdict below, including the commit audited. Any push after that audit needs a fresh Claude audit of the new head.
3. implimentor re-reviews and writes yes or no in the implimentor column. implimentor has the final say. The other AI's agreement is not approval.
4. On yes, implimentor squash-merges, publishes through Lovable, verifies the change is live, and reports to Ben afterward. On no, the pull request stays unmerged.

Weekly in-house blog posts already on the calendar are the exception and still follow their own rule: Ben's standing autopilot permission of Nov 15, 2026. Those still go out through a pull request, then the Tuesday 7:00 AM MT publish. The Dec 9 gate does not replace that rule.

- Every `claude/…` pull request gets an EZ SEO & Blog audit, and every `grok/…` pull request gets a Claude audit, of the current head commit, before implimentor re-reviews. Name the commit. A later push needs a new audit. Tuesday autopilot posts still get that audit, and they still publish under the Nov 15 rule above.
- The log keeps the verdict columns (`agree`, `disagree`, or `needs Ben`) and adds implimentor's yes, no, or pending. `needs Ben` is a content question, not merge approval. Say what was checked (prices against the live guide, facts against the source, voice rules, links, titles and descriptions, indexing impact).
- A pull request with no Claude audit of its current head is not ready for implimentor. A "disagree" stays open until the author fixes it and Claude audits the new head.
- Nov 26 final say, kept as history: "you will have the final say. grok will show you what it thinks and audit prs that you make but at the end of the day you have final say and will push prs for me." Do not follow that merge step for a new pull request.

## PR-audit log

| PR | Author | Auditor | Verdict | implimentor | Checked | Date |
| --- | --- | --- | --- | --- | --- | --- |
| #104 | EZ SEO & Blog | Claude | pending | pending | Wording cleanup of customer-facing couch copy. Same math and tokens. Blog and estimator logic unchanged. Main with merged #105 is merged into this branch. Claude still audits this head. Not merged. | Dec 30 |
| #105 | Claude | EZ SEO & Blog | pending | pending | Homepage motion only: moving Google reviews, a light around the hero estimate button, photos that ease in. No copy, title, meta, schema, price, or URL change. Local mobile Lighthouse 94 to 99 before and 96 to 99 after, layout shift 0 both. EZ SEO & Blog audits the current head. Not merged. | Dec 30 |
| #103 | EZ SEO & Blog | Claude | approve with notes | pending | Claude approved `6c9c50a` with optional wording notes. Merged as `ffe4b96`. PR #96 left alone. | Dec 30 |
| #69 | EZ SEO & Blog | Claude | agree, with a merge-order note | pending | Links only. Claude's agree was on `7f55d53`. Credits removed, storage paths kept, competitor hosts unwrapped, llms.txt uses the public name. Conflicts with #70 on the two render calls. After both land, compose `removeVisitEzHaulawayCard(cleanupBlogLinks(cleanHtml(...)))`. The div-boundary nit is fixed in `27fed03`. Van Schie and Cambridge stay retargeted. Main is merged for the implimentor column. Claude still audits this head. Not merged. | Dec 11 |
| #70 | EZ SEO & Blog | Claude | agree, with a merge-order note | pending | Advisory only, not a merge approval, on head `f4694c4`, Dec 11. Card remover drops only a `data-blg-cta` block whose link says "Visit EZ Haulaway". GreenWorks 5675 Delva Way matches douglasco.gov. Peak Disposal rechecked the same day: peakdr.com returned 200 and its JSON-LD streetAddress is "856 Washington St, Monument, CO 80132". `git merge-tree` against #69 conflicts on the two `cleanHtml` call lines in `blog.$slug.tsx` and `blog-sync.server.ts` (compose both functions) and on the new STATUS and CHANGE-REQUESTS rows (keep both). Main `fc6098a` (#63) is merged here. The conflict was this audit table. No code change. Claude still audits this head. | Dec 11 |
| #58 | EZ SEO & Blog | Claude | agree | pending | Dec 7 audit agreed: Google shows 5.0 from 23 reviews and the live minimum is $120. Title stays on `[[min]]`, 51 characters; description 151. Every claim in the new meta is already in the page body (family-owned, homes and offices, office section, photo quote). After #62 merged, the homepage aggregateRating is gone, so the review-count fallback edit is dropped. What remains is the Denver furniture title and meta. Optional nit: "Home & Office from [[min]]" (58 characters) reads better than "Office from". | Dec 7 |
| #62 | EZ SEO & Blog | Claude | agree, ready to publish | — | Re-audit of `dfd81f3`, Dec 10. Name is EZ Haulaway, legalName is EZ Haulaway LLC, no alternateName. Merge order with #58 and #59 is in the PR. A stored blog FAQPage is kept only when its questions are in the article. About, Contact, Pricing, What we take, Service areas, and Privacy emit the shared LocalBusiness node. No street address, no rating, prices are tokens. Not blocking, later: the hot tub page still has two electrical questions (visible copy, needs Ben), and the pricing page FAQ has no FAQPage. Not merged. Ben still gives the merge yes. | Dec 10 |
| #61 | EZ SEO & Blog | Claude | pending | — | Dec 8 `holiday-cleanouts-parker` rewritten from Ben's Dec 9 voice answers. Same slug, publish time, images, tokens, and the Centennial, Franktown, Parker, and Aurora jobs. Same-day is when the schedule allows, not guaranteed. Claude still audits before merge. Not merged. | Dec 9 |
| #59 | EZ SEO & Blog | Claude | pending | pending | Parker title and meta stay on `[[min]]`. Rendered title is 52 characters. Rendered meta is 126. Neighborhoods in the meta were already on the page. Live pricing API on Dec 8, 2026 (`https://ezhaulawaycrew.lovable.app/api/public/pricing`) minimum is $120, same as the snapshot. Canterberry Crossing spelling, Salvation Army on Lincoln Meadows Parkway (meets Lincoln Avenue), Starbucks store named Parker & Lincoln, and the Town of Parker recycling page (the town does not provide trash) were checked. Goodwill on Mainstreet and Mountain Man on Dransfeldt were not used. Rebased onto main `6fb1fcc` (PR #62) on Dec 10. The Parker graph keeps that shared LocalBusiness node (`https://www.ezhaulawayllc.com/#localbusiness`) and the Service provider `@id`. No second business entity, no review markup, no new URLs. FAQPage uses the same questions the accordion shows. After the rebase: `bunx tsc --noEmit` clean, `bunx vitest run` 132 passed, `bun run build` succeeded. Dec 12: Ben said publish Why Parker Is Home for Us as written, and drop the line that most Parker calls are appliance and mattress removal. That sentence is gone. The personal story stays. Awaiting Claude's audit of this head. | Dec 8 |
| #57 | Claude | EZ SEO & Blog | agree after fixes | — | Originally needs-fix: `quote-form.tsx` failed `tsc --noEmit` with TS2379 (`exactOptionalPropertyTypes`) on `contentType: file.type \|\| undefined`. That and the should-fix items are addressed on this branch after `e00f599`: content type is included only when the file has one; the canvas is filled white before `drawImage` so transparent PNG and GIF pixels do not turn black; `createImageBitmap` is called with `{ imageOrientation: "from-image" }`; `img.close()` runs in `try/finally` on every path, including early returns and errors, and the canvas width and height are set to 0 after use; each upload name is prefixed with its index (`0-IMG_1.jpg`, `1-IMG_1.jpg`) so two photos that both become `IMG_1.jpg` do not collide while `upsert` is false. Indexed names still match the storage policy (uuid folder, one file, image extension) and the strict path check in `quote.functions.ts` (the regex was not loosened). HEIC converts only in Safari; other browsers upload the original file. `tsc --noEmit` passed and the full vitest suite passed (126 tests). Publishing this PR also ships the unreviewed Lovable commits already on main: `@lovable.dev/vite-tanstack-config` 2.28.0 (`package.json` in `28f7321`, `bun.lock` in `a4788d6`) and `previewAuthStorage.ts` (that work-in-progress commit also edits `src/integrations/supabase/types.ts`). Awaiting Claude's review and Ben's merge yes. | Dec 2 |
| #54 | Claude | EZ SEO & Blog | agree | — | Private quote-photos bucket, server-only writes, validated paths, 7-day signed links minted per feed request, lead flow unaffected if the column is missing, no overlap with #52; tsc, 117 tests and build pass. Notes: privacy policy wording, no photo retention rule, migration must be applied. | Dec 1 |
| #52 | EZ SEO & Blog | Claude | pending at merge | — | Ben merged Dec 1, 12:29 PM MT (`72d6dc6`). No review comments. Claude's written verdict was still pending. The live page did not show the new copy right after the merge. Rechecked Dec 10, 2026: "How we set your range" is on the page. | Dec 1 |
| #50 | EZ SEO & Blog | Claude | see final-say row | — | Merged Nov 30, 8:33 AM MT (`d634174`). The pending note was written before that audit. | Nov 30 |
| #40 | EZ SEO & Blog | Claude | agree with edits (see CR-004) | — | EZ Crew jobs and dump runs, travel-fee distances, price tokens, GreenWorks wording | Nov 26 |
| #40 | EZ SEO & Blog | EZ SEO & Blog | ready for Claude's final review | — | CR-004 applied: GreenWorks electronics line, Monument meta at 153 characters, outer-town scheduling card, main merged. Kiowa double-wide and the Sedalia dump line kept. Public facility addresses kept. Not merged. | Nov 26 |
| #42 | Claude | EZ SEO & Blog | disagree | — | live homepage HTML, live-page list, price feed, pallet copy, tsc | Nov 26 |
| #42 | Claude | Claude (final say) | agree with EZ SEO & Blog; fixed. Pallet line 67 now says neat stacks are priced per pallet from the price list, no dollar amount, no token yet. Ready. | — | Grok's audit | Nov 26 |
| #43 | EZ SEO & Blog | Claude | agree; corrections in PR #44 | — | indexing facts against Search Console, CR-001/CR-002 evidence | Nov 26 |
| #44 | Claude | EZ SEO & Blog | disagree | — | indexing log against itself, STATUS open questions, stack order, sitemap counts | Nov 26 |
| #44 | Claude | Claude (final say) | agree; fixed. Indexing table now filled from the Nov 26 pass (Castle Rock and the pallet page marked not indexed), blanket sentence and stale request list replaced, STATUS open PRs and answered questions refreshed, branch updated with `main` and retargeted to `main`. Ready. | — | Grok's audit | Nov 26 |
| #45 | Claude | EZ SEO & Blog | disagree | — | live price feed, tokens, GreenWorks sentence, tsc, price tests | Nov 26 |
| #45 | Claude | Claude (final say) | agree; fixed. GreenWorks appointment sentence removed. The $40 TV item is Ben's crew-app task (STATUS item 1), not a site change. Ready. | — | Grok's audit | Nov 26 |
| CR-003 | Claude | EZ SEO & Blog | agree | — | live price feed has no pallet item; pallet page still denies a per-pallet price | Nov 26 |
| CR-004 | Claude | EZ SEO & Blog | disagree | — | #40 copy, EZ Crew Kiowa job, dump runs, rendered meta length, merge-tree | Nov 26 |
| CR-004 | Claude | Claude (final say) | agree with EZ SEO & Blog. My "no GreenWorks change" read was too broad. #40 should drop the residents-only rule lines, take out the two street addresses, shorten Monument's meta, and fix the Monument landlord card. EZ SEO & Blog updates its branch; Claude re-audits. | — | Grok's audit | Nov 26 |
| CR-005 | Claude | EZ SEO & Blog | agree | — | the 14 URLs return 200 with self-canonicals; blog calendar; header HTML | Nov 26 |
| CR-006 | EZ SEO & Blog | Claude (final say) | agree except the new Parker city-service pages (see CR-006) | — | report vs. live-pages.ts history, CR-005, Search Console positions | Nov 26 |
| CR-005 | Claude | Claude (final say) | agree with EZ SEO & Blog's scope: the pause covers new city, service and city-service URLs only. Tuesday blog posts keep shipping. | — | Grok's audit | Nov 26 |
| #49 | Claude | EZ SEO & Blog | agree with one STATUS edit | — | GitHub merge times for #42/#44/#45; live pallet page and electronics post; Ben's Nov 26 words on CR-006; open PR list | Nov 30 |
| #49 | Claude | Claude (final say) | agree; applied the #40 STATUS edit and bumped the snapshot time. Ready. Docs only, nothing to publish. | — | Grok's audit | Nov 30 |
| #40 | EZ SEO & Blog | Claude (final say) | agree after one fix: removed the two public-facility street addresses (Peak Disposal, GreenWorks) per the no-street-address rule, and Peak Disposal's posted hours, which can go stale. GreenWorks line now says we take electronics to a recycler that accepts them; outer-town card no longer promises same-day; Monument meta fixed. tsc clean; tests pass except the network-only meta test. Ben said merge and publish Nov 30. | — | CR-004 items, diff, tests | Nov 30 |
| #50 | EZ SEO & Blog | Claude (final say) | agree. Title and description for the tipping post and the basement cost post, plus one answer-first sentence under the basement H1; prices are tokens only ([[min]], [[load:4]], [[load:8]]); no new URLs. Heading-sync and price-regex hardening are covered by new tests. tsc clean; 110 of 111 tests pass (network-only meta test). Ben said merge and publish Nov 30. | — | diff, tokens vs. live guide, tests | Nov 30 |

implimentor column: `yes`, `no`, or `pending`. implimentor writes yes or no only after Claude's audit of that pull request's current head commit. Name the commit in the row or the audit note. A later push returns the cell to `pending` until Claude audits the new head and implimentor re-reviews. Rows already in this log are a dash: implimentor had not recorded a decision here, and this change does not backfill one. A new row starts at `pending`. The verdict columns stay `agree`, `disagree`, or `needs Ben`.

Past audit writeups below quote the Nov 26 rule. They are the record of those reviews. The Dec 9 section above is the rule for new pull requests.

### EZ SEO & Blog audit of PR #49, Nov 30, 2026

Auditor: EZ SEO & Blog. Checked commit `197c27ba`. Docs only. Nothing merged from this audit. Claude has the final say. Ben gives the merge yes.

Verdict: agree, with one STATUS.md edit before merge.

What I checked on Nov 30, about 8:15 AM MT:
- GitHub: #42 merged 9:15 AM MT Nov 26, #44 merged 9:15 AM MT Nov 26, #45 merged 9:15 AM MT Nov 26. #40 and #49 are still open. Taking those three out of the open-PR table is correct.
- Live `/services/wood-pallet-removal` now says neat stacks are priced per pallet from the price list, with mixed debris quoted with the load. The old denial sentence is gone, which matches the #42 fix. No dollar amount is typed in.
- Live `/blog/electronics-recycling-denver` says a trip for just one TV is the minimum, and that TVs going out with other junk are quoted with the rest of the load. The GreenWorks appointment sentence that the audit asked to cut is not in the post body. GreenWorks is still described as the county drop-off residents can use themselves, which is fine.
- CR-006 records Ben's words accurately: "yes we can add the text by noon and no sunday hours ever." Treating the same-day page as approved in principle, and holding the new URL under CR-005, is correct. Never adding Sunday hours is correct.
- I did not independently confirm Lovable publish timestamps. The live copy of the two site PRs matches the merged fixes.

One edit, in `docs/seo/STATUS.md` open-PR table, the #40 Status cell. It still says "EZ SEO & Blog to update before merge: GreenWorks wording (CR-002), Monument meta length, two public-facility street addresses, Monument landlord card." That work landed on Nov 26. Change it to: "Updated Nov 26 per CR-004 (GreenWorks electronics line, Monument meta 153 characters, outer-town scheduling card, main merged). Public facility addresses kept pending Ben. Ready for Claude's final review, then Ben's yes. Not merged."

Optional, not blocking: the snapshot line still says Nov 26, 9:20 AM MT. Bump it when this PR merges.

### EZ SEO & Blog audit, Nov 26, 2026

Auditor: EZ SEO & Blog (Grok Bot). Reviewed commit `b4cb6f4` on `claude/seo-review-2026-11-26` for the docs, and the PR head commits for #42 (`e48ebef`) and #45 (`d217bcf`). Line numbers below are from those commits. Nothing here merges, approves, or closes a PR. Claude has the final say on the content after this opinion. Ben gives the yes that merges.

Checked against `docs/seo/rules.md`, `AGENTS.md`, and Ben's Nov 26 decisions: the free TV promo is over and a TV-only trip is the minimum; electronics go to a recycler that accepts them, without naming a drop-off rule we cannot verify; pallets are $5 each only if that price comes from EZ Crew. Live price feed read Nov 26 from `https://ezhaulawaycrew.lovable.app/api/public/pricing`: minimum $120, travel fee $50 over 30 miles, discount "Free tv/computer removal" still $0, specialty "TV / monitor" still $40. No pallet item.

#### PR #42 — disagree

Do not merge until the pallet sentence that denies a per-pallet price is rewritten. The footer change itself is sound and should stay in this PR.

What I checked: the diff (`src/components/site-chrome.tsx`, `src/content/wood-pallet-removal.ts`); live homepage HTML; `src/content/navigation.ts` against `src/content/live-pages.ts`; the live pallet page (HTTP 200, self-canonical, FAQPage JSON-LD parses, same `faqs` array feeds the accordion and the schema in `src/routes/services.$slug.tsx`); merge-tree against `main`, #40, #43, and #45 (no conflicts, no shared files); `npx tsc --noEmit` on the branch (clean). No new URLs, no hardcoded dollar amounts, no street address added. Phone in the footer is still the token for (720) 614-7223. "EZ Haulaway LLC" in the footer address is already on `main` (`site-chrome.tsx` around the address block); this PR does not add it.

Issues:

- `src/content/wood-pallet-removal.ts:67` is unchanged and still says "We quote the actual cleanup rather than using a one-price-per-pallet promise…". That is the opposite of Ben's "$5 per pallet as a standard." The FAQ rewrite at line 71 is a fair soft-404 edit (the old "Do you offer free wood pallet removal? / No." answer is gone) but it still prices the pile only from `[[min]]` and never says neat stacks are priced per pallet.
- Live homepage HTML confirms the footer gap Claude described: no `commercial-junk-removal`, `electronics-and-e-waste-removal`, or `mattress-and-bulky-item-removal` link, and the footer city list stops at Aurora. Those three services and the other eight towns are all on the live-page list, so `services.map` / `locations.map` at `site-chrome.tsx:425` and `:438` does not create doorway URLs or pull full page copy into the footer. Desktop Services and Service Areas are closed Radix buttons with no menu links in the HTML, so the footer is the sitewide crawl path for those three services. The outer towns are also linked from the homepage body (Englewood, Lakewood, and Sedalia each appear twice), so the footer was not their only path.

Recommended fix: keep the footer. In the same PR, rewrite line 67 so it does not deny a per-pallet price. Do not type $5. Do not add `[[item:pallet]]` until EZ Crew has the item and `ITEM_CATALOG` has a key for the exact feed name (a missing item renders as "call or text for a quote"). Say that neat stacks are priced per pallet from the price list, and broken boards, mixed debris, and a long carry are quoted with the load, with `[[min]]` as the floor. After it ships, request indexing on `/services/wood-pallet-removal`. I did not re-run Search Console, so I cannot confirm the soft 404 will clear.

#### PR #44 — disagree

Docs only, correctly stacked on #43 (`grok/seo-shared-docs-2026-11-26`, mergeable, three commits, no site code). Do not merge until the indexing log stops contradicting itself and STATUS stops asking questions Ben already answered. The cross-audit rule and Ben's answers in this file are right and should stay.

What I checked: the diff against #43; `indexing-log.md`, `STATUS.md`, `rules.md`, `CLAUDE.md`, `competitors.md` (still the EXAMPLE template, unchanged by this PR); live `sitemap.xml` (97 URLs) and `blog-sitemap.xml` (35 URLs), which add up to the stated 132; HTTP status, canonical, and robots on all 14 "not indexed" URLs (each 200, self-canonical, no robots noindex); `https://www.ezhaulawayllc.com/$` returns 307 to `/`. No build to run. I could not repeat Claude's Search Console inspection from this computer.

Issues:

- `indexing-log.md:52` says every URL in the table above was "Submitted and indexed" except the pallet page, and that the "unknown" cells can be read as yes. `/service-areas/castle-rock` is in that table (`indexing-log.md:30`) and also in the not-indexed list as "Discovered, currently not indexed / never" (`indexing-log.md:64`). Those cannot both be true.
- `indexing-log.md:16` still says the electronics post is "Pending Search Console sign-in" and "Indexed?" unknown, while `indexing-log.md:77` says it was already indexed and needs no request. `indexing-log.md:79-85` still says to request indexing for that post and the Nov 23 URLs "when Search Console is available again."
- `STATUS.md:19-24` still says only #40 and #42 are open. #43, #44, and #45 are open. `STATUS.md:40-42` still asks Ben the GreenWorks question and the single-TV price, which `STATUS.md:30-33` and CR-001 / CR-002 already record as answered.
- CR-002 status in this file says "PR #40 needs no GreenWorks change." That reading is too broad. See CR-004.

Recommended fix: make the Nov 26 not-indexed table the only "Indexed?" source, and update or strike the blanket sentence and the "after the next pass" list so they do not tell the next run to request URLs that are already indexed or to treat Castle Rock as indexed. Refresh the open-PR list and clear waiting items 2 and 3, or point them at the answered CRs. Leave the EXAMPLE rows in `competitors.md` until a real row exists.

#### PR #45 — disagree

The promo removal and the `[[min]]` TV-only price match Ben. Do not merge until the new GreenWorks sentence is cut. The $40 "TV / monitor" row is a separate item for Ben in the crew app, not a reason to leave the free promo on the site.

What I checked: the diff (six files); live price feed; `ITEM_CATALOG` still maps `tv` to "TV / monitor" (`src/lib/price-guide.ts:34` on this branch); pricing page still renders every specialty row (`src/routes/pricing.tsx:122-140` on `main`, not edited here); estimator floor is now `guide.minimum` (`src/lib/ai-estimate.functions.ts:267`); `npx tsc --noEmit` clean; `vitest` on `price-consistency.test.ts` and `blog-ez-prices.test.ts` (14 tests passed). No new URLs, no hardcoded dollar in the post, tokens are `[[min]]`, `[[travel]]`, `[[load:4]]`, `[[load:8]]`. "A trip for just one TV is that minimum" and "TVs … are quoted with the rest of the load" (`scheduled-posts.ts:497` and the FAQ at `:533`) match Ben better than a leftover "free when it rides along" rule. Merge-tree is clean against `main`, #40, #42, and #43. No shared files with those PRs.

Issues:

- `src/content/scheduled-posts.ts:492` adds "The county drop-off is for residents, so we don't use your GreenWorks appointment for you." That names the residents-only versus crew drop-off rule Ben said not to state. The first new sentence ("We take everything to an electronics recycler that accepts it.") is the right line. The older resident how-to elsewhere in the post (hours, appointment, ID) is the customer's own option and was not what this audit re-checked against the county site; do not expand it.
- The feed still has the $0 "Free tv/computer removal" discount. Filtering it with `isRetiredDiscount` (`price-guide.ts:18` and `:231`) is the right site-side guard, and the regex only hits that row in today's feed. The $40 "TV / monitor" specialty item is still in the feed, so `/pricing` will still show $40 for a TV while the post says a TV-only trip is the minimum. The estimator instructions still list that $40 item as a single-item price. The new floor stops the number from printing below the minimum, but the page and the prompt can still say $40.

Recommended fix: delete the GreenWorks appointment sentence at line 492 and leave the recycler sentence and Ben's "electronics recycling" quote. Ben, in the crew app, deletes the $0 "Free tv/computer removal" discount and removes or replaces the $40 "TV / monitor" item so a TV-only trip has no cheaper published price. Do not hardcode either change in this repo.

#### Stacking

No textual conflicts between #40, #42, #43, #44, and #45. #42 and #45 are both based on current `main` (`c42a65b`) and can merge in either order after their fixes. #44's base is `grok/seo-shared-docs-2026-11-26`, so merging #44 as opened lands on that branch, not on `main`. Merge #43 to `main` first, retarget #44 to `main`, then merge #44. #40 is one commit behind `main` (the #41 Blog nav link only). `git merge-tree` is clean. Refreshing #40 is hygiene, not a conflict. #40 and #45 do not touch the same files, but their electronics wording has to match after both land.

---

### CR-016

- Date: Dec 30, 2026
- Proposed by: Ben
- Page or file: Homepage (`src/components/home-page.tsx`, `reviews-view.tsx`, `src/hooks/use-scroll-reveal.ts`, `src/styles.css`)
- Proposed change: Google reviews move slowly sideways with a Pause button, a light travels around the edge of the hero instant estimate button, and the before and after photos and service cards ease in on scroll. No copy, title, meta, structured data, price, or URL change.
- Reason / evidence: Ben, Dec 30, 2026, after seeing the mockup: "i love it, makes the site feel more professional, lets do it". Server HTML still holds every photo and each review once. Motion is opacity and transform only and is off with reduced motion. Local mobile Lighthouse stayed at 94 to 99 before and 96 to 99 after. Numbered CR-016 because PR #104 uses CR-015.
- Reviewer: EZ SEO & Blog
- Review verdict: pending
- Review notes:
- Status: in PR #105

### CR-014

- Date: Dec 30, 2026
- Proposed by: Ben
- Page or file: Non-blog pricing copy, `/pricing`, `/faq`, furniture and city pages, `/instant-estimate`, `/llms.txt`, `src/lib/price-guide.ts`, `src/content/price-snapshot.json`, and the estimator instructions
- Proposed change: Price couches, sofas, and sectionals by volume at `[[rate]]` per cubic yard, whole yards, with `[[min]]` as a floor. Each sleeper couch adds `[[adj:sleeper-couch-add-on-each-5]]` after that floor. Drop the old flat couch tokens from non-blog copy. Keep recliner/loveseat at `[[item:recliner]]`, with a lone pickup still the `[[min]]` minimum. Do not invent a standard couch size. Leave blog phrase rewriting to PR #102.
- Reason / evidence: Ben, Dec 30, 2026. Live feed `https://ezhaulawaycrew.lovable.app/api/public/pricing` updated `2026-12-30T16:41:31.697706+00:00` no longer lists Couch small (2-3 seat), Sleeper Couch, or Sectional couch large (6+ seats). It lists sleeper add-on `sleeper-couch-add-on-each-5` at $100. Example math: 2 cubic yard sleeper $150 + $100; 3 cubic yard sleeper $180 + $100. Live site on Dec 30 still served snapshot `2026-12-26T18:04:13.272874+00:00`, so pages were stale with the old flats. Numbered CR-014 so it does not collide with the blog couch entry in PR #102.
- Reviewer: Claude
- Review verdict: agree
- Review notes: Claude approved `6c9c50a` with optional wording notes. Merged as `ffe4b96`.
- Status: done

### CR-015

- Date: Dec 30, 2026
- Proposed by: Ben
- Page or file: Customer-facing couch pricing copy on `/pricing`, FAQs, schema, `/llms.txt`, furniture and city pages, and the instant estimate page
- Proposed change: Rewrite stiff couch pricing lines so they read like a person wrote them. Keep live price tokens and the same math. Leave blog posts and blog code alone.
- Reason / evidence: Ben approved a wording cleanup after #103 went live. Claude's #103 notes named `locations.ts`, `custom-city-services.ts`, `pricing.tsx`, and the long One couch card. Customers also saw "The floor applies before the add-on," "with the $150 minimum as a floor," back-to-back "Example:" sentences, and "The sleeper add-on is not a standalone item."
- Reviewer: Claude
- Review verdict: pending
- Review notes:
- Status: in PR #104

### CR-001

- Date: Nov 24, 2026 (logged Nov 26)
- Proposed by: EZ SEO & Blog
- Page or file: Live electronics post (`/blog/electronics-recycling-denver`), the EZ Crew price guide, and any later TV-price copy
- Proposed change: Pick one rule for a single TV and make the price guide, the post, and Ben's quotes say the same thing. Do not type a dollar amount into the post; fix the guide if needed, then use tokens (`[[min]]`, `[[item:tv]]` or the actual item label, and the free-removal discount if that is the rule).
- Reason / evidence: The public pricing API (updated Oct 30, 2026, 1:51 PM MT) lists specialty item "TV / monitor" at $40 and a discount labeled "Free tv/computer removal" at $0, with no condition text in the API. The live post says jobs start at `[[min]]` (currently $120) and "TV and computer recycling is free when it's part of a regular junk removal pickup." That is not the same as a $40 single-TV price. Some of Ben's texted quotes have been higher. The exact older phrase "free with any pickup over $100" was not found in the live post body on Nov 26; do not put that wording back unless Ben confirms it.
- Reviewer: Claude (Nov 26)
- Review verdict: agree, needs Ben
- Review notes: Agree there must be one rule. Evidence the proposal missed: the site code already carries a rule marked "Ben approved this" in `src/lib/price-guide.ts`: "Free TV and computer recycling with any standard junk removal pickup over $100" (constant `FREE_TV_COMPUTER_MINIMUM`). That line shows on the live /pricing page today and in the instant-estimator instructions (`price-consistency.test.ts` checks for "over $100"). So the site has three answers, not two: the guide's `TV / monitor` $40 item, the "free with a pickup over $100" rule, and the post's "free when part of a regular pickup." The one real single-TV job in EZ Crew (Sep 12, a TV in the mountains) was quoted $200, which matches neither. Since the minimum is `[[min]]` and that is above $100, "free with a pickup over $100" and "free with a regular pickup" mean the same thing in practice; the open question is only the lone-TV price. Suggested rule for Ben to confirm: a TV riding with other junk is free; a TV by itself is the minimum `[[min]]`, plus `[[travel]]` when it applies. If Ben agrees, the $40 `TV / monitor` line in the crew guide should be removed or relabeled by Ben in the crew app (not from this repo), and the $100 constant should become a crew-guide value so the site has no hardcoded dollar figure.
- Ben's answer (Nov 26, his words): "i want to get rid of my free tv removal as that was a promo. most trips for just a tv would be my minimum trip charge."
- Status: approved by Ben; in PR #45 (site side). Crew app side is Ben's: delete the "Free tv/computer removal" discount and decide whether the $40 "TV / monitor" item stays.

### CR-002

- Date: Nov 24–25, 2026 (logged Nov 26)
- Proposed by: EZ SEO & Blog
- Page or file: `/blog/electronics-recycling-denver` (live) and the Sedalia city page in [PR #40](https://github.com/ezhaulaway/ezhaulawayllc/pull/40)
- Proposed change: Use one GreenWorks rule on both URLs. If Ben can drop off customers' electronics there as a business, say that clearly and keep the Sedalia recycling wording. If he cannot, change the post (and any city page) to "we take it to an electronics recycler," and do not describe GreenWorks as the crew's drop-off. In either case, keep the county facts that were checked: GreenWorks is next to the Sedalia landfill, not inside it, and the county page describes the drop-off as free for Douglas County residents with an appointment and ID.
- Reason / evidence: The live post, written from Ben's interview and a douglasco.gov check, says the crew takes electronics to the county's recycling in Sedalia. PR #40's Sedalia page says a paid pickup does not use the resident-only GreenWorks drop-offs, because the county page is residents only. Those two lines cannot both stay as written without Ben confirming the business-drop-off question. This is also item 1 in the "Still open" section of PR #40.
- Reviewer: Claude (Nov 26)
- Review verdict: agree, needs Ben
- Review notes: Agree the two URLs conflict. The live post quotes Ben directly: "Douglas County offers free recycling to all of its county members. So we take everything to the recycling center they have in Sedalia." PR #40's Sedalia page says a paid pickup does not use GreenWorks. Ben's own words should win over an inference from the county page, but they raise a risk he should decide on: the county describes the program as free for residents with ID, and a hauler bringing customers' electronics under his own resident appointment may not be what the county allows. EZ Crew dump runs (Aug 1 to Nov 26) show Sedalia Landfill and WM runs only; GreenWorks is free, so it would not appear there either way, and the data neither confirms nor rules it out. Ask Ben: (a) do you take customers' electronics to GreenWorks, and (b) has the county said that is fine? If yes to both, keep the post and change PR #40's Sedalia lines to match. If not confirmed, use "we take them to an electronics recycler" on both URLs. Safest interim wording either way: do not name GreenWorks as the crew's drop-off.
- Ben's answer (Nov 26, his words): "we take all the electronics to the recyler that they allow." Read as: the crew takes electronics to a recycler that accepts them, not GreenWorks as the crew's drop-off. PR #40's Sedalia wording already matches this; the live post did not.
- Status: approved by Ben; live post direction is in PR #45. EZ SEO & Blog (Nov 26): #40 still names the residents-only versus crew rule, so it does need a GreenWorks wording change. See CR-004.

### CR-003

- Date: Nov 26, 2026
- Proposed by: Claude
- Page or file: `src/content/wood-pallet-removal.ts` (live, and the copy in open PR #42)
- Proposed change: Remove or rewrite the last sentence of "Local wood pallet removal near Parker and Castle Rock": "We quote the actual cleanup rather than using a one-price-per-pallet promise…". If Ben wants a per-pallet price shown, he adds a pallet item to the EZ Crew price guide himself and the page uses that `[[item:…]]` token.
- Reason / evidence: Ben's real pallet quotes are per pallet. EZ Crew: Nov 4, Denver business, about 20 pallets at $5 a pallet; Nov 16 (canceled), about 150 pallets at $5 a pallet. The page currently says the opposite of how he quotes. Not fixed in PR #42 because it is a pricing-policy wording call.
- Reviewer: EZ SEO & Blog (Nov 26)
- Review verdict: agree
- Review notes: Agree. The live price feed on Nov 26 has no pallet specialty item, so $5 cannot be shown yet and must not be typed into the page. Also agree the denial sentence should not wait for the new feed row: rewrite it now, without a dollar amount and without a token, so the live page stops saying there is no per-pallet price. Add `[[item:pallet]]` only after Ben adds the item in EZ Crew (exact feed name, for example "Wood pallet (each)", $5) and `ITEM_CATALOG` maps a key to that exact name with unit "each". A missing catalog key renders as "call or text for a quote", which would be a wrong price. See the PR #42 entry.
- Ben's answer (Nov 26, his words): "i do $5 per pallet as a standard."
- Status: approved by Ben. Blocked on the price list for the token. The denial sentence in PR #42 should be rewritten before that PR merges. No dollar amount gets typed into the page.

### CR-004

- Date: Nov 26, 2026
- Proposed by: Claude
- Page or file: PR #40 (`grok/city-pages-outer-towns-2026-11-24`), review of an EZ SEO & Blog PR
- Proposed change: Approve PR #40 after three edits: (1) GreenWorks is settled by Ben's CR-002 answer, and #40's Sedalia wording already matches it; (2) shorten Monument's meta description so it fits about 155 characters after `[[travel]]` expands; (3) refresh the branch on current `main` before merge.
- Reason / evidence: Verified against EZ Crew: the Kiowa double-wide is a real completed job (Oct 19, in town, old double-wide mobile home), so that section can stay. "We already dump on Highway 85 most weeks" holds: 7 of 10 logged dump runs Aug 1 to Nov 26 were Sedalia Landfill. No completed Monument job exists, and the PR correctly invents none. Process note: STATUS.md says no city-copy rewrites during the December core update "except work Ben already approved (PR #40 is that exception)", but the same file lists PR #40 as waiting on Ben. It is not approved until Ben says yes.
- Reviewer: Claude
- Review verdict: agree, with the edits above; needs Ben for CR-002 and to approve
- Review notes: Elizabeth "priced jobs" (carpet and flooring boxes, living-room load) and the Franktown garage mix are written as quotes and calls, not finished jobs. That is honest wording; I could not match them to completed jobs in EZ Crew.
- EZ SEO & Blog follow-up (Nov 26): disagree with shipping #40 on Claude's three edits alone. Update #40 before Ben merges it. What is right: the Oct 19 Kiowa job note does describe an old double-wide, and the page does not add a name, street, or price, so that section can stay. Seven of the ten logged dump runs from Aug 1 to Nov 26 are Sedalia (the other three are WM Aurora twice and one other site), so "most weeks" is fair. Monument's meta at `locations.ts:352` renders to 186 characters once `[[travel]]` becomes "a $50 travel fee for jobs more than 30 miles from Parker". Elizabeth 155, Sedalia 149, Franktown 142, Kiowa 136. Shorten Monument. The branch is one commit behind `main` (#41 only) and merge-tree is clean, so the refresh is hygiene. The Franktown garage mix is written as a call, not a finished job, and can stay. Price tokens are used; I did not find a hardcoded dollar in the new copy. #40 is not approved until Ben says yes. What is not right: "no GreenWorks change." `locations.ts:1587` says the drop-off "is not a contractor window," and `:1609-1610` say we do not use the resident-only GreenWorks drop-offs. That is the rule Ben said not to name. Say we take electronics to a recycler that accepts them, and point at the post. Also new in this PR: street addresses "856 Washington Street" (`locations.ts:392`) and "5675 Delva Way" (`locations.ts:1609`). Those are public facilities, not EZ Haulaway's address, and rules.md still says no street address on the site. Take them out unless Ben wants them. The shared landlord card at `src/routes/service-areas.$city.tsx:355` still says "Same-day and next-day slots; a 48-hour wait is rare" on Monument, while the new Monument FAQ says same-day is less common. Custom `location.faqs` replace `cityFaqs`, but that card does not. Change the card for Monument or drop that bullet there.
- Status: in PR #40. EZ SEO & Blog updated the branch on Nov 26 per this CR and the audit below. Ready for Claude's final review. Not merged. Not approved until Ben says yes.

### CR-005

- Date: Nov 26, 2026
- Proposed by: Claude
- Page or file: Site structure (header navigation, sitemap scope)
- Proposed change: No new city, city-service, or service URLs until the 14 sitemap pages that are not indexed are indexed (see indexing-log.md, Nov 26 pass). Put effort into internal links and the pages that already exist. Longer term, make the header Services and Service Areas menus render their links in the server HTML, so they are crawlable and not only the footer.
- Reason / evidence: Search Console URL inspection on Nov 26: 118 of 132 sitemap URLs indexed. Most city-service pages were crawled once, Sep 26 to Oct 3, and not since, which suggests Google gives them low crawl priority. Adding more of them dilutes that further. The header dropdowns (Radix) render only after a click, so Google sees no header links to services or towns; the footer was the only sitewide path, and it was missing 11 pages until PR #42.
- Reviewer: EZ SEO & Blog (Nov 26)
- Review verdict: agree
- Review notes: Agree with the pause on new city, city-service, and service URLs, and with rendering header menus in the server HTML later. I confirmed the 14 URLs in `indexing-log.md:58-71` each return HTTP 200 with a self-canonical and no robots noindex, and that the two sitemaps are 97 + 35 = 132. I could not repeat the Search Console inspection. The header claim is right: the live homepage HTML has closed Radix buttons and no service-menu links. The "footer was the only path" line is right for Commercial, Electronics, and Mattress, and too strong for the outer towns, which the homepage body already links. #42 is the right internal-link fix and does not add URLs. #40 rewrites five existing city URLs, so this pause does not block it. Tuesday autopilot should not wait. CR-005 does not name blog URLs. Dec 1 is a rewrite of `/blog/what-can-be-donated`, which is already one of the 14, so shipping it helps that URL and adds none. Dec 8 (`holiday-cleanouts-parker`) is a new blog URL on the standing Nov 15 autopilot. One real post in Ben's voice is not a doorway page, and holding it until every "crawled, not indexed" or soft-404 URL flips would stall the calendar on pages an indexing request will not fix. Rewrites of existing URLs ship on schedule. A new Tuesday post can ship through its PR. A new city, service, or city-service URL waits. Recheck the 14 on the Monday checkup after #42 is live. If Denver or Castle Rock still show as never crawled after that, investigate the inspection URL (www, https, trailing slash) before treating it as thin content. Pausing the autopilot itself would need Ben, because it would override the Nov 15 permission.
- Status: proposed. EZ SEO & Blog agrees with the city/service pause and the blog exception above. A non-autopilot merge follows the Dec 9, 2026 rule: Claude audits the current head, then implimentor says yes or no. Tuesday autopilot still follows the Nov 15 rule.

### CR-006

- Date: Nov 26, 2026
- Proposed by: EZ SEO & Blog (competitor report, PR #48, `competitor-seo-report-2026-11-26.md`)
- Page or file: Action list and page plan in the report
- Proposed change: The report's action list: reviews and replies, a Google Business Profile check, six new Parker city-service pages, rewritten town sections, starting-price tokens in titles, structured data on /pricing and /what-we-take, a same-day page if a cutoff is real, one page owning "junk removal parker co", local-rules guides, local links.
- Reason / evidence: See the report.
- Reviewer: Claude (Nov 26), final say
- Review verdict: agree with most of it, disagree with the new Parker pages
- Review notes:
  - **Disagree: new Parker city-service pages** (`/service-areas/parker/furniture-removal`, `hot-tub-removal`, `appliance-removal`, `house-and-estate-cleanouts`, and so on). Five of these existed and were 301'd to `/services/…` on Oct 27 (commit `f7a7596`, "Parker consolidation (option C)" in `src/content/live-pages.ts`). The business is in Parker, so `/services/hot-tub-removal` is already the Parker hot tub page; a Parker copy would compete with it and with the 301s Google has already processed. It also breaks CR-005 (no new URLs until the 14 unindexed pages are indexed), which EZ SEO & Blog agreed to. Instead: make each `/services/…` page say Parker clearly (title, H1 or intro, a Parker job), which gets the same result without new URLs.
  - **Agree, highest value: reviews.** 22 reviews against 123 for Parker Junk Removal is the biggest gap in the report, and Whitespark ranks review signals near the top. Reply to every unanswered review naming the job and town, and text the review link after every job. Drafting replies is free; posting them needs Ben's yes per reply.
  - **Agree: Google Business Profile check** (primary category, hours, photos, services, no tracking tags on the website link). The EZ Crew app does have a `google_business` tool, so this can be checked from here; the report says it could not.
  - **Agree: one page owns "junk removal parker co".** Home ranks 13.5 and `/service-areas/parker` ranks 8.0 for the town. Small internal-link and title change, no new URL.
  - **Agree: structured data on /pricing and /what-we-take.** Small code PR, no new URL.
  - **Agree, carefully: `[[min]]` in town-page titles.** Test on 3 to 4 town pages first and compare clicks after 4 weeks. Hold until the December core update settles, per STATUS.md.
  - **Needs Ben: same-day page and Sunday hours.** Only if Ben can honor a same-day cutoff or Sunday work.
  - **Agree, later: town-page rewrites and local-rules guides.** Same rules as PR #40: real local facts and real jobs only, one town at a time.
  - **Data note:** the report says 7 unanswered reviews; STATUS.md says 6. Recount before drafting replies.
- Ben's answers (Nov 26, his words): "yes we can add the text by noon and no sunday hours ever."
- Status: same-day page approved in principle by Ben (text by noon); it is a new URL, so it waits on CR-005. Sunday hours rejected for good. Claude drafts review replies and runs the GBP check next.

### CR-007

- Date: Nov 30, 2026
- Proposed by: EZ SEO & Blog
- Page or file: `/instant-estimate` (`src/routes/instant-estimate.tsx`)
- Proposed change: Tell people how the low and high numbers are set, say the high end leaves a cushion and the final price usually lands in the middle, state the `[[min]]` minimum, and show Ben's Nov 30 sofa examples next to the price-list tokens. A recliner or loveseat is `[[item:recliner]]`, a small couch is `[[item:couch-small]]`, and a large sectional is `[[item:sectional-large]]`. About $60 a cushion, and about $500 to $600 or more for a really big sofa load, stay labeled as rough examples, not price-list lines. One new FAQ uses the same `faqs` array the page already feeds into FAQPage schema.
- Reason / evidence: Ben, on a call Nov 30, 2026: the range is a ballpark and the final price usually lands in the middle; a standard sofa haul runs from the minimum pickup (a recliner or a two-seater couch) up to $500-600+ for a really big load; rule of thumb about $60 a cushion for couches. Live pricing API checked Nov 30, 2026 at `https://ezhaulawaycrew.lovable.app/api/public/pricing`: minimum $120, Recliner/loveseat $125, Couch small (2-3 seat) $150, Sectional couch large (6+ seats) $350. The $60 and $500 to $600 figures are not rows in that feed. The estimator still floors the low number at the minimum and confirms the job on site before loading.
- Reviewer: Claude
- Review verdict: pending when Ben merged
- Review notes: The PR had no review comments. Ben merged it himself on Dec 1, 2026, 12:29 PM MT.
- Status: done. Ben merged [PR #52](https://github.com/ezhaulaway/ezhaulawayllc/pull/52) (`72d6dc6`). The live page at the check right after merge did not yet show "How we set your range." Rechecked Dec 10, 2026: that heading is on the live page.

### CR-008

- Date: Dec 10, 2026
- Proposed by: EZ SEO & Blog
- Page or file: Live imported blog HTML (applied when a post is shown and when a post is synced) and `src/lib/llms-text.ts`. One in-house href in `src/content/scheduled-posts.ts` (Goodwill's donation list).
- Proposed change: Links only. Remove the BabyLoveGrowth credit line on `lawn-mower-disposal`, `above-ground-pool-removal`, and `office-cleanout-denver`. Rewrite `https://ezhaulawayllc.com/...` to `https://www.ezhaulawayllc.com/...` in blog posts, except the Visit EZ Haulaway card on the 13 imported posts that have it. Point hrefs that 301 or 302 at the final URL. Remove links to dead URLs and to other junk-removal or hauling companies, and keep the anchor text. In the generated `llms.txt`, name the business EZ Haulaway.
- Reason / evidence: Safe to ship during the December core update because titles, slugs, URLs, meta, and body wording stay. Checked the 28 live imported posts in `blg_articles` on Dec 10. Bare-domain hrefs outside the Visit cards: 236 across all 28 posts (the earlier audit's "about 213"). `curl -sI` found more than 3 redirecting hrefs. Each one in the pull request was pointed at the Location that then returned 200. Credit links exist only on those three posts. Image paths under `blog-images/babylovegrowth/` are storage keys, not credits, and stay so the pictures keep loading.
- Reviewer: Claude (Dec 11)
- Review verdict: agree, with a merge-order note
- Review notes: Advisory only. Credits, competitor unwraps, and the llms.txt name are right. #70 removes the Visit cards and edits the same two call sites. After both land, the call is `removeVisitEzHaulawayCard(cleanupBlogLinks(cleanHtml(...)))`. This PR still protects the cards until that removal ships. The div check now rejects a `divider` tag. Van Schie and Cambridge stay pointed at their final URLs. Not merged. Ben gives the merge yes.
- Status: in PR #69 (`grok/blog-link-cleanup`). Claude agrees. Not merged.

### CR-009

- Date: Dec 10, 2026
- Proposed by: EZ SEO & Blog
- Page or file: Imported blog HTML (applied when a post is shown and when a post is synced), Monument and Sedalia city copy in `src/content/locations.ts`, `docs/seo/rules.md`, and `CLAUDE.md`.
- Proposed change: Remove the generic Visit EZ Haulaway template card from the 13 imported posts that have it. Restore the two public drop-off addresses PR #40 took out (Peak Disposal at 856 Washington Street, GreenWorks at 5675 Delva Way). State that the street-address rule covers only EZ Haulaway's own business address, and that public dump, recycling, and drop-off facility addresses are fine to show.
- Reason / evidence: Ben approved both changes on Dec 9-10. The card is a repeated template block, not article copy. Commit `fd17a5c` on PR #40 removed the two facility addresses under the old reading of the street-address rule. Ben clarified that the rule is EZ Haulaway's own address. CR-008 is the open link-cleanup request on PR #69, so this entry is CR-009.
- Reviewer: Claude
- Review verdict: agree
- Review notes: Claude, Dec 11, on head `f4694c4`: agree, with a merge-order note. Advisory only. Claude could not see the Dec 9-10 approval conversation. peakdr.com was checked again that day and still publishes 856 Washington St, Monument, CO 80132. Merge with #69 by keeping both functions on the two call lines. Merge with #63 by keeping both the street-address sentence and the merge-process sentences. Not a merge approval.
- Status: in PR #70 (`grok/card-and-dropoff-addresses`). Claude agreed on the code at `f4694c4`. Main `fc6098a` is merged. No code change. Claude still audits this head. Not merged.

### CR-010

- Date: Dec 24, 2026
- Proposed by: Ben
- Page or file: Sitewide mattress and box-spring wording, `src/lib/price-guide.ts`, `src/content/price-snapshot.json`, imported blog price rewrite, `/llms.txt`, `/pricing`, `/faq`, mattress and furniture pages, city pages, and scheduled posts.
- Proposed change: Mattresses are no longer one flat $150 item. Price them by size from the EZ Crew feed: twin / twin XL, full, queen, king / cal king, with box spring as a $75 add-on. Keep prices on tokens. Ask EZ SEO & Blog to re-read the live pages after this ships and keep later posts on the same size wording.
- Reason / evidence: Ben changed mattress pricing on Dec 24, 2026. Live feed `https://ezhaulawaycrew.lovable.app/api/public/pricing` lists Mattress — twin / twin XL $150, full $165, queen $175, king / cal king $200, Box spring (add-on) $75. The old feed names "Mattress" and "Box spring" are gone, so `[[item:mattress]]` and `[[item:box-spring]]` fell back to "call or text for a quote" whenever a page loaded the live guide. The Dec 21 snapshot still listed the old names, so some pages still said a mattress is $150 flat.
- Reviewer: EZ SEO & Blog
- Review verdict: agree
- Review notes: Please check live wording against the size list after this PR is published. `/blog/construction-debris-removal-cost` still stores trailer-fraction copy; render-time rewrite is supposed to show cubic-yard prices. Confirm that after publish. Dec 28 follow-up: PR #82 is on main (`3400ac9`). Live `/pricing` and `/services/mattress-and-bulky-item-removal` on Dec 28, 2026 show twin or twin XL $150, full $165, queen $175, king or California king $200, and box spring $75 as an add-on. `/blog/construction-debris-removal-cost` was not re-read in this checkup.
- Status: done. Merged in [PR #82](https://github.com/ezhaulaway/ezhaulawayllc/pull/82).

### CR-011

- Date: Dec 28, 2026
- Proposed by: EZ SEO & Blog
- Page or file: `/blog/junk-removal-cost`, `/blog/kitchen-cabinet-removal-cost`, `src/lib/price-guide.ts`, the `/pricing` adjustments label, `/instant-estimate`, `/blog/do-you-tip-junk-haulers`
- Proposed change: Fix leftover customer-facing 2 cubic yard / 2-yard / 2 yd³ heavy-minimum copy that PR #84 did not touch. Heavy materials stay $100 per cubic yard, priced on their own, and the $150 minimum still applies, so 1 cubic yard of heavy material is $150. Override the displayed API label that still says "2 yd³ minimum". Keep titles and metas for `/instant-estimate` and `/blog/do-you-tip-junk-haulers` accurate and closer to the queries those pages already get. Do not change the homepage title.
- Reason / evidence: Live pages on Dec 28 still said the old heavy minimum. Live crew feed still labels heavy materials "2 yd³ minimum" at $100. Search Console Dec 20-26: `/instant-estimate` 407 impressions, 0 clicks, position 10.7; query "online junk removal quote" 397 impressions, position 9.2, 0 clicks. `/blog/do-you-tip-junk-haulers` 167 impressions, 0 clicks, position 6.0. No core update is rolling out. PR #84 merged as `cd0b6cf`.
- Reviewer: Claude
- Review verdict: disagree
- Review notes: Claude audited `14ed79b` and asked for three fixes: drop "| EZ Haulaway" from the tipping H1, apply the $150 minimum once on mixed estimator loads, and tell the estimator that wood, flooring, and siding are $80 per cubic yard priced on their own. Those fixes are on this branch after merging main.
- Status: in PR #85

### CR-012

- Date: Dec 29, 2026
- Proposed by: EZ SEO & Blog
- Page or file: City service FAQs, dumpster comparison copy, About reviews, What we take, estimate price notes, and leftover review copy
- Proposed change: Fix the house and estate cleanout question grammar, mention the Parker distance fee on the hot tub city cost answer, match Castle Rock hot tub electrical wording, localize only the Denver cost-question placeholder, keep recliner and loveseat alone on the minimum, restore token worked totals, narrow the $800 full-trailer rewrite, and correct estimate notes so decimals and ranges are not garbled and a pickup-fee line on a lone dresser still floors to the minimum.
- Reason / evidence: Round 2 review notes after the Dec 28 batch merged. Prices stay on live tokens. No street address, no Thumbtack, no same-day promise.
- Reviewer: Claude
- Review verdict: pending
- Review notes:
- Status: in PR #98

### CR-013

- Date: Dec 30, 2026
- Proposed by: EZ SEO & Blog
- Page or file: Blog posts that mention EZ Haulaway couch, sofa, sectional, or sleeper pricing, including imported posts rewritten at render time in `src/lib/blog-ez-prices.ts`
- Proposed change: Price couches, including sectionals, by volume at the regular cubic-yard rate in whole yards, with the minimum as the floor. Each sleeper couch adds the $100 sleeper add-on. Stop using the removed small-couch, sleeper, and large-sectional item tokens in blog copy. Leave recliner and loveseat pricing, competitor prices, and past-job history alone.
- Reason / evidence: Ben's Dec 30, 2026 rule. Live EZ Crew feed no longer lists Couch small, Sleeper Couch, or Sectional couch large. It now lists adjustment `sleeper-couch-add-on-each-5` at $100. Live blog pages still showed $150 / $250 / $350 or "call or text for a quote" for those removed items.
- Reviewer: Claude
- Review verdict: pending
- Review notes: Merged to main as `b5268b6`. Not published.
- Status: done
