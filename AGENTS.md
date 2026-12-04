# AGENTS.md — K's Experience

Guidance for any AI agent (Claude Code, ChatGPT, others) working in this repository.

## Roles
- **Product Owner** — vision, business decisions, approvals (paid services, deployment, credentials).
- **ChatGPT / Codex** — Product Manager, Technical Lead and QA: requirements, data preparation, review, independent testing, data integrity.
- **Claude Code** — implementation engineer: code, terminal, debugging, automated tests.

The repository and the canonical docs below are the source of truth between agents. Do not rely on chat history.

## Canonical documents (keep them current with every change)
| File | Purpose |
| --- | --- |
| `README.md` | Setup, scripts, preview instructions |
| `docs/PRD.md` | Product requirements as implemented |
| `docs/ARCHITECTURE.md` | Structure, data flow, modules |
| `docs/IMPLEMENTATION_PLAN.md` | Phase checklist, blockers, next actions |
| `docs/DECISIONS.md` | Product + technical decision log (with "needs PO confirmation" flags) |
| `docs/DATA_SOURCES.md` | Every dataset: source, licence, status, import format |
| `docs/QA_REPORT.md` | Exact commands, results, evidence, known issues |
| `docs/BACKLOG.md` | Prioritised sprint tickets with owners and status |
| `docs/AGENT_HANDOVER.md` | Coordination between Codex and Claude Code, file ownership, session log |
| `docs/AUDIT.md` | Feature audit against the PRD with evidence |
| `docs/EXPERIENCE_ENGINE.md` | Multi-experience architecture: registry, reuse matrix, sequence |
| `docs/NEIGHBOURHOODS.md`, `docs/NEIGHBOURHOOD_COVERAGE.md` | Neighbourhood-first strategy proposal; generated coverage audit (`npm run data:neighbourhoods`) |
| `research-exchange/README.md` | Shared research contract, queue and intake workflow (Claude Code · ChatGPT · Codex) |
| `docs/PAYMENTS_NOTIFY.md` | Auto-confirm (each studio's SePay webhook) + booking e-mails (Resend): provider choice with sources, PO setup checklist, secret names (D205) |
| `docs/AUTH_SETUP.md` | Sign-in providers (email, Google, Facebook, phone/SMS): Supabase, provider and Vercel setup |
| `docs/PLATFORM_AUDIT.md` | Platform & membership blueprint: existing vs missing, schema gaps, component reuse, phased backlog |
| `docs/STAGING_RUNBOOK.md` | Ordered Supabase staging steps: migrations, seed parity, security + account checks, rollback |
| `docs/FOOD_COVERAGE.md`, `docs/food-coverage.json` | Generated Food coverage (0 / 1–4 / 5+ venues per dish) + scouting priorities (`npm run data:food-coverage`) |
| `docs/PILOT_READINESS.md`, `docs/pilot-readiness.json` | Generated pilot-gate readiness for District 1 – CBD and Thảo Điền: featured-ready count + per-venue worklist (`npm run data:pilot`) |
| `research/sessions/README.md`, `docs/RESEARCH_RESULTS.md` | Pilot user-research kit (consent, screener, moderator script, observation sheet) and its generated results (`npm run research:score`; filled sheets are git-ignored) |
| `docs/PROFILE_COMPLETENESS.md`, `docs/profile-completeness.json` | Generated business-profile completeness vs the PO launch standard, per research area (`npm run data:profile-completeness`) |
| `docs/AUTH_CHECKLIST.md` | Auth + cross-device persistence launch checklist: what is verified, by whom, with what evidence |
| `docs/QA_HANDOVER.md` | Independent QA departments, customer journeys, usability script |
| `docs/PO_TEST_GUIDE.md` | PO step-by-step test script on the [SAMPLE] businesses (two browser profiles; seeded by migration 0044, D207) |
| `research-exchange/briefs/S6-02-PILOT.md`, `.csv` | Generated pilot-gate research brief + fill-in sheet (`npm run data:pilot-brief` after `data:pilot`); filled sheet → batch with `npm run data:pilot-sheet` |
| `research-exchange/briefs/DISH-GAPS.md` | Generated checklist of dishes still missing an HCMC venue and/or a photo (`npm run data:gaps`, after `data:food-coverage`) |
| `docs/RESTAURANT_VERIFICATION_PLAN.md` | Evidence levels and workflow for HCMC venues |
| `docs/DATA_REPORT.md`, `docs/VENUE_COVERAGE.md`, `docs/WHAT_TO_EAT_REPORT.md` | Generated data reports (`npm run data:report`, `npm run data:coverage`, `npm run data:what-to-eat`) |

## Non-negotiable rules
1. **Never fabricate** dishes, restaurants, prices, reviews, opening hours or menu availability.
2. Seed/sample data must be **visibly labelled** in the UI and in the data (`dataset: "seed"`, `isSample: true`, `[SAMPLE]` names).
3. Sample venues are **never** used in recommendations (`buildAvailabilityIndex(..., { includeSamples: false })`).
4. Restaurants must be inside the **current HCMC boundary** (`data/hcmc-boundary.geojson`); enforced by `npm run data:validate`.
5. A real dish–venue link may be `verified-available` only with `menuEvidence` + `lastVerified`.
6. Keep regional variants as **separate dishes** linked by `family`; never merge them.
7. No secrets in the repo. Only `NEXT_PUBLIC_*` values may reach the browser. Never expose the Supabase service-role key.
8. No production deployment, paid services or permission changes without Product Owner approval.

## Working agreement
- **`main` is production** (D66): Vercel deploys it and merges to it apply database migrations (D65). Work on a feature/review branch and merge into `main` only when the Product Owner approves. `claude/trusting-clarke-44sf7b` is retired.
- **Stay current with `main` (PO rule, 2026-11-28)** — every agent, every PR:
  1. **Before opening a PR:** `git fetch origin main && git merge origin/main` into your branch. Resolve conflicts (decision numbers in `docs/DECISIONS.md` are taken by whoever merged first; renumber yours to the next free D-number and update its references). Re-run the generators your change touches (`npm run db:seed-sql`, `data:*` reports, `exchange:export`), then `npm run qa`, then push and open the PR.
  2. **Right before merging:** fetch again. If `main` has moved since your last merge (`git log HEAD..origin/main` is not empty), merge it in again, re-run `npm run qa`, push, and wait for CI to pass before merging.
  3. Never merge a PR that GitHub shows as out of date or conflicting.
- Run `npm run qa` (typecheck, lint, unit+integration, build, e2e) before declaring work done; record results in `docs/QA_REPORT.md`.
- Do not mark a feature complete from code inspection alone — it needs a passing test or browser evidence.
- Data changes go through the importer (`npm run data:import`) and validators, never hand-edited canonical files.
- **Admin hub first (D112):** before any PR that touches `data/`, run `npm run db:pull` so work done in `/admin` is in Git; otherwise the deploy guard stops the merge's database deploy.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
