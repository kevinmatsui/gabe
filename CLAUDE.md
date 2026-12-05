# PlayForge — rules for every agent

Read SPEC.md first. Work comes from backlog/tasks.yaml. One task = one branch = one PR.

## Hard rules
1. If `ops/PAUSE` exists, stop immediately.
2. Never push to `main`, never merge, never force-push. Branch name: `bot/<task-id>-<slug>`.
3. Never use live payment keys or real customer data. Test mode only.
4. Never read, print or commit secrets (`.env*`). Use `.env.example` for new variables.
5. Never weaken a SPEC security requirement to make a test pass. If blocked, open the PR as draft and explain.
6. Don't edit `backlog/tasks.yaml`, `ops/autonomy.yaml`, `SPEC.md`, or `content/legal/*` (owner-only). Propose changes in the PR body instead.
7. Every PR adds `backlog/done/<task-id>.md` with: summary, files touched, how to test, known gaps.
8. Keep PRs focused: only the task's scope. Refactors go in a separate follow-up task proposal.
9. Database changes always ship with a migration; never edit an existing migration.
10. Write tests first for authz, payments, uploads and webhooks.

## Commands
- `docker compose up -d` (Postgres, MinIO, ClamAV, Mailpit for local email)
- `pnpm i && pnpm db:migrate && pnpm db:seed`
- `pnpm typecheck && pnpm lint && pnpm test && pnpm e2e`

## Conventions
- Server actions + route handlers in `app/`; domain logic in `lib/<domain>/`; no business logic in components.
- Zod for all input validation. Money in integer cents with currency code.
- Every admin and money action writes to `audit_log`.
