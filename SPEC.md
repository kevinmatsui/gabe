# PlayForge — SPEC (codename; rename anytime via `PLATFORM_NAME`)

## Product
A PC/web game store for indie and small developers. Low fees, instant-play browser games first, creator-driven discovery.

**Fee model (MVP):** developers pay 0% platform fee. Payment processing and tax costs are passed through at cost and shown transparently on every payout statement. Revenue later comes from an optional player subscription and paid developer tools (out of scope for M1–M2).

## Scope of this runner: Months 1–2
- **M1 (weeks 1–4):** accounts, developer portal, game pages, web-game hosting and player, browse/search, free games playable end to end.
- **M2 (weeks 5–8):** paid games and payments in TEST MODE, library, payouts ledger, reviews, wishlists, admin/moderation, seed catalog tooling, launch hardening.

Out of scope: desktop launcher, downloadable native builds, cloud saves, achievements, subscriptions, creator affiliate program (M3+).

## Stack
- Next.js (App Router) + TypeScript, Tailwind, shadcn/ui
- Postgres + Drizzle ORM (any hosted Postgres; local via Docker)
- Auth.js: email magic link + Discord + Google
- Object storage: S3-compatible (Cloudflare R2), behind a CDN
- Payments: `lib/payments/` provider interface; first implementation is Stripe (Checkout + Connect Express) in **test mode only**
- Jobs: a queue table + worker (pg-boss or similar) for upload processing, malware scans, emails
- Tests: Vitest (unit), Playwright (e2e); CI on GitHub Actions
- Hosting target: Vercel or Fly.io for the app; game files served from a **separate origin** (e.g. `play-cdn.<domain>`)

## Core data model
`users` (role: player | developer | admin) · `studios` (owner, payout account id, verification status) · `games` (studio, slug, title, tagline, description, tags, age_rating, price_cents, currency, status: draft | in_review | published | delisted) · `builds` (game, version, kind: web, storage_key, entry_file, size, scan_status, is_live) · `media` (game, type: cover | screenshot | trailer_url, storage_key, order) · `orders` (buyer, game, amount, fees_breakdown JSON, provider ids, status) · `entitlements` (user, game, source: purchase | free | key) · `reviews` (user, game, recommended bool, body, status) · `wishlists` · `payout_ledger` (studio, order, gross, processing_fee, tax, net, status) · `reports` (target, reason, status) · `audit_log`

## Security requirements (non-negotiable)
1. Uploaded web games run ONLY on the separate game origin, inside `<iframe sandbox="allow-scripts allow-pointer-lock allow-same-origin">` (same-origin applies to the game origin only), with a strict CSP. Game code must never run on the main app origin or see its cookies.
2. Every upload is size-limited, type-checked, unzipped server-side with path-traversal protection, malware-scanned (ClamAV) and only then marked `scan_status = clean`. Unclean builds never go live.
3. Payments: test keys only. Live keys are added by the owner by hand; code must refuse to start in production with test keys and vice versa.
4. Webhooks verified by signature; all money state changes are idempotent and logged in `audit_log`.
5. Authorization checks on every developer and admin route (studio ownership). Covered by tests.
6. No secrets in the repo, logs or client bundles.

## Legal/ops items the code must support (content provided by the owner)
Terms of Service, Developer Distribution Agreement (acceptance recorded per studio), Privacy Policy, refund policy page, DMCA contact page, 13+ age gate at signup.

## Definition of done (every task)
Typecheck, lint, unit tests and e2e for the touched flow pass in CI; migrations included; no TODOs left on the critical path; screenshots of UI changes attached to the PR.
