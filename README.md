# Microsite Builder

A small full-stack web app that lets a utility sales rep build a co-branded microsite landing page for a demo screen-share. Deployed on Cloudflare Workers.

🔗 **Live site:** https://microsite-builder.mail-for-anastasia.workers.dev
🎥 **PRD video:** _to record after Week 1_
🎥 **Demo video:** _to record by Week 4_

## Run locally

Prerequisites: Node 20.3+, `wrangler login` (one-time).

```bash
npm install
npm run dev
```

`npm run dev` runs the Workers local runtime (`wrangler dev`) and the Tailwind watcher in parallel. Visit http://localhost:8787 — Phase 0 just returns `ok` from `GET /`.

## Build & deploy

```bash
npm test          # Vitest, running inside the real Workers runtime
npm run typecheck # tsc --noEmit
npm run build     # Compiles Tailwind to dist/client/styles.css
npm run deploy    # Builds + wrangler deploy
```

After your first `npm run deploy`, paste the `*.workers.dev` URL into the "Live site" line above.

## Architecture

Phase-0-relevant decisions; full plan in [docs/BUILDPLAN.md](docs/BUILDPLAN.md).

- **Asset serving:** Hono renders HTML server-side; React loads as small client-side islands once the editor lands in Phase 1. Chosen over a fully-static SPA so live-mode rendering can stay server-side and behave well in screen-shares.
- **Build pipeline:** Standalone Wrangler + Tailwind CLI (plus esbuild later, for client islands in Phase 1). Picked over Vite for fewer moving parts in a 3-week PoC; revisit if HMR pain shows up.
- **Types:** `wrangler types` generates `worker-configuration.d.ts` (gitignored); replaces the older `@cloudflare/workers-types` package per Wrangler 4's recommendation.
- **Node + Wrangler pinning:** `wrangler@4.85.0` and `@cloudflare/vitest-pool-workers@0.15.2` so the project runs on Node 20.3+. Wrangler 4.88+ requires Node 22. Bump these together when you upgrade Node.
- **Compatibility date:** `2026-05-01` — the newest date supported by both `wrangler dev`'s bundled workerd and the Vitest pool's miniflare.

## Storage and auth — not yet wired

- **Auth (Phase 1):** Single shared password → HMAC-signed cookie. Secrets via `wrangler secret put AUTH_SECRET` and `wrangler secret put SHARED_PASSWORD`; local values in `.dev.vars` (gitignored).
- **KV `CONFIG` (Phase 2):** Single `current-config` key holding `{utilityName, brandColor, deviceType, logoKey}`.
- **R2 `LOGOS` (Phase 2):** Uploaded logo files.

## Project docs

- [docs/PRD.md](docs/PRD.md) — what we're building and why
- [docs/DESIGN.md](docs/DESIGN.md) — UI/UX brief: tokens, components, a11y floor
- [docs/BUILDPLAN.md](docs/BUILDPLAN.md) — phased build plan, one session per phase
