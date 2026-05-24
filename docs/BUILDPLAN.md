# Build Plan

> **Status:** Draft
> **Last updated:** 2026-05-24
> **Current phase:** Phase 3 (complete)

---

## Why a build plan exists

Claude Code sessions have a finite context window. The cheaper a session is to start, the better the work tends to be. A good build plan slices the project into phases where each phase:

- Has a single user-visible outcome.
- Touches a bounded set of files.
- Names exactly which docs and files Claude should load to execute it.
- Leaves the repo in a clean, testable state at the end.

That way each phase fits in a focused session — no full-repo loads, no thrashing, no context exhaustion mid-implementation.

---

## Strategy

- **Slicing principle:** Vertical slices aligned to the PRD §8 weekly milestones. Each phase ships a demoable user-visible outcome (login + render, then persistence, then polish), not a horizontal layer.
- **Critical path:** Phase 0 (scaffold + deploy pipeline) and Phase 1 (auth + form + in-memory render) unblock everything. Auth is pulled early because it's the project's biggest technical risk (PRD §7) — better to discover its unknowns in week 2 than to hit them under deadline in week 4.
- **What was deferred on purpose:**
  - Persistence (KV + R2) lives in Phase 2 so Phase 1 can ship without storage plumbing. Phase 1 uses URL-paste for the logo and an in-memory render only.
  - The 4th field (device-type dropdown) lands in Phase 2 with persistence, because the footer it drives is a content/template change tied to the deployed live mode.
  - Color swatches and mode-toggle polish are explicitly Phase 3 — they're the PRD §4 "Should" items, not the Must-haves.
- **`/clear` boundaries:** Every phase boundary is a hint to `/clear` Claude's context before starting the next phase. Load only the files listed under that phase's "Context to load."
- **Out of the plan entirely:** PRD §4 stories #6 (multi-version) and #7 (list view) are "Could" / "wait for signal" — no phase. PRD §4 #8–#10 are "Won't" — no phase.

---

## Phases

### Phase 0 — Scaffolding

**Goal:** A deployed Cloudflare Worker at a public `*.workers.dev` URL serving a 200 OK smoke route. CI-equivalent: `npm test`, `npm run typecheck`, and `wrangler deploy` all work locally.

**Context to load:**
- `CLAUDE.md` (whole file — tech stack and project rules)
- `docs/PRD.md` §6 (technical shape & proposed Cloudflare stack)
- `docs/DESIGN.md` §3 (component approach — informs which deps to install now)

**Files this phase creates/modifies:**
- `package.json` — deps: `hono`, `react`, `react-dom`, `@headlessui/react`, `@heroicons/react`; dev: `wrangler`, `typescript`, `vitest`, `@cloudflare/vitest-pool-workers`, `tailwindcss`, `@cloudflare/workers-types`.
- `wrangler.toml` — Worker name, `main = "src/index.ts"`, `compatibility_date`. No bindings yet.
- `tsconfig.json` — strict TS, Workers types.
- `vitest.config.ts` — `@cloudflare/vitest-pool-workers` configured.
- `tailwind.config.js` + `postcss.config.js` — Tailwind setup, content globs.
- `src/index.ts` — Hono app with a single `GET /` returning `200 "ok"`.
- `src/index.test.ts` — smoke test asserting `GET /` returns 200.
- `README.md` — add the deployed URL and a "how to run locally" section.

**Tests this phase adds:**
- `responds 200 on GET /` — single smoke test against the Worker.

**Done-when:**
- [ ] `npm test` passes.
- [ ] `npm run typecheck` passes.
- [ ] `wrangler dev` serves `GET /` locally returning 200.
- [ ] `wrangler deploy` produces a public URL; URL recorded in `README.md`.
- [ ] Tailwind compiles (build step produces a CSS bundle, even if empty).

**Session budget:** ~1 session.

**Risks / unknowns:**
- React-in-Workers asset serving pattern. Options: server-rendered HTML from Hono + small client hydration, or fully static `dist/` served by the Worker. Decide in this phase — don't defer.
- Tailwind + Workers build pipeline. May need Vite or esbuild. Pick the simpler one and write down why in README.

---

### Phase 1 — "Login, fill, render"

**Goal:** A salesperson can sign in with the shared password, fill the 3-field form (utility name, brand color hex, logo URL), and see the live-mode landing page render with those tokens applied. No persistence yet — refresh wipes state. Matches PRD §8 "Week 2 end."

**Context to load:**
- `docs/PRD.md` §4 stories #1, #2, #3; §6 (auth subsection); §7 (auth risks); §8 (week 2 milestone).
- `docs/DESIGN.md` §2 (info architecture + live-mode structure), §3 (component approach), §4 (visual tokens — both editor and live mode), §5 (accessibility floor + brand-color luminance strategy).
- `src/index.ts`, `wrangler.toml`, `package.json` (existing scaffold from Phase 0).

**Files this phase creates/modifies:**
- `src/auth.ts` — HMAC sign/verify helpers; signing secret from `env.AUTH_SECRET`.
- `src/middleware/requireAuth.ts` — Hono middleware: verify signed cookie or redirect to `/login`.
- `src/routes/login.ts` — `GET /login` renders password form; `POST /login` verifies shared password from `env.SHARED_PASSWORD`, sets `HttpOnly; Secure; SameSite=Lax` cookie.
- `src/routes/app.ts` — `GET /` serves the React app (editor + live mode); gated by `requireAuth`.
- `src/routes/render.ts` — `POST /render` accepts form payload, returns rendered live-mode HTML (or hands tokens to the React client to render — pick one in Phase 0).
- `src/components/PasswordGate.tsx` — single-field login screen.
- `src/components/EditorForm.tsx` — utility name input, `ColorPicker` (hex input only in Phase 1; swatches deferred to Phase 3), logo-URL text input (file upload deferred to Phase 2), Save button.
- `src/components/ColorPicker.tsx` — hex input only for Phase 1.
- `src/components/LandingPagePreview.tsx` — hero / value / CTA / footer per DESIGN §2; accepts `{utilityName, brandColor, logoUrl, deviceType?}` props; footer device-type rendering is a TODO until Phase 2.
- `src/lib/luminance.ts` — `pickTextColor(hex: string): "light" | "dark"` per DESIGN §5.
- `src/styles/globals.css` — Tailwind + Inter font load.
- `.dev.vars` (gitignored) — local `AUTH_SECRET` and `SHARED_PASSWORD`.
- `src/auth.test.ts` — HMAC sign/verify round-trip; tampered cookie rejected.
- `src/middleware/requireAuth.test.ts` — protected route returns 302 to `/login` without cookie.
- `src/routes/login.test.ts` — correct password sets cookie; wrong password 401.
- `src/lib/luminance.test.ts` — light brand colors return dark text and vice versa.

**Tests this phase adds:**
- Auth: HMAC round-trip, tampered cookie rejection.
- Middleware: redirect-to-login when unauthenticated; pass-through when authenticated.
- Login route: 200 + Set-Cookie on correct password; 401 on wrong.
- Luminance: dark text on light brand color, light text on dark brand color.

**Done-when:**
- [ ] `wrangler secret put AUTH_SECRET` and `SHARED_PASSWORD` are set in prod; `.dev.vars` covers local.
- [ ] Visiting any route while unauthenticated redirects to `/login`.
- [ ] Submitting the correct shared password sets a signed cookie and lands on `/`.
- [ ] Filling the 3 form fields and clicking Save renders the live-mode landing page with brand tokens applied (correct color, name, logo URL).
- [ ] Hero text color flips automatically based on brand-color luminance (verify with a near-white and near-black brand color).
- [ ] All tests pass; `npm run typecheck` passes; deployed URL still works.

**Session budget:** 1–2 sessions. Likely 2 — auth alone is one session; form + render + luminance is the second.

**Risks / unknowns:**
- HMAC implementation in Workers: use `crypto.subtle` with `HMAC` over `SHA-256`. Don't roll bytes by hand.
- React-on-Workers asset wiring (carried over from Phase 0). If Phase 0 chose SSR-only, EditorForm is a server-rendered form with a small island for the `LandingPagePreview` toggle. If client-rendered, the app is one bundle.
- Logo URL preview: rendering an external image will pull from arbitrary origins. Acceptable for a demo tool, but flag if a rep enters a URL that hotlinks 404.

---

### Phase 2 — "Saves and survives"

**Goal:** Last save persists across refresh and re-deploy. Logo is a real file upload to R2, not a URL paste. Device-type dropdown (4th field) lands; footer in live mode swaps OEM logos based on selection. Logo upload validates size and format. Matches PRD §8 "Week 3 end."

**Context to load:**
- `docs/PRD.md` §4 stories #4 (persistence) and #5b (device-type field); §6 (KV + R2 subsection); §8 (week 3 milestone).
- `docs/DESIGN.md` §3 (`LogoUpload` spec + logo display behavior), §2 (footer OEM-logo set per device-type), §7 (OEM logos and disclosure).
- `src/routes/render.ts`, `src/components/EditorForm.tsx`, `src/components/LandingPagePreview.tsx`, `wrangler.toml` (existing).

**Files this phase creates/modifies:**
- `wrangler.toml` — add `[[kv_namespaces]]` (binding `CONFIG`) and `[[r2_buckets]]` (binding `LOGOS`).
- `src/storage/config.ts` — `getConfig(env)` / `putConfig(env, config)` against KV key `current-config`. Schema: `{utilityName, brandColor, deviceType, logoKey}`.
- `src/storage/logos.ts` — `putLogo(env, key, body, contentType)` / `getLogo(env, key)` against R2.
- `src/routes/config.ts` — `GET /api/config` returns current config (or null); `POST /api/config` validates and writes.
- `src/routes/logo.ts` — `POST /api/logo` multipart upload, validates `size <= 500KB` and `type in {image/svg+xml, image/png, image/jpeg}`, writes to R2, returns the key; `GET /api/logo/:key` streams from R2.
- `src/components/LogoUpload.tsx` — native file input styled with Tailwind `file:` modifiers; thumbnail preview; client-side validation matching the server.
- `src/components/EditorForm.tsx` — swap logo-URL input for `LogoUpload`; pre-fill from `GET /api/config` on mount; add Headless UI `Listbox` for device-type.
- `src/lib/deviceTypes.ts` — list of device types + the OEM-logo set per type. Use a sensible starting list (e.g. `smart-thermostat`, `ev-charger`, `smart-water-heater`); exact list TBD with sales per PRD §5.
- `src/components/LandingPagePreview.tsx` — footer renders OEM-logo set based on `deviceType`; always-on trademark disclosure per DESIGN §7.
- `public/oem-logos/` — static OEM logo assets (Nest, Ecobee, Tesla, etc.).
- `src/storage/config.test.ts` — KV round-trip; missing key returns null.
- `src/routes/logo.test.ts` — oversized upload rejected; wrong MIME rejected; valid upload returns a key; `GET /api/logo/:key` returns the bytes.
- `src/components/LogoUpload.test.tsx` — client-side validation matches server.

**Tests this phase adds:**
- Config storage: read/write round-trip against the test KV namespace.
- Logo upload: size cap, MIME allowlist, success path returns key.
- Logo serve: round-trip a file through R2.
- Form pre-fill: editor loads with last-saved values.

**Done-when:**
- [ ] Saving the form writes to KV and uploads the logo to R2.
- [ ] Refreshing the page (or re-deploying) restores the last save.
- [ ] Oversized or wrong-format logos are rejected with a visible error message (not just a swallowed error).
- [ ] Switching device-type changes the OEM logos in the live-mode footer; trademark disclosure is always visible.
- [ ] All Phase 1 tests still pass; new tests pass; deployed URL works against prod KV + R2 bindings.
- [ ] **Mid-phase checkpoint:** demo this version to a real sales rep (PRD §8). Capture their feedback in the decision log before starting Phase 3.

**Session budget:** 2 sessions. Likely split as (KV + config route + form pre-fill) and (R2 + LogoUpload + device-type + footer).

**Risks / unknowns:**
- Streaming a multipart upload to R2 from a Worker: PRD §7 flags this as unverified. First task of the R2 session is to verify the pattern with a tiny throwaway endpoint.
- Device-type list isn't finalized with sales. Don't block — start with 3 device types and refactor the list in place when sales confirms.
- OEM logo licensing: PRD §7 / DESIGN §7 specify the trademark disclosure line. Honor it; do not omit.

---

### Phase 3 — "Polished, validated, real"

**Goal:** Color swatches, polished editor/live mode toggle (clean live view with no editor chrome), and any week-3 sales-rep feedback fixes. Matches PRD §8 "Week 4 demo."

**Context to load:**
- `docs/PRD.md` §4 story #5 (color swatches) and #3 (mode toggle); §8 (week 4 milestone).
- `docs/DESIGN.md` §3 (`ColorPicker` spec), §7 (preset swatch curation risk).
- The Phase 2 decision-log entry capturing sales-rep feedback.
- `src/components/ColorPicker.tsx`, `src/components/EditorForm.tsx`, `src/components/LandingPagePreview.tsx`.

**Files this phase creates/modifies:**
- `src/components/ColorPicker.tsx` — add 8–12 curated preset swatches (utility-friendly blues, greens, oranges, reds) alongside the existing hex input.
- `src/components/ModeToggle.tsx` — pen/edit icon button (Heroicons) in a corner; toggles between editor and live mode without re-mounting state.
- `src/components/EditorForm.tsx` — minor restyle so the mode toggle is the only thing visible in live mode.
- `src/lib/swatches.ts` — the curated swatch list as a const.
- Any feedback-driven changes captured in Phase 2's mid-phase checkpoint.
- `src/components/ColorPicker.test.tsx` — clicking a swatch updates the hex value.
- `src/components/ModeToggle.test.tsx` — toggle flips visibility of editor chrome.

**Tests this phase adds:**
- Swatch click → hex update.
- Mode toggle hides/shows editor chrome.

**Done-when:**
- [ ] Clicking a swatch fills the hex input; hex input still works independently.
- [ ] Live mode shows only the landing page + a single small toggle icon — no form, no header, no editor chrome bleeding through.
- [ ] Toggle survives state (switching to live mode and back preserves the form values).
- [ ] All known feedback items from the Phase 2 sales-rep checkpoint are closed (or moved to a "v2 wishlist" section of the decision log with a reason).
- [ ] All tests pass; final walkthrough demo recorded for the sales team.

**Session budget:** ~1 session, plus a half-session of feedback fixes depending on what came back.

**Risks / unknowns:**
- Swatch curation can balloon. Stop at 12. The hex input is the escape hatch.
- "Polish" is open-ended — bias toward the explicit done-when list, not toward new ideas.

---

## Decision log

| Date | Phase touched | Change | Reason |
|---|---|---|---|
| 2026-05-20 | — | Initial plan written from PRD §8 milestones | Slicing principle: vertical-by-milestone; auth pulled into Phase 1 to retire the biggest technical risk early (PRD §7). |
| 2026-05-24 | Phase 3 | Mode toggle implemented as a `?mode=live` URL flag (server-rendered link), not React client state | App is SSR hono/jsx with no client framework. Form values already persist via KV, so a route-level toggle satisfies "state survives switching modes" without adding a client runtime. |
| 2026-05-24 | Phase 3 | `LandingPagePreview` got a `framed` prop (defaults `true`) | Editor mode wants the bordered card + "Live mode preview" label; real live mode wants neither. One component, one switch — cheaper than two components. |
| 2026-05-24 | Phase 3 | Sales-rep checkpoint reframed: demo happens *after* v1 ships, not mid-build | This whole build is a proof of concept for a future project. The PRD §8 "mid-week 3 checkpoint" is treated as a v1-done activity, not a Phase 3 prerequisite. No feedback loop is open during the build. |

---

## Handoff notes

The project is "done" when:

- Public `*.workers.dev` URL is deployed and linked from `README.md`.
- All Must-have user stories from PRD §4 (#1–#4) have green tests in `src/`.
- Phase 3 demo walkthrough recorded and shared with the sales team.
- Architecture diagram (`docs/architecture.md`) reflects the deployed shape: Workers + Hono, KV `current-config`, R2 `logos/*`, signed-cookie auth.
- PRD video + demo video linked from `README.md`.
- Decision log captures any scope changes vs. the original PRD §4 / §5 lists.
