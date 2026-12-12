# Claude

This is the public website repo for EZ Haulaway (https://www.ezhaulawayllc.com). Ben Herrera owns it.

Before any SEO, content, or blog work:

1. Read [AGENTS.md](AGENTS.md). It is the technical contract for this repo (Lovable git history, price tokens, performance, live-page allow-list). Do not conflict with it.
2. Read everything in [docs/seo/](docs/seo/README.md), especially [docs/seo/rules.md](docs/seo/rules.md), [docs/seo/STATUS.md](docs/seo/STATUS.md), [docs/seo/blog-calendar.md](docs/seo/blog-calendar.md), [docs/seo/CHANGE-REQUESTS.md](docs/seo/CHANGE-REQUESTS.md), and [docs/seo/competitors.md](docs/seo/competitors.md).

How to work with EZ SEO & Blog (Grok Bot):

- The shared plan, Tuesday blog calendar, indexing log, and proposed changes live in `docs/seo/`. Grok Bot updates those files after posts, checkups, and PRs. Read them instead of inventing a parallel plan.
- Log your proposals in `docs/seo/CHANGE-REQUESTS.md` using the format in that file. Review Grok Bot's open proposals and recent `grok/…` pull requests in the same run, and write your verdict there.
- Grok Bot will review your `claude/…` pull requests the same way.
- Each AI audits the other's PRs before they go live and logs the verdict in the PR-audit log in `docs/seo/CHANGE-REQUESTS.md` (Ben, Nov 26). Claude's audit is of the PR's current head commit. Any push after that audit needs a fresh audit.
- Implementation is always a pull request. Ben's own explicit yes on each PR is no longer required (Ben, Dec 9, 2026). A PR merges after Claude audits its current head commit and implimentor re-reviews and says yes. implimentor has the final say, then squash-merges, publishes through Lovable, verifies it is live, and tells Ben afterward. Weekly blog posts already on the calendar still follow the Nov 15, 2026 autopilot rule: a PR, then the Tuesday 7:00 AM MT publish.

Branch and safety rules:

- Name branches `claude/…`.
- Do not merge and do not publish. implimentor does that after Claude's audit of the current head and implimentor's yes. Never force-push or rewrite published history.
- Never hardcode prices. Never edit the EZ Crew pricing source. Site copy uses `[[min]]` / `[[load:N]]` / `[[item:…]]` / `[[adj:id]]` tokens only.
- Never add EZ Haulaway's own street address, a customer name, a Thumbtack profile, or a BabyLoveGrowth credit. Public dump, recycling, and drop-off facility addresses are fine to show.
- If a task is already covered by an open `grok/…` PR, comment or add a change request; do not open a competing PR for the same pages.
