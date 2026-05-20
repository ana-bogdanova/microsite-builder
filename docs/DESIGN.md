# Design Brief

_This file is the source of truth for UI/UX decisions on this project. Fill it out with the `design-brief` skill after the PRD is solid. Keep it short — a design brief is a compass, not a spec._

## 1. Visual identity

This brief is primarily about the **editor mode** (the internal tool used by sales reps). Live mode is a separate, simpler landing-page template addressed in §2 — it inherits the visual language of the editor but is content-driven and brand-token-driven.

**Mood (4 adjectives):** energetic, confident, sharp, on-brand. The editor should feel like a product worth using, not a back-office form. A rep at 9pm prepping for tomorrow's demo should trust the output because the tool itself feels polished.

**Reference apps:**
- **Ramp (lead)** — premium B2B SaaS polish. Confident sans-serif typography, neutral palette with one warm accent, small craft details (subtle borders, hover states, depth). This is the tiebreaker reference: when stuck on a design choice, "what would Ramp do?" is the answer.
- **Square (supporting)** — borrow the *generous whitespace* and *card-based layouts*. Keeps the Ramp polish from feeling cold or dense.

**Anti-references:**
- **Salesforce Lightning** — premium signal but heavy, slow, panel-cluttered.
- **Booking.com** — pressure CTAs, banner-ad density, cheap-feeling under the gloss.
- **Discord** — dark, playful, gamer-vibe; wrong register for B2B.

**Brand constraints:** None. Standalone internal tool — free to pick whatever colors/fonts fit the mood. No company logo, no enforced brand palette.

## 2. Information architecture

**Primary screens (top-level routes):**
- `/login` — single-password gate. Unauthenticated requests anywhere else redirect here.
- `/` — the main app. Toggles internally between **editor mode** (form visible) and **live mode** (clean landing-page render). Same URL; mode is component state. A small pen/edit icon in a corner switches modes.

**Navigation model:** No real navigation. Two routes total; no top nav, no side nav, no menus. The mode toggle inside `/` is the only "navigation-like" affordance and it's a single icon button.

**The hero screen:** The **editor mode** at `/`. Within 3 seconds of landing there, a rep should see:
1. The four-field form (utility name, brand color, logo upload, device-type dropdown) — center column.
2. A clear primary action: a **Save** button and a **View live** toggle.
3. A small affordance showing the last-saved utility's name (so they know what's currently in the system).

If they only ever see this screen, they should know exactly what to do without reading instructions.

### Live-mode landing-page structure

Designed fresh for this PoC. Should *look like a plausible utility DR-enrollment landing page* — consumer marketing register, brand-color-forward, friendlier than the editor (utilities sell to homeowners, not engineers). Visually distinct from the editor's Ramp-inspired aesthetic.

Sections, top to bottom:

1. **Hero band** — solid brand-color background. Utility logo on a white card (centered). Headline (generic, e.g. *"Save energy. Earn rewards."*) and a subhead in tinted text.
2. **Value section** — light background. 2–3 cards explaining "How it works." Generic copy; no per-utility customization.
3. **CTA section** — large brand-color button (*"Enroll Now"* / *"Get Started"*). One personalized line above it referencing the utility name (e.g. *"Join thousands of {Utility Name} customers..."*).
4. **Footer** — OEM logos for the selected device-type (smart thermostat → thermostat OEMs; EV charger → charger OEMs; etc.) + small disclaimer line.

Brand tokens injected: `utilityName` (string), `brandColor` (hex → CSS variable), `logoUrl` (image src), `deviceType` (drives footer OEM logo set).

Keep it to one scroll-length on a laptop — every extra section is more code and more brand-token plumbing for marginal demo value.

## 3. Component approach

- **Framework:** React.
- **Component library:** [Headless UI](https://headlessui.com/). Specifically used for:
  - `Listbox` — the device-type dropdown (4th field). Better keyboard nav and styling control than a native `<select>`.
- **Styling:** Tailwind CSS.
- **Icons:** Heroicons. One icon set for the whole app; no mixing.

### Custom components (built from scratch)

Kept deliberately short. Each one is a "build it or find a library" decision; for the PoC we're building, not pulling in libraries.

- **`ColorPicker`** — a small grid of preset brand-color swatches plus a hex input. Click a swatch to set, or type a hex. ~1 hour. No library.
- **`LogoUpload`** — a native `<input type="file">` styled with Tailwind (custom button look using `file:` Tailwind modifiers). Shows a thumbnail preview of the selected logo. Validation: accept `image/svg+xml, image/png, image/jpeg`; max ~500 KB.
- **`LandingPagePreview`** — the live-mode landing page (hero / value / CTA / footer). Receives brand tokens as props. The biggest single piece of custom UI in the app.
- **`PasswordGate`** — single-field login screen. Trivial.

### Logo display behavior

When rendered in the hero card (live mode), the logo is constrained by CSS:
```
max-width: 320px;
max-height: 120px;
object-fit: contain;
```
A 4000×4000 upload renders at a sane size, no distortion. The original file stays original in R2; no client-side resizing in v1.

### Why this stack

Headless UI gives accessibility (focus management, ARIA, keyboard nav) for free. Tailwind makes styling decisions explicit in markup. Heroicons removes "which icon set?" as a decision. Together they let an AI-assisted developer move fast without shipping inaccessible junk.

shadcn/ui was considered but skipped — it composes Headless UI under the hood and would add a dependency layer the PoC doesn't need. If you later want polished defaults without writing as much Tailwind, shadcn is the natural upgrade path.

## 4. Visual tokens

### Editor mode

| Token | Value | Notes |
|---|---|---|
| Primary | `slate-900` (`#0F172A`) | Near-black for primary buttons and headings. Ramp-style "primary = near-black, not bright." |
| Accent | `amber-500` (`#F59E0B`) | One warm accent. Used for the **Save** button and key affordances. Echoes Ramp's warm/gold without copying it. |
| Neutrals | Tailwind `slate-50` / `100` / `200` / `500` / `700` / `900` | Backgrounds, borders, body text. |
| Semantic | `emerald-600` (success) / `amber-500` (warning) / `red-600` (danger) | Used sparingly. |
| Body font | **Inter** (Google Fonts), fallback to system sans | Clean, neutral, Ramp-adjacent. |
| Display font | Same as body — **Inter**. Use weight (`600` / `700`) for hierarchy, not a second face. |
| Radius | `rounded-lg` (8 px) everywhere — cards, buttons, inputs | Soft but not pillowy. One radius across the app. |
| Shadow | `shadow-sm` at rest; `shadow-md` on hover/focus | Subtle depth only. No big drop shadows. |
| Spacing scale | Tailwind defaults | No customization. |

### Live mode (the landing page)

Same typographic system (Inter everywhere). The big differences:

- **Primary color is the utility's brand color**, injected per-render as a CSS variable (`--brand`). Used for the hero band background, the CTA button, and tinted accents in the subhead.
- **No accent color** — the utility's brand color carries all the visual weight; we don't introduce a second color that fights with it.
- **More whitespace** than the editor. Sections breathe; this is consumer marketing register, not a dense tool.
- Same `rounded-lg` radius and same shadow scale, for cohesion.

### Font loading

Load Inter once at the app root (Google Fonts `<link>` or self-hosted via Tailwind's preflight). Both editor and live mode inherit from the same `<html>` font stack — no per-route font setup.

## 5. Accessibility floor

All five non-negotiables apply to this project. None is hard to commit to.

- **Keyboard navigable end-to-end.** Every action reachable via Tab / Shift+Tab / Enter / Space. Headless UI's `Listbox` handles the device-type dropdown; custom components (`ColorPicker`, `LogoUpload`) must support keyboard equally.
- **WCAG AA contrast on all text.** 4.5:1 for body text, 3:1 for large text. See the brand-color note below.
- **Visible labels on form inputs.** Every form field has a real `<label>`. No placeholder-as-label.
- **Visible focus states.** Use Tailwind's `focus:ring-2 focus:ring-offset-2` on every interactive element. Never `outline: none` without a replacement.
- **Color is never the only way to convey information.** Error states pair red with an icon and/or text; success with a check + text.

### Brand-color contrast strategy (live mode)

The utility's brand color drives the hero band background. Some utilities have very light colors (Florida Power & Light bright yellow) and some very dark (Duke Energy navy), so a fixed text color (always white, or always dark) breaks for half the cases.

**Approach:** compute the brand color's relative luminance at render time; if luminance > a threshold (~0.5), render hero text dark (`slate-900`); otherwise render it white. ~20 lines of code, robust across any brand color a rep might pick.

This matters specifically because utility audiences are visual — they may not ask about ADA conformance during a demo, but they *will* notice illegible white-on-yellow at a glance. The auto-luminance pick is a self-defending design.

## 6. Responsive strategy

- **Primary target:** laptop, 1280 px+ (sales reps work on laptops during demo prep).
- **Smallest design target:** tablet, ~768 px (in-person bid defense on an iPad).
- **Phone (<640 px):** not a design target. Layout must reflow to a single column and remain *usable*, not pretty. A rep on a phone in a pinch shouldn't be blocked.
- **Breakpoints:** Tailwind defaults — `sm` 640, `md` 768, `lg` 1024, `xl` 1280. No customization.

### What reflows

**Editor:**
- `lg`+: form is a centered single column (~640 px wide) with generous side whitespace.
- `md`–`lg`: form fills more of the width, ~80% of viewport.
- `<md`: full-width with reduced padding. Already a vertical stack, so no structural change — just sizing.

**Live mode:**
- **Hero band:** stays full-width at all sizes. Logo card scales down; headline font scales from `text-5xl` (lg+) → `text-4xl` (md) → `text-3xl` (sm).
- **Value cards:** 3 in a row at `lg`+ → 2 columns at `md` → 1 column stacked at `<md`.
- **CTA section:** centered button; padding scales down.
- **Footer OEM logos:** a wrapping flex row at all sizes; logos auto-wrap to multiple rows as width shrinks.

## 7. Risks & unknowns

- **Brand-color luminance edge cases.** The auto-pick text-color algorithm (light vs. dark on the hero) will look fine for most colors but may waver on weird midtones (muddy olive, dark mustard, washed-out teal). Mitigation: test with 6–8 real utility brand colors in week 3; manually tune the threshold if needed.
- **Live-mode landing page may feel "too generic."** A minimal 4-section page (hero / value / CTA / footer) might underwhelm a sophisticated utility audience used to dense, content-rich pages. Mitigation: keep the design crisp and intentional rather than padded. If week-3 sales feedback says it bombs, add one more section (a testimonial band or stats row).
- **Color picker preset swatches are a guessing game.** If the curated set doesn't include a color a rep needs, they always fall back to typing hex. Mitigation: keep the swatch set small (8–12), curated for common utility brand colors (blues, greens, oranges, reds), and always show the hex input alongside the swatches.

### OEM logos and disclosure

- **Use real OEM logos** in the footer (Nest, Ecobee, Tesla, etc.) — they make the demo convincing.
- **Required disclosure** in the footer: a small line covering **Resideo, Google Nest, and Tesla** trademarks. Always-on (not conditional per device-type) — simpler and more conservative on compliance. Suggested copy:
  > _Resideo, Google Nest, and Tesla are trademarks of their respective owners. This page is for demonstration purposes only._
- The disclosure sits at the bottom of the footer in a small (`text-xs`), muted (`text-slate-500`) line.

## 8. Out of scope (for v1)

- **Dark mode.** One theme only.
- **Animations beyond default Headless UI transitions.** No motion library, no page transitions, no Framer Motion. Subtle hover/focus transitions on buttons and inputs only.
- **Custom illustrations or icons beyond Heroicons.** No bespoke artwork. If a needed icon doesn't exist in Heroicons, use a text label.
- **A logo / brand system for the builder app itself.** No "Microsite Builder" wordmark, no marketing site. Login screen and editor header use plain text.
- **Internationalization.** English only. No i18n plumbing.
- **Print styles.** Nobody prints this.
- **Email-style design** for any notifications. v1 has no notifications.
- **Right-to-left layout support.**
- **Loading skeletons or sophisticated empty states.** Plain spinners and one-line text are sufficient for v1.
- **A visual style guide or Storybook.** This DESIGN.md *is* the style guide for v1.
