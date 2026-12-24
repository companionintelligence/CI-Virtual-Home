# Companion Intelligence — Canonical UI Style Guide

> **Private & Confidential — Property of Lifescope Inc. Do not distribute.**
>
> **Repo:** CI-Common · **Package:** `@companionintelligence/tokens` (`styles/tokens`)
> **Last audited:** 2026-09-15 — prose reconciled against `tokens.json`, the generated stylesheets, the lint gate and every consumer's default branch.

<!-- gen:version:start -->
> **Generated against `@companionintelligence/tokens` 1.6.0** — every table below is regenerated from `styles/tokens/src/tokens.json` by `node styles/scripts/gen-token-docs.mjs`; `docs:check` fails CI if they drift.
<!-- gen:version:end -->

> **⭐ CI-Common is the single physical source of the shared design system.**
> This file is the **written** canon. The token *values* it describes live in exactly one
> hand-edited place — [`styles/tokens/src/tokens.json`](tokens/src/tokens.json) — and every
> other notation is **generated** from it: `tokens.css`, `globals.css` and
> `tailwind-preset.cjs` by [`gen-css.mjs`](tokens/scripts/gen-css.mjs); the Rust / Python /
> bash / Swift / Kotlin / Android targets by [`gen-targets.mjs`](tokens/scripts/gen-targets.mjs);
> the tables in this file, `colors.md`, `typography.md`, `tokens/README.md` and the agent
> skill by [`gen-token-docs.mjs`](../styles/scripts/gen-token-docs.mjs). The per-repo
> `docs/UI-STYLE-GUIDE.md` copies (CI-Hub, CI-Portal, CI-Marketplace) are one-line pointers
> to this file. When the prose changes, it changes here and nowhere else.

> **⭐ Reference implementation:** [`@companionintelligence/ui`](../packages/ui)
> (`packages/ui`) is the shared React component kit that realizes this style guide in code —
> shadcn conventions, `cva` + `cn()`, light/dark via the `.dark` class. It references only
> semantic tokens (no `--ci-*`, no heat, no literal hex), which is the bar every shared
> component is held to.

---

## 1. Principles

1. **One brand, one token set.** Every CI surface is themed from a single set of
   shadcn-compatible CSS variables. The brand color is **CI phthalo** (a deep teal-green), applied
   through `--primary`. Surfaces are neutral; phthalo is the everyday accent that carries identity.
   **`--heat`** (`#ff3f00`) is the rare burned orange — Voice orb, one marketing CTA per view,
   manifesto marks. Never wash backgrounds orange. Never replace `--primary` with heat.
   Marketing and documentation surfaces (the public website, the docs site, the store) take
   their identity from the logo's three ring colours and the rules in §3.6, §4.1, §7.5 and
   §7.6 instead.
2. **Authored once, delivered as CSS.** Tokens are authored in `tokens.json` and delivered as
   CSS custom properties (`@theme inline` + `:root` / `.dark`). Components consume the CSS
   variables — `bg-primary`, `var(--card)` — never a JS value and never a literal. The JS entry
   (`import { tokens } from '@companionintelligence/tokens'`) exists for tooling, generators and
   contrast checks, not for styling components.
3. **shadcn/ui conventions.** Components are built on accessible primitives, composed with
   `class-variance-authority` (cva) and merged with `cn()` (`clsx` + `tailwind-merge`).
4. **Light & dark are first-class.** Theme is a `.dark` / `.light` class on `<html>`. Every
   themed token is defined for both modes; the few that are deliberately mode-*independent*
   (heat, the ramp and accents, level, category, QR) say so in §3. Never hard-code a hex in a
   component when a token exists.
5. **Bounded token surface.** Canon is exactly what `tokens.json` holds: the shadcn semantic set
   + phthalo primary, **heat**, the **logo ring colours** and **call to action**, the **teal ramp** and **accent hues**, **semantic status**, the
   **level** and **category** scales, **QR** surfaces, the **`--ci-*` app surfaces**, gradients,
   radius and elevation. Nothing else is canon. A repo may add **local extensions** under its
   own prefix (§11) — they are not canon and must not leak into shared components.

## 2. Tech stack (canonical baseline)

| Concern           | Canonical choice                                                        |
| ----------------- | ----------------------------------------------------------------------- |
| Framework         | React 19                                                                |
| Styling           | Tailwind CSS v4 (CSS-first `@theme`)                                    |
| Component pattern | shadcn/ui (cva + `cn`)                                                  |
| Primitives        | Accessible headless primitives (Radix UI / Base UI)                     |
| Icons             | `lucide-react`                                                          |
| Font              | Manrope 400 / 500 / 600 / 700 (UI) and for headings · Manrope 200 / 300 display-only · Archivo Black available as `--font-display` |
| Class merge       | `clsx` + `tailwind-merge` via `cn()`                                    |
| Toasts            | `sonner`                                                                |

## 3. Color tokens

Tokens are declared as CSS custom properties and exposed to Tailwind via `@theme inline`
(`--color-*: var(--*)`). Components reference the **semantic** names (`bg-primary`,
`text-muted-foreground`, `border-border`), never raw values. Every token in `tokens.json` has a
Tailwind utility on both paths — the v4 `@theme` block and the v3 preset are generated from
the same lists — so if a utility resolves on one it resolves on the other.

`--primary` is **CI phthalo**. This is the single most important token in the system and the one
most likely to drift — the lint gate fails a build on any other value.

### 3.1 Semantic set (light `:root` / dark `.dark`)

<!-- gen:semantic-tokens:start -->
| Token                      | Light (`:root`) | Dark (`.dark`) | Role                                                   |
| -------------------------- | --------------- | -------------- | ------------------------------------------------------ |
| `--background`             | `#e1e8e5`       | `#020f18`      | App background (mist / navy shell)                     |
| `--foreground`             | `#0a222e`       | `#e8f2f4`      | Body text                                              |
| `--card`                   | `#f6f8f7`       | `#051f26`      | Card surface                                           |
| `--card-foreground`        | `#0a222e`       | `#e8f2f4`      | Card text                                              |
| `--popover`                | `#fcfffe`       | `#143e48`      | Popover surface                                        |
| `--popover-foreground`     | `#0a222e`       | `#e8f2f4`      | Popover text                                           |
| **`--primary`**            | **`#0a6358`**   | **`#3ae7ba`**  | **CI phthalo (light) / sage (dark) — primary actions** |
| `--primary-foreground`     | `#f0fdf4`       | `#041620`      | Text on primary                                        |
| `--secondary`              | `#eff6f3`       | `#051c22`      | Secondary surface                                      |
| `--secondary-foreground`   | `#0a222e`       | `#e8f2f4`      | Text on secondary                                      |
| `--muted`                  | `#eff6f3`       | `#073038`      | Muted surface                                          |
| `--muted-foreground`       | `#3a524b`       | `#b6ced3`      | Muted text                                             |
| `--accent`                 | `#f2f8f6`       | `#0a2e38`      | Hover / accent surface                                 |
| `--accent-foreground`      | `#0a222e`       | `#e8f2f4`      | Text on accent                                         |
| `--destructive`            | `#b31319`       | `#fe9390`      | Danger — the one red                                   |
| `--destructive-foreground` | `#f8fafc`       | `#041620`      | Text on danger                                         |
| `--border`                 | `#dfe6e3`       | `#00080c`      | Borders (decorative)                                   |
| `--input`                  | `#76877f`       | `#658986`      | Input borders (must clear 3:1)                         |
| `--ring`                   | `#0a6358`       | `#3ae7ba`      | Focus ring (must clear 3:1)                            |
<!-- gen:semantic-tokens:end -->

### 3.2 Chart series and sidebar

Series 1 is the **brand primary** in both modes, so a single-series chart is phthalo (mint in
dark). Heat is the **fifth** light series and appears only when a chart genuinely needs all
five — that is the one place heat is sanctioned outside §3.4's "once per composition" rule.
Dark charts stay entirely within the teal family.

<!-- gen:chart-sidebar-tokens:start -->
| Token                          | Light     | Dark      | Note                                                       |
| ------------------------------ | --------- | --------- | ---------------------------------------------------------- |
| `--chart-1`                    | `#0a6358` | `#3ae7ba` | Series 1 = the brand primary                               |
| `--chart-2`                    | `#d03b74` | `#dcb87a` |                                                            |
| `--chart-3`                    | `#4a2f26` | `#5aa9f0` |                                                            |
| `--chart-4`                    | `#7f6128` | `#f07aa5` |                                                            |
| `--chart-5`                    | `#c43000` | `#f1e7e4` | Series 5 = heat (light) — only when a chart needs all five |
| `--sidebar`                    | `#cfd5d3` | `#000a13` | Sidebar surfaces track the main set                        |
| `--sidebar-foreground`         | `#0a222e` | `#e8f2f4` | Sidebar surfaces track the main set                        |
| `--sidebar-primary`            | `#0a6358` | `#3ae7ba` | Sidebar surfaces track the main set                        |
| `--sidebar-primary-foreground` | `#f0fdf4` | `#041620` | Sidebar surfaces track the main set                        |
| `--sidebar-accent`             | `#dae1de` | `#0a2e38` | Sidebar surfaces track the main set                        |
| `--sidebar-accent-foreground`  | `#0a222e` | `#e8f2f4` | Sidebar surfaces track the main set                        |
| `--sidebar-border`             | `#c2c8c5` | `#00080c` | Sidebar surfaces track the main set                        |
| `--sidebar-ring`               | `#0a6358` | `#3ae7ba` | Sidebar surfaces track the main set                        |
<!-- gen:chart-sidebar-tokens:end -->

### 3.3 Color notation

`tokens.json` records every value in **hex** (`#rrggbb`) — the stable, tool-universal reference
that every contrast checker and design tool reads natively. `--primary` additionally carries
its **oklch** source beside the hex, and a contract test round-trips the pair so they can never
disagree (two releases once shipped an oklch that converted to a different teal). The generated
stylesheets emit hex. Never introduce a third notation (HSL triplets, named colors) in a token
declaration; the lint gate normalizes any notation it finds, but the canon is written once.

### 3.4 Heat — burned orange (theme-stable)

`--heat` does not flip in `.dark`. Use it **once per composition**: the Voice orb, one primary
marketing CTA per view, a manifesto mark. Phthalo stays `--primary` everywhere else.
`--heat-foreground` is the ink on heat fills; `--heat-deep` is hover; `--heat-glow` is a
`color-mix()` of heat for orb / CTA bloom. The two pre-canon oranges (`#ff6600` on the public
site, `#f75001` on the Voice orb) are retired and the gate names them.

<!-- gen:heat-tokens:start -->
| Token               | Value                                              | Usage                                                |
| ------------------- | -------------------------------------------------- | ---------------------------------------------------- |
| `--heat`            | `#ff3f00`                                          | Rare burned accent (theme-stable)                    |
| `--heat-foreground` | `#070707`                                          | Ink on heat fills                                    |
| `--heat-deep`       | `#c43000`                                          | Hover / pressed ember                                |
| `--heat-glow`       | `color-mix(in srgb, var(--heat) 42%, transparent)` | Orb / CTA bloom (a `color-mix()` of heat, not a hex) |
<!-- gen:heat-tokens:end -->

### 3.5 Accessibility & contrast

Contrast is a property of a **pairing** — text or a graphic against the _specific_ surface it
sits on — not of a token in isolation. Verify the pairing. **WCAG 2.1 AA is the pass/fail gate,
and the token-contract test enforces it** for every foreground/surface pair in the semantic set,
the status set and heat, in both modes:

- **Normal text** (< 24px, or < 18.66px bold): **≥ 4.5:1**.
- **Large text** (≥ 24px, or ≥ 18.66px / 14pt bold): **≥ 3:1**.
- **Focus indicators and UI components / graphical objects** (WCAG 2.4.11 & 1.4.11): **≥ 3:1**
  against adjacent colors.

The marketing roles' measured pairings, including the two known shortfalls (the call to action's
white text, the primary button's hover), are in §3.6.

Treat **AAA (7:1)** as an aspiration for sustained body copy where it comes for free; AA is the
line that must not be crossed. Fix contrast **at the token layer** — adjust the semantic token once
and every component inherits it — never per-component. (That is how the two parked failures
from 2026-08-26 were closed on 2026-09-15: light `--destructive` darkened hue-for-hue, dark
`--destructive-foreground` switched to navy ink, light `--info` darkened.)

**Two nuances to bake in:**

1. **Borders.** Purely **decorative** borders and dividers are _exempt_ from the 3:1 rule. But a
   border that is the **only** indicator of a control — an input outline, a selected/active state —
   must meet **3:1**, and so must the **focus ring** against whatever background it appears over.
   (So `--border` may sit below 3:1, but `--input`, selected states, and `--ring` may not, in the
   contexts where they carry meaning.)
2. **Dark mode.** WCAG 2.1's relative-luminance math can **mis-rank perceived contrast** on dark
   surfaces. Tune dark-mode pairings by eye and cross-check against **APCA** (the WCAG 3 draft
   contrast model), but keep **WCAG 2.1 AA as the compliance gate**.

### 3.6 Logo ring colours, links, labels and the call to action

The logo mark has three rings. Their colours are tokens in their own right, on the current logo's
evened ramp (`#066c80`, `#1fa89e`, `#3ae7ba`): literals, the same in light and dark. The middle and
light rings equal `--aqua` / `--aqua-light`, which follow the mark, and the contract test keeps
the pairs equal. The previous ramp's middle and light, `#00a9a7` and `#72ddd4`, are retired from
the mark; the public website's `theme.css` still carries them until it consumes these tokens.

> **Open point.** `assets/scripts/validate-manifest.mjs` lists every mark hex, `#066c80` included,
> as logo-only in asset files, while this section puts `--mark-deep` on buttons, links and labels.
> The manifest rule and that use need reconciling. The roles built on them (links, labels, the hairline, the ghost button)
depend on the ground and are declared in both `:root` and `.dark`, so a nested `.dark` panel
resolves them against its own `--foreground`.

<!-- gen:mark-tokens:start -->
| Token                           | Value                                           | Use                                                                                   |
| ------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------- |
| `--mark-deep`                   | `#066c80`                                       | Outer ring. Primary button fill; links and labels on light grounds                    |
| `--mark-mid`                    | `#1fa89e`                                       | Middle ring                                                                           |
| `--mark-light`                  | `#3ae7ba`                                       | Inner ring. Links and labels on dark grounds                                          |
| `--cream-ground`                | `#f7f9fa`                                       | Light page ground for marketing and docs surfaces; white panels sit on it. Light only |
| `--cta`                         | `#069b5b`                                       | Accent call to action fill (weight 600 label)                                         |
| `--cta-foreground`              | `#ffffff`                                       | Text on the call to action                                                            |
| `--cta-hover`                   | `#05824c`                                       | Call to action hover                                                                  |
| `--button-primary`              | `var(--primary)`                                | Primary button fill (flat)                                                            |
| `--button-primary-foreground`   | `var(--primary-foreground)`                     | Text on the primary button                                                            |
| `--button-primary-hover`        | `color-mix(in srgb, var(--primary) 84%, white)` | Primary button hover: 16% toward white                                                |
| `--button-primary-shadow`       | `var(--shadow-sm)`                              | Primary button shadow                                                                 |
| `--button-primary-shadow-hover` | `var(--shadow-md)`                              | Primary button shadow on hover                                                        |
| `--button-primary-lift-hover`   | `translateY(-1px)`                              | Primary button lift on hover                                                          |
<!-- gen:mark-tokens:end -->

<!-- gen:role-tokens:start -->
| Token                         | Light                                                    | Dark                                                     | Use                                    |
| ----------------------------- | -------------------------------------------------------- | -------------------------------------------------------- | -------------------------------------- |
| `--link`                      | `var(--primary)`                                         | `var(--primary)`                                         | Text links                             |
| `--link-hover`                | `var(--foreground)`                                      | `var(--foreground)`                                      | Text links on hover                    |
| `--label-ink`                 | `var(--mark-deep)`                                       | `var(--mark-light)`                                      | Labels (the tracked uppercase caption) |
| `--hairline`                  | `color-mix(in srgb, var(--foreground) 12%, transparent)` | `color-mix(in srgb, var(--foreground) 12%, transparent)` | Borders, rules, stat-tile top rule     |
| `--button-ghost-foreground`   | `var(--foreground)`                                      | `var(--foreground)`                                      | Ghost button text                      |
| `--button-ghost-border`       | `color-mix(in srgb, var(--foreground) 30%, transparent)` | `color-mix(in srgb, var(--foreground) 30%, transparent)` | Ghost button outline                   |
| `--button-ghost-border-hover` | `var(--foreground)`                                      | `var(--foreground)`                                      | Ghost button outline on hover          |
| `--button-ghost-hover`        | `color-mix(in srgb, var(--foreground) 5%, transparent)`  | `color-mix(in srgb, var(--foreground) 5%, transparent)`  | Ghost button hover fill                |
<!-- gen:role-tokens:end -->

- **Text links and labels use `--mark-deep` on light grounds and `--mark-light` on dark grounds**
  (`--link`, `--label-ink`), and go to the foreground colour on hover (`--link-hover`). Nav
  links, footer links, button labels and card titles are not text links and keep their own colour.
- **`--mark-deep` is the one brand fill** on marketing surfaces: the primary button (§7.5) and
  panels that need a brand ground. There is no gradient version of it.
- **`--cta` (`#069b5b`) is the call to action**, in the role `--heat` plays on surfaces that keep
  heat: one per view, the first action of a hero. White on it is **3.59:1**, below AA for
  body-size text; this is the owner's decision (October 2026), so set it at weight 600, as a
  button label only, and do not use `--cta` as a text colour.
- Contrast, measured: white on `--mark-deep` 6.06:1; `--mark-deep` on `--background` 5.72:1 and on
  `--card` 5.65:1; `--mark-light` on the dark `--background` 11.68:1 and on `--card` 8.67:1;
  `--mark-deep` against the dark `--background` 3.04:1 (enough for a fill, not for text). White on
  the primary button's hover mix is 4.39:1, a hair under 4.5:1 at button sizes. `--mark-mid` is
  not a text colour on light grounds (2.77:1 on `--background`).

## 4. Typography

- **Family:** `Manrope, system-ui, sans-serif` (token `--font-sans`, Tailwind `font-sans`).
  **Headings and display type are Manrope too** (`--font-heading`, Tailwind `font-heading`).
  **Archivo Black** (`--font-display`, `font-display`) stays available — Voice titles, oversized
  numerals — but it is no longer the default heading face; it falls back to Manrope when not
  loaded.
- **Weights.** UI surfaces load exactly **400 / 500 / 600 / 700**. **Manrope 200 ExtraLight and
  300 Light are canon for display composition only** — oversized numerals at extreme scale (the
  surreal register) and the stat numeral (300, §4.1). They are never a body, label or control
  weight, they are not in `MANROPE_WEIGHTS`, and the Manrope-only Google Fonts href does not
  load them; the display href (`displayGoogleFontsHref`) does.
- **Tracking.** Manrope sets `--font-letter-spacing: 0.2pt` and `--font-word-spacing: 0.4pt` —
  apply both alongside the family (both stylesheets do this on `body`).
- **Root size is `17px`.** Both `tokens.css` and `globals.css` set `html { font-size: 17px }`,
  so every rem-based size — Tailwind's whole type and spacing scale included — is 6.25% larger
  than the browser default. This is deliberate (appliance screens read at a distance) and
  org-wide; do not "fix" it locally, and design at 17px.
- **Custom sizes** (Tailwind `fontSize` extension): `xxs` = `0.625rem`, `tiny` = `0.5rem`.
  Use only for micro-labels/badges.
- Use Tailwind's default type scale (`text-sm`, `text-base`, …) for everything else. Body copy is `text-sm`/`text-base`.
- Long-form markdown uses `@tailwindcss/typography` (`prose`).

<!-- gen:font-weights:start -->
| Weight | Name       | Set     | Used for                          |
| ------ | ---------- | ------- | --------------------------------- |
| 200    | ExtraLight | display | Display only — oversized numerals |
| 300    | Light      | display | Display only — stat numerals      |
| 400    | Regular    | UI      | Body copy                         |
| 500    | Medium     | UI      | Buttons, labels, UI controls      |
| 600    | SemiBold   | UI      | Headings, emphasis                |
| 700    | Bold       | UI      | Page titles, strong emphasis      |
<!-- gen:font-weights:end -->

### 4.1 Type scale (marketing and documentation surfaces)

Manrope throughout, at the 17px root. `--type-<role>` is the size; `-weight`, `-tracking`,
`-leading` (and, for the label, `-transform`) sit beside it, and Tailwind gets `text-display`,
`text-title`, `text-lede`, `text-body`, `text-label` and `text-stat` that carry size, weight,
tracking and line height. Tailwind cannot carry the label's case: add `uppercase` with `text-label`.
The label has no line height of its own; it takes the line height around it.

<!-- gen:type-scale:start -->
| Token               | Size                                       | Weight | Tracking   | Line height | Transform |
| ------------------- | ------------------------------------------ | ------ | ---------- | ----------- | --------- |
| `--type-display`    | `clamp(2.2rem, 3.5vw + 0.5rem, 3.55rem)`   | 500    | `-0.025em` | 1.04        | —         |
| `--type-title`      | `clamp(1.6rem, 1.9vw + 0.55rem, 2.12rem)`  | 500    | `-0.02em`  | 1.12        | —         |
| `--type-lede`       | `clamp(1.05rem, 0.2vw + 0.95rem, 1.12rem)` | 400    | —          | 1.5         | —         |
| `--type-card-title` | `1.1rem`                                   | 600    | —          | 1.3         | —         |
| `--type-body`       | `17px`                                     | 400    | —          | 1.45        | —         |
| `--type-label`      | `13px`                                     | 600    | `0.12em`   | —           | uppercase |
| `--type-stat`       | `clamp(2rem, 1.9vw + 1rem, 2.6rem)`        | 300    | `-0.03em`  | 0.95        | —         |
<!-- gen:type-scale:end -->

- **Display** is the page or hero headline, weight 500 (not bold, not Archivo Black). **Title**
  is a section title. **Lede** is the paragraph under either, weight 400.
- **Body** is 17px with a 1.45 line height (the website's); list items in prose stay at 1.3; the Manrope tracking from this section still applies.
- **Label** is the tracked uppercase caption: eyebrows, stat captions, form labels. 13px, weight
  600, 0.12em, in `--label-ink` or the muted foreground. Never use it for sentences, and do not
  number it: an eyebrow is "Companion Hub", not "02 · Companion Hub".
- **Stat numeral**: weight 300, `-0.03em`, line height 0.95, in the foreground colour (§7.6).
- **Card title** is the title of a card, panel or product tile: 1.1rem, weight 600, line height
  1.3, no tracking, sentence case (`.ci-card__title`, Tailwind `text-card-title`). Page and section
  titles are never uppercase display type; a store or product page uses display and title too.
- **Lists in prose** sit a third tighter than the paragraphs around them: list items at line height
  1.3 (`--type-body-list-leading`), no margin between items, no top margin on a nested list
  (`.ci-prose`).

## 5. Radius & elevation

- **Base:** `--radius: 0.625rem` (10px). The scale extends it in both directions; the
  Tailwind `rounded-*` utilities map onto it.
- **Default control radius** is `rounded-md` / `rounded-lg`. Pills use `rounded-full`.
- **Marketing radius scale** (public website, docs site, store): **controls 3px** — buttons and
  inputs (`--radius-control`, `rounded-control`); **cards 5px** (`--radius-card`, `rounded-card`);
  **images inside cards 3px** (`--radius-media`, `rounded-media`). The scale is additive: `--radius`
  stays `0.625rem` and the app kit (`@companionintelligence/ui`) keeps using it. A marketing
  surface does not mix the two scales on one page.
- **Elevation** is conveyed with the brand shadows — `shadow-sm` / `shadow-md` / `shadow-lg`
  are phthalo-tinted in light and neutral-black in dark, and `--shadow-elev-1..3` alias them for
  app surfaces (dark `elev-3` adds a 1px inner highlight). Avoid heavy drop shadows.
- A custom `transition-radius` (animating `border-radius`) is available from the Tailwind config.

<!-- gen:radius-tokens:start -->
| Name               | Value                        |
| ------------------ | ---------------------------- |
| `--radius`         | `0.625rem`                   |
| `--radius-sm`      | `calc(var(--radius) - 4px)`  |
| `--radius-md`      | `calc(var(--radius) - 2px)`  |
| `--radius-lg`      | `var(--radius)`              |
| `--radius-xl`      | `calc(var(--radius) + 4px)`  |
| `--radius-2xl`     | `calc(var(--radius) + 10px)` |
| `--radius-control` | `3px`                        |
| `--radius-card`    | `5px`                        |
| `--radius-media`   | `3px`                        |
<!-- gen:radius-tokens:end -->

<!-- gen:shadow-tokens:start -->
| Token         | Light                                                                      | Dark                                                                   |
| ------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `--shadow-sm` | `0 1px 2px rgba(4, 22, 32, 0.04), 0 4px 12px -4px rgba(10, 99, 88, 0.05)`  | `0 1px 2px rgba(0, 0, 0, 0.22), 0 4px 12px -6px rgba(0, 0, 0, 0.28)`   |
| `--shadow-md` | `0 1px 3px rgba(4, 22, 32, 0.05), 0 6px 18px -6px rgba(10, 99, 88, 0.07)`  | `0 1px 3px rgba(0, 0, 0, 0.24), 0 6px 18px -8px rgba(0, 0, 0, 0.32)`   |
| `--shadow-lg` | `0 2px 4px rgba(4, 22, 32, 0.05), 0 10px 24px -8px rgba(10, 99, 88, 0.08)` | `0 2px 4px rgba(0, 0, 0, 0.26), 0 10px 24px -10px rgba(0, 0, 0, 0.36)` |
<!-- gen:shadow-tokens:end -->

## 6. Iconography

- Library: **`lucide-react`** only. Do not mix icon sets.
- Default inline size: **`size-4`** (16px). Use **`size-5`** for prominent/standalone interactive icons.
- Icons inherit `currentColor`; align with `mr-2` / `gap-*`, never absolute positioning except for
  the sun/moon theme-toggle crossfade pattern.

## 7. Components & variants

All interactive components are shadcn-style: a headless primitive + cva variants + `cn()`.

### 7.1 Button (canonical)

Base: `inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium`
with focus-visible ring and `disabled:opacity-50`.

**Canonical variants** (semantic-token driven):

| Variant       | Style                                                              |
| ------------- | ------------------------------------------------------------------ |
| `default`     | `bg-primary text-primary-foreground` (phthalo), hover `bg-primary/90` |
| `secondary`   | `bg-secondary text-secondary-foreground`, hover `/80`              |
| `outline`     | `border border-input bg-background`, hover `bg-accent`             |
| `ghost`       | hover `bg-accent text-accent-foreground`                           |
| `destructive` | `bg-destructive text-destructive-foreground` (solid), hover `/90`  |
| `link`        | `text-primary underline-offset-4 hover:underline`                  |

**Canonical sizes:** `default` (h-9, `px-4 py-2`), `sm` (h-8, `px-3 text-xs`), `lg` (h-10, `px-8`),
`icon` (`size-8`). Default variant/size: `default`/`default`.

Repos may add extra variants/sizes as **documented local extensions** (§11), but the
six variants and four sizes above must exist and behave as specified everywhere.

Marketing and documentation surfaces use the marketing buttons in §7.5 instead of the app kit's
`default` / `outline`.

### 7.2 Badge (canonical)

`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium`, variants
`default` (bg-primary), `secondary`, `destructive`, `outline`.

### 7.3 Card, Input, Dialog, Dropdown, Tabs, Table, Tooltip, Skeleton, ScrollArea, Sheet, Separator, Alert, Avatar, Switch, Checkbox, Select

Standard shadcn primitives. Use the shared implementations; theme strictly through tokens.
`glass-container` is a shared CI utility surface and should look identical across repos.

### 7.4 Authoring rules

- Compose classes with `cn(...)`; never string-concat class names.
- Variants via `cva`; expose `VariantProps` typing.
- One component per folder/file; co-locate `*.test.tsx`.
- Reference tokens, not raw colors. A literal hex in a component is a bug unless it is a
  documented local extension token (§11) — the lint gate warns on every one it finds.
- **One red.** `--destructive` is the error / danger / destructive color everywhere. The
  `--ci-danger` surface token aliases it (as `--ci-success` / `--ci-warning` alias
  `--success` / `--warning`); there is no second red to reach for.

### 7.5 Marketing buttons

For the public website, the docs site and the store. None uses a gradient, glass or blur. Only the
primary button has depth: a soft `--shadow-sm` at rest, and on hover a 1px lift
(`translateY(-1px)`) with `--shadow-md`. Ghost and call to action stay flat: no shadow, no
transform on hover or press. White panels sit on the light page ground `--cream-ground`
(`#f7f9fa`), which marketing and docs surfaces choose explicitly; `--background` and `--card`
are unchanged. Radius is `--radius-control` (3px). Label Manrope 500
(600 on the call to action), no case change.

| Button | Fill | Text | Border | Hover |
| ------ | ---- | ---- | ------ | ----- |
| Primary | `--button-primary` (`--primary`: `#0a6358` light, `#3ae7ba` dark) | `--button-primary-foreground` (`--primary-foreground`) | none | fill `--button-primary-hover`: 16% mixed toward white, `--button-primary-shadow-hover` (`--shadow-md`), `--button-primary-lift-hover` (`translateY(-1px)`) |
| Ghost | transparent | `--button-ghost-foreground` (the foreground colour) | `--button-ghost-border`: the foreground at 30% | border `--button-ghost-border-hover` (the foreground), fill `--button-ghost-hover` (foreground at 5%) |
| Call to action | `--cta` (`#069b5b`) | `--cta-foreground` (white), weight 600 | none | fill `--cta-hover` |

One call to action per view, the first action of a hero. Every other button on the page is
primary or ghost. `@companionintelligence/marketing/marketing.css` implements all three as
`.ci-btn`, `.ci-btn--primary`, `.ci-btn--ghost` and `.ci-btn--cta`; use it before writing a
local copy. The site's header button is the **header variant**: `.ci-btn--primary.ci-btn--header`,
primary without shadow or lift, hover 18% toward white.

### 7.6 Marketing surfaces and layout

- **Hairlines, not shadows.** A card, panel, table or rule is bordered with `--hairline` (the
  foreground at 12%) on the page ground or `--card`. No glass, no backdrop blur, no gradient and
  no drop shadow on a marketing surface; an elevated look comes from the hairline and spacing.
  Hover on a bordered card strengthens the border towards the foreground, nothing else.
- **Stat tile**: a top hairline rule, a light-weight numeral (`--type-stat`, weight 300, in the
  foreground colour) and a tracked label (`--type-label`) in the muted foreground. No fill, no
  border on the other three sides, radius 0. `.ci-stat`, `.ci-stat__value` and `.ci-stat__label`.
- **12-column grid, 24px gutters.** The outer margins are each one column wide, so content sits
  in columns 2 to 11 (`--grid-margin` is one column plus one gutter). Under **900px** the layout
  collapses to full width with a 16px margin and gap, and every block spans all columns.
  `.ci-container` applies the margins; `.ci-grid` is the 10-column grid inside it, and
  `.ci-rule` is a hairline across it.

- **Tags** are squared, never pills: an outlined caption at `--radius-control`, 0.68rem, weight
  700, 0.08em, uppercase, in `--label-ink` (`.ci-tag`). On these surfaces `rounded-full` is for
  avatars and status dots only; the app kit's pill badges (§7.2) are unchanged.
- **Tables** (`.ci-table`, inside `.ci-table-wrap` and `.ci-table-scroll`; the rules apply only
  inside the wrap, so a bare `<table class="ci-table">` in old content is left as it is). The base table is
  left-aligned at the surrounding text size, so a table inside prose keeps its reading size;
  `.ci-table--matrix` adds the comparison layout (centred 0.79rem cells, row-head widths, the
  highlighted column). Together:
  - a hairline box at `--radius-card` on the page ground; no fill, shadow, gradient or grid
    texture;
  - body text in the foreground, sentence case, no monospace and no tracking (a matrix: 0.79rem,
    header 0.76rem); header row weight 700 on `--card`;
  - cells padded 13px × 12px (12px × 9px under 640px), a hairline under each row;
  - row headers left-aligned, weight 600, in `--label-ink`, on `--card`, 190–205px wide (175px
    under 640px);
  - one highlighted column for our own product: a `--mark-deep` header with white text and
    `--mark-mid` at 9% under it;
  - yes / limited / no as ✓ in `--label-ink`, ◐ in `--warning` and — in the muted foreground,
    each with an `aria-label`;
  - notes and sources under the table at 0.78rem in the muted foreground, links as text links;
  - a wide table scrolls inside a focusable region with an `aria-label`; it never shrinks
    its text to fit.

  Measured in both colourways: white on the highlighted header 6.06:1, `--label-ink` on `--card`
  5.65:1 (light) / 8.67:1 (dark), `--warning` on the page ground 6.01:1 / 11.03:1. `AiComparisonMatrix`
  in `@companionintelligence/marketing` renders on it. The older `.ci-compare-matrix` in
  `marketing.css` (dark, monospace, gradient) predates this rule, no component uses it any more,
  and it is kept only for existing embeds.

<!-- gen:layout-tokens:start -->
| Token            | Value                                       | Meaning                                                                                           |
| ---------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `--grid-columns` | `12`                                        | Columns across the viewport                                                                       |
| `--grid-gutter`  | `24px`                                      | Column gap (`16px` under 900px)                                                                   |
| `--grid-margin`  | `calc((100vw - 11 * gutter) / 12 + gutter)` | Each outer margin: one column plus one gutter, so content is columns 2 to 11 (`16px` under 900px) |
<!-- gen:layout-tokens:end -->

- Text links follow §3.6; a label follows §4.1.

## 8. Theming

- **Mechanism:** class on `<html>` — `.dark` or `.light`. Tailwind dark variant is
  `@custom-variant dark (&:is(.dark *))`.
- **Provider:** a `ThemeProvider` storing the choice in `localStorage` under key **`vite-ui-theme`**,
  resolving `system` via `matchMedia('(prefers-color-scheme: dark)')`.
- **No-flash:** apply the stored theme class before React hydrates (inline head script or equivalent).
- **Canonical default:** `system`. A surface may force a default (the CI-OS captive portal and
  the HUDs are dark-only); record it as a local extension (§11).
- **Colour schemes:** a second axis beside light and dark. `data-colorway` on `<html>` picks one of
  four — **Slate**, **Phthalo** (the canon in `tokens.json`, no attribute needed), **Walnut** and
  **Cocoa** — each with a light and a dark mode, defined in `src/colorways.css` and held to WCAG 2 AA by
  `colorways.test.ts`. Hub and the Portal both offer all four; the choice is stored per app
  (`ci-hub-colorway`, `portal-colorway`).

## 9. Feedback (toasts)

- Canonical library: **`sonner`**, mounted once as `<Toaster />` near the app root, theme-synced
  to the active theme.
- Use `toast.success` / `toast.error` / `toast` for transient feedback; never `alert()`.
- The look is fixed by `@companionintelligence/ui`'s `Toaster` (the Hub and the Portal keep copies in
  step with it): bottom centre, a popover card from the tokens at `text-sm`, and an outline icon per
  type in the success, destructive, warning and info colours. Use `toast.warning` / `toast.info`
  rather than a bare `toast` so every toast carries an icon.

## 10. Motion

- Use `tailwindcss-animate` / `tw-animate-css` utilities and short, subtle transitions
  (`transition-colors`, `transition-all` ≤200ms).
- Respect `prefers-reduced-motion`; any ambient/background animation must be reduced-motion-safe
  and ideally opt-in.

## 11. Governance

- **This document is prose canon; `tokens.json` is value canon.** Edit values there, run
  `pnpm --filter @companionintelligence/tokens gen:css`, `pnpm docs:gen`, `pnpm gen:color-sheet`
  and `pnpm gen:preview`, add a changeset. The contract test, `gen-css --check`, `docs:check`,
  `gen-color-sheet.mjs --check` and the lint gate each fail CI if any notation disagrees with
  the JSON.
- **Consume the package; never copy a token block.** `@companionintelligence/tokens/globals.css`
  (Tailwind v4), `.../tokens.css` (vanilla) or `.../tokens.json` (programmatic); non-npm runtimes
  take the brand bundle. A hand-copied block is exactly the drift the gate exists to catch —
  which is why this guide no longer carries a "copy-paste" appendix.
- **The `--ci-*` namespace is reserved for canon.** Every `--ci-*` a consumer sees comes from
  `@companionintelligence/tokens` (the app surfaces) or `@companionintelligence/fonts`
  (`--ci-font-*`). **Local extensions take a repo prefix** — `--hub-*`, `--portal-*`,
  `--docs-*`, `--server-*` — or, when a `--ci-*` name is unavoidable, are declared under
  `extensions` in the repo's `lint-canon.config.json`. `ci-lint-canon` warns on an undeclared
  off-canon `--ci-*` and on a *redefined* canon one (a fork). Both become failures in the next
  `@companionintelligence/config` major.
- **Local extensions** (a variant, a size, a forced theme default, a device palette) are
  documented in the repo that owns them, named with that repo's prefix, and never imported by a
  shared component.
- **Legitimate divergences** — the Even-Realities G2 HUD, the CI-OS captive portal, Companion-Pipe's
  Screenpipe co-brand — override *surface* tokens, still import the package, still run the gate,
  and record the override in `lint-canon.config.json`. `--primary` and the typeface are never the
  thing that diverges.

---

## Appendix — Enriched palette reference (generated)

Everything here ships in `@companionintelligence/tokens` as CSS custom properties in both
`globals.css` and `tokens.css`, is structured in `tokens.json` under `ramp`, `accent`, `level`,
`category`, `qr`, `status`, `surfaces`, `gradient`, `radius` and `shadow`, and is mapped to
utilities on both Tailwind paths. `--primary` (phthalo light / mint dark) is **not** a step in the
teal ramp — it is the separate, more saturated `accent.phthalo`. The ramp exists for hover states,
borders and fills that want a step *near* the brand color without being it.

### A1. Brand teal ramp (mode-independent, `:root`)

<!-- gen:ramp-tokens:start -->
| Step         | Hex       | Notes                 |
| ------------ | --------- | --------------------- |
| `--teal-50`  | `#eef7f8` |                       |
| `--teal-100` | `#d3e9ec` |                       |
| `--teal-200` | `#abd4d8` |                       |
| `--teal-300` | `#7fbcc2` |                       |
| `--teal-400` | `#4c9aa3` |                       |
| `--teal-500` | `#1c8791` |                       |
| `--teal-600` | `#0f717a` |                       |
| `--teal-700` | `#0d5f67` |                       |
| `--teal-800` | `#0e4a52` |                       |
| `--teal-900` | `#0a222e` | Hub card / shell dark |
| `--teal-950` | `#041620` | Hub background dark   |
<!-- gen:ramp-tokens:end -->

### A2. Accent hues (mode-independent, `:root`)

<!-- gen:accent-tokens:start -->
| Token             | Hex       |
| ----------------- | --------- |
| `--aqua`          | `#1fa89e` |
| `--aqua-light`    | `#3ae7ba` |
| `--teal-accent`   | `#2c676d` |
| `--teal-mid`      | `#409b9b` |
| `--phthalo`       | `#0a6358` |
| `--phthalo-deep`  | `#022c2b` |
| `--phthalo-hover` | `#0d7a6e` |
| `--mist`          | `#f3faf7` |
| `--mist-deep`     | `#e8f2ec` |
<!-- gen:accent-tokens:end -->

### A3. Level scale (mode-independent)

A 5-step ordinal rank — red = worst / heaviest → blue = best / coolest — for benchmark scores,
resource-heaviness and capability tiers. Not status (which is state, not rank).

<!-- gen:level-tokens:start -->
| Token            | Hex       |
| ---------------- | --------- |
| `--level-red`    | `#ef4444` |
| `--level-orange` | `#f97316` |
| `--level-gold`   | `#f59e0b` |
| `--level-green`  | `#10b981` |
| `--level-blue`   | `#0ea5e9` |
<!-- gen:level-tokens:end -->

### A4. Category scale (mode-independent)

For telling unrelated groups apart at a glance once there are more of them than `--chart-1..5`
covers. A category hue carries no meaning of its own. **Rules the contract test enforces:** no two
live categories share a hue, and no category hue equals a status or level hue (a finance chip
must never read as a warning; a category tag and a heaviness badge can sit on the same card).

<!-- gen:category-tokens:start -->
| Token                    | Hex       |
| ------------------------ | --------- |
| `--category-ai`          | `#22d3ee` |
| `--category-automation`  | `#818cf8` |
| `--category-data`        | `#2dd4bf` |
| `--category-development` | `#fb7185` |
| `--category-finance`     | `#fb923c` |
| `--category-media`       | `#a78bfa` |
| `--category-photography` | `#e879f9` |
| `--category-security`    | `#a3e635` |
| `--category-social`      | `#3b82f6` |
| `--category-utilities`   | `#94a3b8` |
<!-- gen:category-tokens:end -->

### A5. Semantic status (per mode)

Tokenized status colors, each with a paired `-foreground`. Use these instead of raw Tailwind
palette classes so status meaning tracks the theme. `--destructive` (§3.1) is the error color.

<!-- gen:status-tokens:start -->
| Token                  | Light     | Dark      |
| ---------------------- | --------- | --------- |
| `--success`            | `#0f5132` | `#5ace63` |
| `--success-foreground` | `#ffffff` | `#052e16` |
| `--warning`            | `#855500` | `#fbbf24` |
| `--warning-foreground` | `#ffffff` | `#422006` |
| `--info`               | `#03679d` | `#38bdf8` |
| `--info-foreground`    | `#ffffff` | `#082f49` |
<!-- gen:status-tokens:end -->

### A6. App surfaces `--ci-*` (per mode)

The shared surface vocabulary Portal, Server, Docs and the Extension build on: backgrounds,
raised / recessed panels, borders at four strengths, text tiers, the brand button gradient,
status chips (aliases of A5 and `--destructive`), offline state, links. Mapped to utilities as
`bg-ci-card`, `text-ci-text-muted`, `border-ci-border-strong`, … (the four non-colour values —
`icon-bg`, `button-shadow(-hover)`, `background-lift` — are `var()`-only).

<!-- gen:surface-tokens:start -->
| Token                      | Light                                                                                                        | Dark                                                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `--ci-bg`                  | `var(--background)`                                                                                          | `#020f18`                                                                                                     |
| `--ci-bg-deep`             | `#f1f8f4`                                                                                                    | `#010a11`                                                                                                     |
| `--ci-surface`             | `#f8fefc`                                                                                                    | `#143e48`                                                                                                     |
| `--ci-surface-recess`      | `#f1f8f4`                                                                                                    | `#010a11`                                                                                                     |
| `--ci-surface-1`           | `#ebf5f1`                                                                                                    | `#073038`                                                                                                     |
| `--ci-surface-1-raised`    | `#f1f9f5`                                                                                                    | `#0a2e38`                                                                                                     |
| `--ci-surface-2`           | `#f6f8f7`                                                                                                    | `#051f26`                                                                                                     |
| `--ci-surface-2-hover`     | `#f0faf6`                                                                                                    | `#07242b`                                                                                                     |
| `--ci-surface-3`           | `#f8fefc`                                                                                                    | `#143e48`                                                                                                     |
| `--ci-card`                | `var(--ci-surface-2)`                                                                                        | `var(--ci-surface-2)`                                                                                         |
| `--ci-card-hover`          | `var(--ci-surface-2-hover)`                                                                                  | `var(--ci-surface-2-hover)`                                                                                   |
| `--ci-border-0`            | `rgba(10, 99, 88, 0.08)`                                                                                     | `rgba(6, 108, 128, 0.1)`                                                                                      |
| `--ci-border-1`            | `rgba(6, 108, 128, 0.12)`                                                                                    | `rgba(6, 108, 128, 0.16)`                                                                                     |
| `--ci-border-2`            | `rgba(10, 99, 88, 0.16)`                                                                                     | `rgba(10, 99, 88, 0.22)`                                                                                      |
| `--ci-border-3`            | `rgba(0, 169, 167, 0.2)`                                                                                     | `rgba(184, 221, 208, 0.28)`                                                                                   |
| `--ci-border`              | `var(--ci-border-1)`                                                                                         | `var(--ci-border-1)`                                                                                          |
| `--ci-border-strong`       | `var(--ci-border-2)`                                                                                         | `var(--ci-border-2)`                                                                                          |
| `--ci-text`                | `#0a222e`                                                                                                    | `#e8f2f4`                                                                                                     |
| `--ci-text-muted`          | `#3a524b`                                                                                                    | `#b6ced3`                                                                                                     |
| `--ci-text-soft`           | `#0e4a52`                                                                                                    | `#b5cdc2`                                                                                                     |
| `--ci-accent`              | `#0a6358`                                                                                                    | `#3ae7ba`                                                                                                     |
| `--ci-accent-2`            | `#0d7a6e`                                                                                                    | `#daf2ea`                                                                                                     |
| `--ci-accent-glow`         | `rgba(226, 239, 232, 0.95)`                                                                                  | `rgba(200, 230, 217, 0.14)`                                                                                   |
| `--ci-success`             | `var(--success)`                                                                                             | `var(--success)`                                                                                              |
| `--ci-success-bg`          | `#dceee4`                                                                                                    | `#0f3d32`                                                                                                     |
| `--ci-success-border`      | `#b8dcc8`                                                                                                    | `#1a5248`                                                                                                     |
| `--ci-warning`             | `var(--warning)`                                                                                             | `var(--warning)`                                                                                              |
| `--ci-warning-bg`          | `#f5e6cc`                                                                                                    | `#3d3010`                                                                                                     |
| `--ci-warning-border`      | `#e0c99a`                                                                                                    | `#5c4818`                                                                                                     |
| `--ci-danger`              | `var(--destructive)`                                                                                         | `var(--destructive)`                                                                                          |
| `--ci-danger-bg`           | `color-mix(in srgb, var(--destructive) 12%, transparent)`                                                    | `color-mix(in srgb, var(--destructive) 12%, transparent)`                                                     |
| `--ci-danger-border`       | `color-mix(in srgb, var(--destructive) 22%, transparent)`                                                    | `color-mix(in srgb, var(--destructive) 22%, transparent)`                                                     |
| `--ci-offline`             | `#4a5c62`                                                                                                    | `#a8bcc4`                                                                                                     |
| `--ci-offline-bg`          | `#e5eaec`                                                                                                    | `#1a2a30`                                                                                                     |
| `--ci-offline-border`      | `#c8d2d6`                                                                                                    | `#2a3c42`                                                                                                     |
| `--ci-control-bg`          | `#fafdfc`                                                                                                    | `rgba(8, 29, 40, 0.92)`                                                                                       |
| `--ci-control-bg-hover`    | `#f4fbf6`                                                                                                    | `rgba(12, 40, 51, 0.96)`                                                                                      |
| `--ci-panel-muted-bg`      | `var(--ci-surface-1-raised)`                                                                                 | `var(--ci-surface-1-raised)`                                                                                  |
| `--ci-panel-bg`            | `var(--ci-surface-3)`                                                                                        | `var(--ci-surface-3)`                                                                                         |
| `--ci-icon-bg`             | `radial-gradient(circle at 30% 20%, rgba(10, 99, 88, 0.1), transparent 62%), rgba(239, 246, 243, 0.85)`      | `radial-gradient(circle at 30% 20%, rgba(197, 232, 220, 0.1), transparent 62%), rgba(6, 108, 128, 0.1)`       |
| `--ci-icon-border`         | `rgba(10, 99, 88, 0.14)`                                                                                     | `rgba(184, 221, 208, 0.18)`                                                                                   |
| `--ci-button-start`        | `#0e766a`                                                                                                    | `#0e766a`                                                                                                     |
| `--ci-button-end`          | `#064741`                                                                                                    | `#064741`                                                                                                     |
| `--ci-button-border`       | `rgba(6, 71, 65, 0.32)`                                                                                      | `rgba(184, 221, 208, 0.26)`                                                                                   |
| `--ci-button-foreground`   | `#f0fdf4`                                                                                                    | `#f0fdf4`                                                                                                     |
| `--ci-button-shadow`       | `0 1px 4px rgba(4, 22, 32, 0.12), 0 0 0 1px rgba(10, 99, 88, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.12)` | `0 1px 6px rgba(0, 0, 0, 0.24), 0 0 0 1px rgba(14, 118, 106, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.12)`  |
| `--ci-button-shadow-hover` | `0 2px 8px rgba(4, 22, 32, 0.16), 0 0 0 1px rgba(10, 99, 88, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.14)` | `0 2px 10px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(184, 221, 208, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.14)` |
| `--ci-link`                | `#085952`                                                                                                    | `#dceee4`                                                                                                     |
| `--ci-phthalo-green`       | `var(--phthalo)`                                                                                             | `var(--phthalo)`                                                                                              |
| `--ci-phthalo-green-deep`  | `var(--phthalo-deep)`                                                                                        | `var(--phthalo-deep)`                                                                                         |
| `--ci-shadow-color`        | `rgba(4, 22, 32, 0.08)`                                                                                      | `rgba(0, 0, 0, 0.45)`                                                                                         |
| `--ci-background-lift`     | `var(--gradient-aurora)`                                                                                     | `var(--gradient-aurora)`                                                                                      |
<!-- gen:surface-tokens:end -->

### A7. Gradients

<!-- gen:gradient-tokens:start -->
| Token                     | Definition                                                                                                                                                                 |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--gradient-brand`        | `linear-gradient(135deg, #0a6358, #1fa89e)`                                                                                                                                |
| `--gradient-hero`         | `linear-gradient(135deg, #f3faf7, #abd4d8)`                                                                                                                                |
| `--gradient-button`       | `linear-gradient(135deg, #0e766a, #064741)`                                                                                                                                |
| `--gradient-aurora-light` | `radial-gradient(1200px circle at 50% -20%, rgba(232, 242, 236, 0.65), transparent 52%), radial-gradient(900px circle at 80% 0%, rgba(10, 99, 88, 0.04), transparent 45%)` |
| `--gradient-aurora-dark`  | `radial-gradient(1200px circle at 50% -20%, rgba(200, 230, 217, 0.08), transparent 55%), radial-gradient(800px circle at 15% 10%, rgba(4, 22, 32, 0.5), transparent 50%)`  |
<!-- gen:gradient-tokens:end -->

### A8. Retired values

Values the canon **used to** anchor on. `ci-lint-canon` fails on any of them as a brand primary
or typeface and names the replacement.

<!-- gen:retired-tokens:start -->
| Token                | Hex       | Was        | Replaced by       | Since  |
| -------------------- | --------- | ---------- | ----------------- | ------ |
| `primary (light)`    | `#0f717a` | teal-600   | #0a6358 (phthalo) | v0.3.0 |
| `primary (dark)`     | `#abd4d8` | teal-200   | #c5e8dc (sage)    | v0.3.0 |
| `font.family`        | —         | Montserrat | Manrope           | v0.3.0 |
| `heat (public site)` | `#ff6600` | web-orange | #ff3f00 (heat)    | v1.0.0 |
| `heat (Voice orb)`   | `#f75001` | orb-orange | #ff3f00 (heat)    | v1.0.0 |
<!-- gen:retired-tokens:end -->

`cn()` (identical in every repo):

```ts
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```
