---
name: ci-design-canon
description: >-
  Companion Intelligence visual design canon — brand primary, type, and token
  usage. Use before writing or reviewing CSS, Tailwind config, component
  styles, or any `--primary`/font-family in Hub, Portal, Server, Marketplace,
  Docs, the public website, or any other CI surface.
---

# CI design canon (Companion Intelligence)

Canonical references:
- [`styles/UI-STYLE-GUIDE.md`](../../../styles/UI-STYLE-GUIDE.md) — full canonical design system
- [`styles/colors.md`](../../../styles/colors.md) — full palette, generated from `tokens.json`
- [`styles/typography.md`](../../../styles/typography.md) — full type system
- [`styles/tokens/src/tokens.json`](../../../styles/tokens/src/tokens.json) — the actual source of truth

## The two values that matter most

`--primary` is **CI phthalo**. Any other value here is either a typo or a retired
brand color — never write it, even to "match" an existing (wrong) file.

<!-- gen:canon-primary:start -->
| Mode  | `--primary`         | Focus ring / accent |
| ----- | ------------------- | ------------------- |
| Light | `#0a6358` (phthalo) | same                |
| Dark  | `#3ae7ba` (sage)    | same                |

Font family is **Manrope**, UI weights 400 / 500 / 600 / 700, stack
`"Manrope", system-ui, sans-serif`, with `letter-spacing: 0.2pt` and
`word-spacing: 0.4pt`. Headings and display type are Manrope too (`--font-heading`, the type scale in the style guide §4.1). **Archivo Black** (`--font-display`) stays available but is no longer the default heading face. Manrope 200 / 300 are display weights only (oversized numerals, stat numerals) — never body or controls. Root size is `17px` (both stylesheets set it on `html`).
<!-- gen:canon-primary:end -->

## Retired — do not reintroduce

<!-- gen:retired-tokens:start -->
| Token                | Hex       | Was        | Replaced by       | Since  |
| -------------------- | --------- | ---------- | ----------------- | ------ |
| `primary (light)`    | `#0f717a` | teal-600   | #0a6358 (phthalo) | v0.3.0 |
| `primary (dark)`     | `#abd4d8` | teal-200   | #c5e8dc (sage)    | v0.3.0 |
| `font.family`        | —         | Montserrat | Manrope           | v0.3.0 |
| `heat (public site)` | `#ff6600` | web-orange | #ff3f00 (heat)    | v1.0.0 |
| `heat (Voice orb)`   | `#f75001` | orb-orange | #ff3f00 (heat)    | v1.0.0 |
<!-- gen:retired-tokens:end -->

If you find one of these in a repo, it is drift, not intent — fix it at the
token layer (see `styles/UI-STYLE-GUIDE.md` §3.4), not per-component.

## Before writing or editing styles

1. **Never hard-code a hex.** Reference the semantic token (`bg-primary`,
   `text-muted-foreground`, `border-border`) — never a raw value, even one
   that happens to match canon today.
2. **Consume `@companionintelligence/tokens`**, don't hand-roll a token set:
   `globals.css` (Tailwind v4 `@theme`), `tokens.css` (vanilla), or `tokens.json`
   (programmatic) — see `styles/colors.md` → Consuming the palette. The
   `--ci-*` namespace is reserved for canon: a token of your own takes the
   repo's prefix (`--hub-*`, `--portal-*`, `--docs-*`) or an `extensions` entry
   in `lint-canon.config.json`. Never redefine a canon `--ci-*`.
3. **Reuse `@companionintelligence/ui`** components before writing a new
   button/card/dialog/badge — they already implement this canon in both themes.
4. **Design both themes.** Every token is defined for `:root` and `.dark`.
   Never ship a color that only resolves in one theme.

## Verify before committing

```bash
# Fails the build if any --primary drifts off canon (any CSS notation, or a
# JS/TS object property like `brandTeal: "#0f717a"`), and names the retired
# value's replacement instead of failing anonymously.
node packages/config/dist/lint-canon.js <path>     # inside CI-Common
npx ci-lint-canon <path>                            # in a repo depending on @companionintelligence/config

# The whole brand context (palette + type + voice + vocabulary) as one payload —
# useful when generating a new page/component from scratch.
node packages/config/dist/ci-brand-context.js --json
```

`lint-canon` also FAILS a `font-family` / `fontFamily` / Google Fonts `family=`
that names a retired face (Montserrat), and warns (non-blocking) on: a CI token
`var(--x)` used but never defined, an enriched Tailwind utility (`bg-teal-600`,
`shadow-md`, …) not mapped in `@theme` (silently falls back to Tailwind's default
color, not the CI one), an off-canon or redefined `--ci-*`, and any hardcoded hex
in component source.

## Voice canon

Copy/microcopy is a separate skill: [`uncloud-voice`](../uncloud-voice/SKILL.md)
(source under `content/skills/`; `.claude/skills` and `.cursor/skills` symlink to it —
punctuation rules, vocabulary table, what CI never sounds like).
