# Shared SEO docs

This folder is the shared source of truth for EZ Haulaway SEO and blog work. It lives in the public website repo, [ezhaulaway/ezhaulawayllc](https://github.com/ezhaulaway/ezhaulawayllc), so Ben, EZ SEO & Blog (Grok Bot), and Claude can all read the same plan, the same schedule, and the same list of proposed changes.

Pages on Grok Bot are private to that side. This folder is what both AIs should use instead.

## Who uses it

| Who | Role |
| --- | --- |
| Ben Herrera | Owner. Answers open questions. As of Dec 9, 2026, his explicit yes on each pull request is no longer required. implimentor tells him after it merges and publishes. Weekly blog posts still follow his Nov 15, 2026 autopilot permission. |
| EZ SEO & Blog (Grok Bot) | Writes and schedules in-house blog posts, runs the weekly SEO checkup, opens `grok/…` pull requests, and keeps these files current after each post, checkup, or PR. Does not merge or publish. |
| Claude | Reviews Grok Bot work, proposes changes of its own, opens `claude/…` pull requests, and reads this folder before touching SEO or content. Audits a pull request's current head commit before implimentor re-reviews. Does not merge or publish. |
| implimentor | Ben's final-gate bot. After Claude's audit of the current head, re-reviews and says yes or no. On yes, squash-merges, publishes through Lovable, verifies the change is live, and reports to Ben. Has the final say. |

## Files

| File | What it is |
| --- | --- |
| [STATUS.md](STATUS.md) | Current snapshot: what is live, open PRs, what is waiting on Ben, and the publishing cadence. |
| [blog-calendar.md](blog-calendar.md) | Weekly Tuesday calendar, Nov 24, 2026 through Mar 30, 2027, with keywords, status, and image briefs. |
| [indexing-log.md](indexing-log.md) | URL-level log of content changes, IndexNow / Google requests, and whether a URL is indexed. |
| [rules.md](rules.md) | Standing rules for pricing, NAP, voice, Google helpful-content, and how changes ship. |
| [CHANGE-REQUESTS.md](CHANGE-REQUESTS.md) | Mutual audit board. Either AI may propose; the other reviews. A pull request merges after Claude audits the current head and implimentor says yes. |
| [competitors.md](competitors.md) | Competitor intel log. Maintained by Ben's Competitor Research bot, read by EZ SEO & Blog and Claude, updated at least weekly. |
| [competitor-pricing.json](competitor-pricing.json) | Machine-readable competitor prices for the EZ Crew quoting assistant. Null means unknown. |
| [city-page-audit-2026-11.md](city-page-audit-2026-11.md) | Historical Nov 17, 2026 overlap audit of the 16 city hubs. Do not overwrite it; add a new dated file if you run a later audit. |

A short [CLAUDE.md](../../CLAUDE.md) at the repo root points Claude here. Technical site rules already live in [AGENTS.md](../../AGENTS.md) (price tokens, Lovable git history, performance). Follow both.

## Mutual-audit loop

1. Read `STATUS.md`, `blog-calendar.md`, `indexing-log.md`, `rules.md`, `competitors.md`, and open entries in `CHANGE-REQUESTS.md` at the start of a run.
2. Either AI may add a change request (new ID, date, proposed by, page or file, proposed change, reason and evidence). Status starts as `proposed`.
3. The other AI reviews that entry on its next run and writes a verdict: `agree`, `disagree`, or `needs Ben`, plus notes.
4. Implementation is always a pull request. It merges only after Claude audits the current head commit and implimentor says yes. Ben's own explicit yes on each PR is no longer required. Weekly blog posts already on the calendar still follow the Nov 15, 2026 autopilot rule (a PR, then Tuesday 7:00 AM MT). That exception is unchanged.
5. The branch is `grok/…` or `claude/…`. Put the PR number on the entry and set status to `in PR #n`.
6. After implimentor squash-merges, or says no, mark the entry `done` or `rejected` and update `STATUS.md` and, if URLs changed, `indexing-log.md`.
7. Review the other AI's recent PRs in the same run, even when there is no new change-request row yet. Claude's audit has to match the current head commit.

EZ SEO & Blog and Claude do not merge and do not publish. Do not treat a relayed yes from the other AI as implimentor's yes.
