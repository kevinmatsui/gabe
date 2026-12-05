# PlayForge autorunner (Months 1–2)

## Development

Requirements: Node 22+, pnpm 10 (`corepack enable`), Docker.

```bash
cp .env.example .env              # local-only values; never commit .env
docker compose up -d              # Postgres, MinIO, ClamAV, Mailpit
pnpm i
pnpm db:migrate && pnpm db:seed
pnpm dev                          # http://localhost:3000
```

Local services (from `docker-compose.yml`):

| Service  | Purpose                         | Address                                  |
| -------- | ------------------------------- | ---------------------------------------- |
| Postgres | app database                    | `localhost:5432` (playforge / playforge) |
| MinIO    | S3-compatible storage (R2 stand-in) | API `localhost:9000`, console `localhost:9001` |
| ClamAV   | malware scanning (clamd)        | `localhost:3310` (first start downloads signatures, takes minutes) |
| Mailpit  | catches all outgoing email      | SMTP `localhost:1025`, UI `localhost:8025` |

Checks (the same ones CI runs as the required `ci` status check):

```bash
pnpm typecheck    # next typegen + tsc
pnpm lint         # eslint (next core-web-vitals + typescript), zero warnings
pnpm test         # vitest unit tests (*.test.ts next to the code)
pnpm e2e          # playwright (builds + starts the app on :3000); needs `pnpm exec playwright install chromium` once
```

Database: schema lives in `lib/db/schema.ts`; `pnpm db:generate` writes a new migration to `drizzle/`, `pnpm db:migrate` applies it. Never edit an existing migration.

Layout: routes, server actions and route handlers in `app/`; domain logic in `lib/<domain>/`; shadcn/ui components in `components/ui/` (add more with `pnpm dlx shadcn@latest add <name>`); e2e specs in `e2e/`.

If Playwright can't download browsers (offline sandbox), point it at an installed Chromium with `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/path/to/chrome pnpm e2e`.

## Autorunner

Claude Code builds the platform task by task from `backlog/tasks.yaml` (25 tasks: T01–T14 = Month 1, T15–T25 = Month 2). Each run of `/build-next`:

1. **Gate:** stops if `ops/PAUSE` exists or too many bot PRs are open.
2. **Fix:** PRs labeled `needs-fix` get fixed first (reviewer findings + failing CI).
3. **Pick:** next tasks whose dependencies are merged (up to 2 in parallel).
4. **Build:** each task in its own worktree: tests first, implement, PR.
5. **Review:** two independent read-only reviewers per PR (security + correctness).
6. **Label:** `review-passed`, or `needs-fix` (fixed next run), or `blocked` after 3 rounds (needs you).

Merging happens only through the `auto-merge` GitHub Action, gated by `ops/autonomy.yaml` and green CI.

## One-time setup (≈1–2 hours, all manual)
1. Create a private GitHub repo, push this folder.
2. Repo settings: enable **Allow auto-merge**; branch protection on `main`: require PRs, require status check `ci`, no direct pushes.
3. Secret `AUTOMERGE_TOKEN`: fine-grained token for this repo only (Contents + Pull requests: read/write).
4. Create labels: `bot`, `task`, `security-sensitive`, `review-passed`, `needs-fix`, `blocked`.
5. Install the Claude GitHub app on the repo so cloud scheduled tasks can open PRs.
6. Create a **cloud scheduled task** (claude.ai/code/routines or `/schedule` in Claude Code) on this repo, every 3 hours:
   > Run /build-next. Then reply with: tasks picked, PRs opened, PRs fixed, anything labeled blocked and what it needs from me.
   Set notifications on so you get a push when a run reports something blocked.
7. Optional cloud environment setup script: install pnpm and Playwright browsers. If the cloud environment has no Docker, agents rely on CI for e2e; that's fine because CI is the merge gate.

## Continuous mode (on/off)
An hourly scheduled task keeps the runner going:
- Each firing runs `/build-next` in rounds, back to back, until nothing is left to fix or build, the backlog is done, or the usage limit is hit.
- **Hitting the usage limit just ends that run.** The next hourly firing picks up where it left off, because all progress lives in PRs, labels and `backlog/done/`.
- **OFF:** create `ops/PAUSE` on main (any content). Every run exits immediately and auto-merge stops. **ON:** delete `ops/PAUSE`.
- **Hard stop:** disable the "PlayForge autorunner" scheduled task in claude.ai.

## First week: stay at level 0
Run `/build-next` once by hand in Claude Code and watch `/workflows`. If the script needs fixing, use `/workflow-authoring`. Review and merge T01–T05 yourself. These set the patterns everything else copies.
Then set `level: 1` in `ops/autonomy.yaml`. Security-sensitive PRs (auth, uploads, player sandbox, payments, admin) still wait for you; everything else merges itself once reviews pass and CI is green.

## Your recurring job (≈15 min/day)
- Merge `security-sensitive` PRs after reading the reviewer comment.
- Answer anything labeled `blocked`.
- Kill switch: create `ops/PAUSE` on main to stop everything; delete it to resume.

## Things only you can do (the runner will stop and ask)
- Stripe account + test keys in the hosting env; Connect settings; later, live keys.
- Cloudflare R2 buckets + the separate game-files domain; hosting project (Vercel/Fly) + env vars.
- Domain name, email sending provider (Resend/Postmark) + DNS.
- Legal text in `content/legal/` (ToS, Developer Distribution Agreement, Privacy, Refunds, DMCA): have a lawyer review before real money.
- Tax/merchant-of-record decision before charging real customers: Stripe Connect alone may leave the platform responsible for sales tax/VAT in many places. Confirm with an accountant (LAUNCH.md will list it).
- Recruiting the first 20–50 developers. The runner builds invite tooling (T23), not relationships.

## Expected pace
Roughly 1–3 tasks merged per day once at level 1, so about 2–4 weeks of wall-clock time for all 25 tasks, depending on fix rounds and how fast you clear security-sensitive PRs. Budget cap per run is in `ops/autonomy.yaml`.
