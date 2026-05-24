# Architecture

> Reflects the deployed shape as of 2026-05-24 (Phase 3 complete). Regenerate at the
> end of each week — if this drifts from the code, that's a signal worth a 10-minute review.

```mermaid
flowchart TD
    Rep[Sales rep browser]
    Assets[Static assets<br/>dist/client/styles.css]

    Rep -->|GET CSS| Assets
    Rep -->|HTTP| Worker

    subgraph Worker[Cloudflare Worker — Hono SSR/JSX]
        Login[/login<br/>GET form · POST verify password/]
        Auth{{requireAuth middleware<br/>verify signed session cookie}}
        App[GET /<br/>renders editor or ?mode=live]
        Config[/api/config<br/>GET read · POST validate + save/]
        Logo[GET /api/logo/:id<br/>stream bytes]
    end

    Worker --> Login
    Worker --> Auth
    Auth -->|no / invalid cookie| Login
    Auth -->|valid| App
    Auth -->|valid| Config
    Auth -->|valid| Logo

    Login -->|password OK: set HttpOnly Secure cookie| Rep

    App -->|read current-config| KV[(KV CONFIG<br/>key: current-config)]
    Config -->|read / write config| KV
    Config -->|put logo logos/uuid| R2[(R2 LOGOS)]
    Logo -->|get logos/uuid| R2
```

## How it works

One Hono Worker server-renders everything (Hono JSX, no client framework). `loginRoutes`
is the only unauthenticated path — it constant-time-compares the submitted password against
`SHARED_PASSWORD`, then signs an HMAC-SHA256 session token (keyed by `AUTH_SECRET`) into an
`HttpOnly; Secure; SameSite=Lax` cookie. Every other route group runs the `requireAuth`
middleware first, which verifies that cookie or 302-redirects to `/login`. The single config
record lives in KV under the key `current-config`; logos live in R2 under `logos/<uuid>`.
`GET /` reads the config and renders either the editor form plus a live preview, or — with
`?mode=live` — the bare landing page with no editor chrome.

## Decisions

- **SSR Hono/JSX, no client framework.** Live-mode rendering stays server-side so it
  behaves predictably in a screen-share, and the mode toggle is a `?mode=live` URL flag
  rather than client state. Form values survive the toggle because they're persisted in KV,
  not held in a browser runtime.
- **KV for config, R2 for logos.** Config is a tiny JSON blob read on every page load —
  KV's read-optimized model fits. Logos are binary and served on their own route, which is
  what R2 is for. Splitting them keeps the config record small and cacheable.
- **HMAC signed-cookie auth, not a session store.** A single shared password and a stateless
  signed cookie are enough for a one-rep demo tool. No session table, no per-user accounts —
  `crypto.subtle` HMAC verification is the entire auth surface.

## Constraints & caveats

These are deliberate for a proof-of-concept demo tool, recorded here so future work doesn't
mistake them for bugs:

- **Session tokens do not expire server-side.** `verifySession` validates the HMAC and parses
  the `iat` timestamp but never checks it against a maximum age. The cookie's 30-day `maxAge`
  is enforced only by the browser, so a leaked token stays valid indefinitely on the server.
  Acceptable for a PoC; revisit (compare `iat` to a TTL) before any real-world use.
- **Live mode's logo is behind auth.** `GET /api/logo/:id` runs `requireAuth`, so the
  live-mode `<img>` only loads for a signed-in rep. This is the intended boundary — the live
  page is for the rep's own screen-share, not a public URL to hand to an unauthenticated
  prospect.
- **Exactly one microsite, globally.** The KV key is a literal `current-config`; the app holds
  a single config record with last-save-wins semantics. There is no multi-tenancy, no per-user
  or per-prospect microsite. Any future "save multiple versions" work starts here.
