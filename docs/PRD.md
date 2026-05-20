# Product Requirements Document (PRD)

> **Status:** Draft
> **Last updated:** 2026-05-18
> **Author:** Ana Bogdanova
> **Stakeholder:** Internal sales team selling a white-labeled Demand Response (DR) platform to utilities

---

## 1. The problem

The sales team sells a Demand Response platform to utility companies. The customer-facing enrollment UX is white-labeled per utility, so during sales demos (screenshares or live bid-defense presentations) reps need to show prospects a landing page branded as if it were the prospect's own utility — same logo, same brand color, same utility name.

Today, producing that branded demo page goes through the full engineering SDLC: sales rep → onboarding manager → GitHub issue → PM → team lead → developer → code reviewer → release to dev → QA by PM/onboarding manager → release to prod. This happens roughly **twice a month**. The change itself is trivial — only **three fields ever vary**: logo, brand color, utility name — but the process consumes time from five-plus people and blocks engineering on work that requires no engineering.

The status quo is bad because: (a) it burns expensive engineering and PM hours on what is effectively a config change, (b) it creates lead time the sales team often can't afford ("ASAP" is the standard ask), and (c) it makes the platform look heavier and less flexible than it actually is.

**Constraint:** the generated page must be for demo use only — it must not be something a prospect can take away and forward as if it were a real, live program page.

---

## 2. The user

- **Primary user:** A salesperson on the internal sales team selling the Demand Response platform to electric utilities. B2B SaaS sales rep, tech-savvy by trade (sells software for a living).
- **Their current workflow (being replaced):** Sales rep asks the onboarding manager to produce a branded demo landing page → onboarding manager opens a GitHub issue → routed through PM → team lead → developer → code review → release to dev → QA by PM/onboarding manager → release to prod. Multi-day lead time for what amounts to three config fields.
- **The moment they use the new tool:** Demo prep — typically the day or evening before the demo, occasionally up to a week ahead for a major bid defense or RFI presentation. Rarely last-minute. Calm prep mode, not scramble mode.
- **Technical comfort:** High. Comfortable uploading image files, pasting hex color codes, and judging whether a preview looks right. A color palette / preset swatches would be a nice-to-have, but a raw hex input is acceptable. Finding a utility's logo and brand color via Google is trivial because they're large public-facing companies.
- **Device:** Laptop in a browser (primary). UI should be responsive so a rep could pull it up on a tablet during an in-person bid defense, but laptop is the design target.
- **Secondary users (not the design target):** Onboarding managers and PMs may occasionally use it, but the tool is designed for the salesperson.

---

## 3. What success looks like

- **Must-have outcome (measurable):** A salesperson can produce a branded demo landing page (logo + brand color + utility name) in **under 10 minutes**, unassisted, without filing a ticket or contacting engineering.
- **Aspirational outcome (downstream, not directly measured):** More personalized demos → higher win rate / more customers. We don't try to attribute revenue to this tool; the 10-minute self-service threshold is the bar we defend.
- **The single feature that must work:** The 3-field input flow (logo upload, color picker, utility name). The underlying landing page template already exists; what's *new* is letting sales self-serve. If the input flow is good and reliable, the project succeeds. Everything else is secondary.
- **Kill criterion:** The tool itself becomes a new source of engineering load — i.e., bugs in the builder send sales back to filing GitHub issues to get it fixed. If we end up where we started (engineering in the loop for every demo), shut it down.
- **Not a goal:** This is not a general-purpose landing-page builder, a CMS, or a customer-facing publishing tool. It exists to support live sales demos of the white-labeled DR enrollment UX. Nothing more.

---

## 4. Core user stories

v1 is single-version: there is one branded demo page in the system at a time. Each new save overwrites the previous one. A single shared password (or Cloudflare Access) gates the whole app for the sales team.

1. **[Must]** As a salesperson, I want to sign in to the builder with the team's shared password, so that the app is gated to the sales team without me having to manage a per-user account.
2. **[Must]** As a salesperson, I want to enter a utility's name, upload their logo, and pick their brand color in a single form, so that I can produce a branded demo landing page without engineering involvement.
3. **[Must]** As a salesperson, I want to switch the current page between **editor mode** (form visible) and **live mode** (clean rendered landing page, no editor chrome), so that I can screenshare the live mode during a sales demo without exposing the builder UI.
4. **[Must]** As a salesperson, I want my last save to persist, so that if I close the tab or come back later, the most recent branded version is still there.
5. **[Should]** As a salesperson, I want a small color palette / preset swatches in addition to the hex input, so that I can pick a reasonable brand color quickly without hunting for an exact hex code.
5b. **[Should]** As a salesperson, I want a 4th field — a **device-type dropdown** (e.g., smart thermostat, EV charger, smart water heater — exact list TBD with sales) — so that the rendered page's footer shows the OEM logos that match the program being demoed. Restores a personalization feature that previously existed via a popup on page load; baking it into the builder removes the popup.
6. **[Could]** As a salesperson, I want to save multiple branded versions keyed by utility name, so that I can keep ConEd, PG&E, etc. independently without overwriting each other. _(Wait for signal — only build this if v1 single-version becomes a real bottleneck.)_
7. **[Could]** As a salesperson, I want a list of previously built pages, so that I can re-open one for a follow-up meeting. _(Depends on #6.)_
8. **[Won't — this release]** A visible "DEMO" watermark on the page. Demo-only status is enforced by sales-team policy (URLs are never shown or shared), not by the rendered page.
9. **[Won't — this release]** Per-user accounts, roles, audit logs, "who saved this last" attribution. v2 if real demand emerges.
10. **[Won't — this release]** Live preview that updates as the user types. The form is only three fields; switching into live mode on demand is sufficient.

---

## 5. Out of scope

Explicitly NOT building in v1:

- **Per-user authentication.** Single shared password for the team only. No login screen, no user table, no per-rep ownership of pages. Auth is the leading v2 candidate if usage grows.
- **Multi-version / pool of saved utility pages.** v1 is single-version: one branded page in the system at a time, overwritten on save. Multi-version is a fast follow-up if real demand emerges (current usage of ~2 demos/month doesn't justify it).
- **List view of past saved pages.** Depends on multi-version, so out for the same reason.
- **Live preview that updates as the user types.** With only 3–4 fields, an explicit toggle into "live mode" is sufficient.
- **Visible "DEMO" watermark on the rendered page.** Demo-only status is enforced by sales policy (URLs are never displayed or shared during demos), not by the rendered page.
- **AI helpers.** No "generate marketing copy," no "suggest a brand color from the logo." Tempting but not aligned with the 10-minute self-service goal.
- **Analytics / view tracking** of how often a demo page is shown. Not the problem being solved.
- **Multiple template variants** beyond the existing landing-page template (e.g., pricing pages, FAQ pages). One template only.
- **Sending or sharing pages with prospects** (email, link, export to PDF). The product is explicitly internal demo use only; the URL is never shared.
- **A co-op selection dropdown** (mentioned as a hypothetical future ask from sales). Not committing until a real rep asks.
- **Exact list of device-type dropdown options.** TBD with sales; doesn't change the architecture.

### Predicted scope creep to resist

If a rep asks for any of the following after v1 ships, default to **no** unless multiple reps ask:
- "Can we also customize the hero image?"
- "Can we change the body copy / headline?"
- "Can we add our customer's tagline?"
- "Can we have it on our own subdomain per utility?"

---

## 6. Technical shape

- **Type of app:** Small full-stack web app. Two views inside one app:
  - **Editor mode** — a form with 3–4 inputs (utility name, logo upload, brand color, device-type dropdown) + a "save" button + a toggle to switch into live mode.
  - **Live mode** — a simple landing-page template (designed fresh for this PoC; not adapted from any existing file) rendered with the saved branding applied. No editor chrome visible; this is what gets screenshared.
- **Does it need to store data?** Yes. Two kinds:
  - **Structured config** (utility name, brand color hex, device type, pointer to logo file) — a single record in v1 (single-version design).
  - **Binary file** (the uploaded logo: PNG / SVG / JPG, small — typically under 100 KB).
- **Does it need authentication?** Yes, but minimal. One shared password gates the entire app. No per-user accounts. Implemented as a tiny Workers middleware that checks a signed cookie; if missing or invalid, show a password-entry screen. Cloudflare Access (part of Cloudflare One) is a heavier alternative — only worth it if the org already uses Cloudflare zero-trust.
- **Does it need to call external services?** No. No AI, no email, no third-party APIs in v1.
- **Who pays for hosting?** Comfortably fits the Cloudflare free tier for v1 usage (~2 demos/month, a small sales team). Workers free tier covers 100K requests/day; KV and R2 free tiers far exceed what this app needs. No anticipated cost.

### Proposed Cloudflare stack

| Need | CF Product | Why |
|---|---|---|
| Hosting the web UI + serving the API | **Cloudflare Workers** (with Hono for routing) | One Worker serves the static React assets, the API routes (save/load config, upload logo), and the live-mode page. Matches the existing project setup (per `CLAUDE.md`: Workers + Hono). |
| Structured data (config record) | **Workers KV** | Single key (e.g. `current-config`) → JSON value with `{utilityName, brandColor, deviceType, logoKey}`. KV is the simplest fit for one record, eventually-consistent reads, and write volume of ~2/month. D1 would be overkill for a single row in v1; revisit if/when multi-version is added. |
| Logo file storage | **Cloudflare R2** | R2 is purpose-built for binary blobs. Logos are stored at a key like `logos/{utilityName}.png`; the config record stores the key. No egress fees, free tier covers this comfortably. |
| Auth gating | **Workers middleware (signed cookie)** | One shared password posted to `/login` → server sets an HMAC-signed cookie → middleware verifies on every request. No external auth provider, no user table. **Alternative:** Cloudflare Access if the org already runs Cloudflare One (skip the password screen entirely, use SSO). |
| AI features | **None** | Out of scope for v1. |

### Open technical questions

- **Logo dimensions / format constraints.** Should the builder enforce a max file size, max dimensions, or specific formats (SVG-preferred, PNG/JPG fallback)? Recommendation: enforce a sensible max (e.g., 500 KB, formats `svg/png/jpg`) to keep R2 usage clean and reject obviously-broken uploads early.
- **Device-type dropdown content.** Exact list (smart thermostat / EV charger / smart water heater / battery / ...) is a content decision pending with sales. Doesn't change the architecture.
- **Landing-page template for live mode.** No existing template is being adapted. A simple landing-page layout will be designed fresh for this PoC (see `docs/DESIGN.md`). It needs to accept brand tokens (utility name, brand color, logo, device-type) so the editor can swap them per save.

---

## 7. Risks and unknowns

- **Biggest technical risk: getting signed-cookie auth right.** Custom auth is the classic place to ship a subtle bug — weak HMAC, mishandled cookie attributes (Secure / HttpOnly / SameSite), no rotation strategy for the signing secret. **Mitigations:**
  - Use a well-tested HMAC library; do not roll the crypto by hand.
  - Store the signing secret as a Wrangler secret (`wrangler secret put`), not in code.
  - Set `HttpOnly`, `Secure`, `SameSite=Lax` on the cookie.
  - **Alternative escape hatch:** if the org has Cloudflare One, use Cloudflare Access instead and skip writing auth altogether. This is the safer choice if it's available.
- **Riskiest assumption: "3–4 fields will cover 100% of demos forever."** If sales (or a single insistent rep) starts asking for custom headlines, hero images, taglines, footer text, or per-program copy, the simple form balloons into a CMS. **Mitigations:**
  - The Out of Scope list (Section 5) names the most likely creep candidates so we can say "no" with a reason.
  - Validate the assumption *after* v1 ships by talking to reps — don't speculate.
  - If the assumption breaks, the response is to negotiate scope, not to silently expand the form.
- **What I don't know how to do yet:**
  - Signed-cookie auth middleware in Workers (the biggest unknown).
  - Best pattern for injecting branding tokens (color, logo URL, utility name, device-type) into the fresh live-mode template — likely CSS variables for color + React props/template-string substitution for the rest. Defer until template structure is decided in DESIGN.md.
  - Streaming a file upload to R2 from a Worker (likely a one-pager once read but unverified).
- **What I'm assuming but haven't verified:**
  - A simple landing-page template (designed fresh in DESIGN.md) is enough for the PoC — it doesn't need to match any production landing-page fidelity.
  - Sales will actually adopt a self-service tool rather than continuing to ping onboarding managers out of habit.
  - Cloudflare free tier covers the entire usage pattern (very likely, but worth checking before piling on R2 binaries).
- **Fallback plan if the hardest part takes 2× longer:** the existing engineering process is still in place. If v1 ships late or partially, sales continues to file GitHub issues exactly as today — no regression. This makes the downside of slipping near-zero, so the project can be ambitious on scope without putting sales in a worse position.

---

## 8. Milestones

Three-week plan. Auth is pulled in early because it's the biggest technical risk (Section 7) — better to learn the unknowns in week 2 than to discover them under deadline in week 4.

**Reminder on terminology:** "auth" in this project means a single shared password protected by a signed-cookie middleware. No per-user login, no SSO, no email.

### Week 2 end — "Login, fill, render."
Deployed to a real `*.workers.dev` URL. The full demo flow works end-to-end **except persistence**:
- Workers + Hono project scaffolded and deployed.
- `/login` route accepts the shared password (Wrangler secret); on success, sets a signed `HttpOnly; Secure; SameSite=Lax` cookie. All other routes require the cookie.
- Editor form with 3 inputs (utility name, brand color hex, logo URL — file upload deferred to week 3).
- Submitting the form re-renders the fresh live-mode template (designed in DESIGN.md) with brand tokens swapped in (CSS variable for color, utility name string, logo URL).
- Refresh wipes state (no persistence yet — that's week 3).
- **Visible & demoable:** can show the full login → form → branded page flow to a stakeholder.

### Week 3 end — "Saves and survives."
- Workers KV wired: form save → KV write; page load → KV read → form pre-fills with last save.
- R2 wired: actual logo file upload (not URL paste) → R2 store → live mode renders from R2.
- Device-type dropdown (4th field) added; footer in the rendered template swaps based on selection.
- Logo upload validation (size + format).
- **Mid-week 3 checkpoint:** demo this version to a real sales rep for feedback. Capture whether they'd actually use it and what feels off.

### Week 4 demo — "Polished, validated, real."
- Color palette / preset swatches (the Should).
- Editor mode / live mode toggle polished (clean live view, no editor chrome bleeding through).
- Any feedback fixes from the week 3 mid-checkpoint.
- Final walkthrough demo to the sales team; capture commitments on actual adoption.

### Backup / cut list (if Week 2 slips)

If week 2 cookie-auth takes longer than expected, cut in this order:
1. **First cut:** template-rendering integration. Ship week 2 with just `login → form → "you submitted these values"` echo page. Push template rendering into week 3.
2. **Second cut:** the editor form itself. Ship week 2 with just `login → "you're in" placeholder`. This is the bare minimum for "auth works, deployed."
3. **Do not cut auth** — moving auth to week 4 reintroduces the original risk this plan was designed to avoid.
