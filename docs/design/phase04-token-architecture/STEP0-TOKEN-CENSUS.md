# PHASE 04 — STEP 0: TOKEN CENSUS (FROZEN)

**Programme:** CyberValida Global UI/UX Excellence Programme · **Phase:** 04 Design System Engineering
**Step:** 0 — Freeze and census (PHASE04-TOKEN-ARCHITECTURE.md section 3, Step 0)
**Base:** `main` @ `c06aacd` · **Branch:** `phase4-tokens-step01` · **Date:** 2026-12-24
**Status:** FROZEN — this census is the equality reference for every later Phase 04 step.

## 1. Census method (mechanical, reproducible)

`scripts/extract-census.mjs` reads `frontend/src/styles/tokens.css`, strips
block comments, and extracts every custom-property declaration in file
order. Layer assignment follows PHASE04-TOKEN-ARCHITECTURE.md section 2
(Primitive and Component membership encoded explicitly; Semantic is the
remainder; section 2.1 spot-memberships asserted). Team C re-runs the
script and diffs against `step0-token-census.json` — the outputs must be
identical.

Result at `c06aacd`:

- **182 declarations, 182 unique names** — no token is declared twice
  (the precondition that makes Step 2's reordering provably inert).
- **Layer counts: Primitive 36 · Semantic 110 · Component 36** — exactly
  the architecture's census (section 1), including 23 `--cmp-*` tokens.
- Cross-check: the `contrast.test.js` parse method (raw source, comments
  NOT stripped) produces a map **identical** to this census — no comment
  text in the sheet is declaration-shaped today, and Step 1 must keep it
  that way.

Machine-readable census: `step0-token-census.json` (name, verbatim
declared value, layer, file order).

## 2. Screenshot baseline — confirmed present and complete

`~/workspace/valida-project/ui-excellence/screenshots/baseline-2026-12-24/`
holds **119 files: 116 PNG captures + `MANIFEST.md` + `shoot-baseline.js`
+ `capture-results.json`**. (The architecture text says "119 captures";
the manifest's own count is 116 PNG files — the folder's 119 files
include the manifest and the capture tooling. The capture set itself is
complete as specified.)

Verified against the manifest: every one of the 116 manifest-listed PNG
files is present on disk and the sets are equal. Per `MANIFEST.md`:
28 routes (all 26 live-sitemap routes + the Apply route + the
`/baseline-u07-nonexistent-probe` 404), 58 route/viewport pairs at
1440x900 and 390x844, `__full` and `__view` variants, Home additionally
at the owner's Fold states 403x928 and 712x768, 0 failures. The four u07
404 captures are present.

## 3. Computed-style probe corpus (section 4.2) — frozen definition

Built in this step and frozen for all later steps:

- **:root computed-value map (filed, this step):**
  `step0-root-computed-values.json` — all 182 tokens resolved on `:root`
  via `getComputedStyle(document.documentElement)` in headless Chromium
  (playwright-core, chromium-1255 — the baseline sweep's tooling), sheet
  text loaded unmodified from the `c06aacd` build source.
  `scripts/probe-root-computed.mjs` re-runs it; the canonical JSON
  (sorted keys) must diff byte-identical after every step.
- **Element probe corpus (definition frozen; run per step by Team C):**
  for each route in the baseline matrix, probe elements covering every
  token family — header (bg, border); primary and secondary buttons
  (bg/border/text; default, hover, active); card (bg/border; default,
  hover); input (bg/border); link; badge; emergency door; footer; hero
  display text; body text; caption/label; section band (padding);
  skeleton shimmer element; skip link; Reveal element (settled state).
  Properties per element via `getComputedStyle`: `color`,
  `background-color`, `border-color`, `font-family`, `font-size`,
  `font-weight`, `line-height`, `letter-spacing`, `padding`/`margin`,
  `border-radius`, `box-shadow`, `height`, `opacity`, `z-index`, plus
  declared `transition-duration` and `transition-timing-function`.
  Viewports: 390x844 and 1440x900 on every route; 403x928 and 712-768
  on Home, Services, Contact and Under Attack for Steps 2, 3 and 4.
  Equality rule: exact string equality after the harness's documented
  normalisation, on every probe element, route and viewport.

## 4. The census (182 tokens, file order)

| # | Token | Declared value (verbatim) | Layer |
|---|---|---|---|
| 1 | `--color-bg-primary` | `#05070a` | semantic |
| 2 | `--color-bg-secondary` | `#080c11` | semantic |
| 3 | `--color-bg-tertiary` | `#0b1017` | semantic |
| 4 | `--color-surface` | `#0e151d` | semantic |
| 5 | `--color-surface-raised` | `#121b25` | semantic |
| 6 | `--color-surface-hover` | `#16212d` | semantic |
| 7 | `--color-text-primary` | `#f4f7fa` | semantic |
| 8 | `--color-text-secondary` | `#b6c0cc` | semantic |
| 9 | `--color-text-muted` | `#8b98a8` | semantic |
| 10 | `--color-silver` | `#c9d1da` | semantic |
| 11 | `--color-border-subtle` | `rgba(190, 210, 230, 0.12)` | semantic |
| 12 | `--color-border-medium` | `rgba(190, 210, 230, 0.2)` | semantic |
| 13 | `--color-border-strong` | `rgba(205, 220, 235, 0.3)` | semantic |
| 14 | `--color-control-border` | `#6b7079` | semantic |
| 15 | `--color-control-border-hover` | `#8e949c` | semantic |
| 16 | `--color-accent` | `#328fff` | semantic |
| 17 | `--color-accent-bright` | `#66b3ff` | semantic |
| 18 | `--color-accent-deep` | `#1768d5` | semantic |
| 19 | `--color-focus` | `#83c6ff` | semantic |
| 20 | `--color-success` | `#39c993` | semantic |
| 21 | `--color-success-soft` | `rgba(57, 201, 147, 0.12)` | semantic |
| 22 | `--color-warning` | `#e8b34d` | semantic |
| 23 | `--color-warning-soft` | `rgba(232, 179, 77, 0.12)` | semantic |
| 24 | `--color-error` | `#ff667c` | semantic |
| 25 | `--color-error-soft` | `rgba(255, 102, 124, 0.12)` | semantic |
| 26 | `--color-info` | `#5ba9ff` | semantic |
| 27 | `--color-info-soft` | `rgba(91, 169, 255, 0.12)` | semantic |
| 28 | `--color-success-border` | `rgba(57, 201, 147, 0.35)` | semantic |
| 29 | `--color-warning-border` | `rgba(232, 179, 77, 0.35)` | semantic |
| 30 | `--color-error-border` | `rgba(255, 102, 124, 0.35)` | semantic |
| 31 | `--color-info-border` | `rgba(91, 169, 255, 0.35)` | semantic |
| 32 | `--color-glow-accent-strong` | `rgba(50, 143, 255, 0.14)` | semantic |
| 33 | `--color-glow-accent-soft` | `rgba(50, 143, 255, 0.06)` | semantic |
| 34 | `--color-shimmer-highlight` | `rgba(190, 210, 230, 0.06)` | semantic |
| 35 | `--color-selection` | `rgba(50, 143, 255, 0.28)` | semantic |
| 36 | `--color-on-accent` | `#04121f` | semantic |
| 37 | `--color-on-accent-deep` | `#f4f7fa` | semantic |
| 38 | `--font-display` | `"Space Grotesk", "Inter", system-ui, sans-serif` | semantic |
| 39 | `--font-body` | `"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` | semantic |
| 40 | `--font-mono` | `ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace` | semantic |
| 41 | `--weight-regular` | `400` | primitive |
| 42 | `--weight-medium` | `500` | primitive |
| 43 | `--weight-semibold` | `600` | primitive |
| 44 | `--text-display` | `clamp(3rem, 1.6rem + 6.2vw, 5.5rem)` | semantic |
| 45 | `--text-h1` | `clamp(2.625rem, 1.55rem + 4.7vw, 4.5rem)` | semantic |
| 46 | `--text-h2` | `clamp(2.125rem, 1.4rem + 3.2vw, 3.5rem)` | semantic |
| 47 | `--text-h3` | `clamp(1.75rem, 1.35rem + 1.75vw, 2.5rem)` | semantic |
| 48 | `--text-h4` | `clamp(1.375rem, 1.2rem + 0.75vw, 1.75rem)` | semantic |
| 49 | `--text-body-lg` | `clamp(1.125rem, 1.05rem + 0.33vw, 1.25rem)` | semantic |
| 50 | `--text-body` | `clamp(1rem, 0.97rem + 0.13vw, 1.0625rem)` | semantic |
| 51 | `--text-body-sm` | `clamp(0.875rem, 0.86rem + 0.06vw, 0.9375rem)` | semantic |
| 52 | `--text-caption` | `clamp(0.75rem, 0.74rem + 0.06vw, 0.8125rem)` | semantic |
| 53 | `--text-label` | `clamp(0.8125rem, 0.8rem + 0.06vw, 0.875rem)` | semantic |
| 54 | `--text-doc-title` | `1.75rem` | component |
| 55 | `--text-doc-clause` | `1rem` | component |
| 56 | `--text-doc-link` | `0.875rem` | component |
| 57 | `--leading-tight` | `1.05` | semantic |
| 58 | `--leading-heading` | `1.15` | semantic |
| 59 | `--leading-snug` | `1.35` | semantic |
| 60 | `--leading-body` | `1.65` | semantic |
| 61 | `--leading-display` | `1.05` | semantic |
| 62 | `--leading-title-1` | `1.08` | semantic |
| 63 | `--leading-title-2` | `1.12` | semantic |
| 64 | `--leading-title-3` | `1.18` | semantic |
| 65 | `--leading-headline` | `1.3` | semantic |
| 66 | `--leading-body-lg` | `1.6` | semantic |
| 67 | `--leading-body-sm` | `1.55` | semantic |
| 68 | `--leading-caption` | `1.5` | semantic |
| 69 | `--leading-label` | `1.4` | semantic |
| 70 | `--tracking-display` | `-0.03em` | semantic |
| 71 | `--tracking-heading` | `-0.015em` | semantic |
| 72 | `--tracking-title-1` | `-0.025em` | semantic |
| 73 | `--tracking-title-2` | `-0.02em` | semantic |
| 74 | `--tracking-headline` | `-0.01em` | semantic |
| 75 | `--tracking-body` | `0` | semantic |
| 76 | `--tracking-label` | `0.02em` | semantic |
| 77 | `--tracking-micro` | `0.14em` | semantic |
| 78 | `--space-1` | `4px` | primitive |
| 79 | `--space-2` | `8px` | primitive |
| 80 | `--space-3` | `12px` | primitive |
| 81 | `--space-4` | `16px` | primitive |
| 82 | `--space-5` | `20px` | primitive |
| 83 | `--space-6` | `24px` | primitive |
| 84 | `--space-7` | `32px` | primitive |
| 85 | `--space-8` | `40px` | primitive |
| 86 | `--space-9` | `48px` | primitive |
| 87 | `--space-10` | `64px` | primitive |
| 88 | `--space-11` | `80px` | primitive |
| 89 | `--space-12` | `96px` | primitive |
| 90 | `--space-13` | `120px` | primitive |
| 91 | `--space-14` | `144px` | primitive |
| 92 | `--space-15` | `160px` | primitive |
| 93 | `--section-space-sm` | `clamp(4rem, 2.5rem + 6vw, 6rem)` | semantic |
| 94 | `--section-space-md` | `clamp(5rem, 2.8rem + 8vw, 7.5rem)` | semantic |
| 95 | `--section-space-lg` | `clamp(6.5rem, 3rem + 12vw, 10rem)` | semantic |
| 96 | `--width-shell` | `1600px` | semantic |
| 97 | `--width-main` | `1360px` | semantic |
| 98 | `--width-standard` | `1240px` | semantic |
| 99 | `--width-narrow` | `960px` | semantic |
| 100 | `--width-reading` | `720px` | semantic |
| 101 | `--gutter` | `clamp(1.25rem, 0.9rem + 1.6vw, 4rem)` | semantic |
| 102 | `--hero-split` | `1120px` | semantic |
| 103 | `--radius-xs` | `4px` | primitive |
| 104 | `--radius-sm` | `8px` | primitive |
| 105 | `--radius-md` | `12px` | primitive |
| 106 | `--radius-lg` | `16px` | primitive |
| 107 | `--radius-xl` | `22px` | primitive |
| 108 | `--radius-pill` | `999px` | primitive |
| 109 | `--border-hairline` | `1px` | primitive |
| 110 | `--shadow-sm` | `0 1px 2px rgba(0, 0, 0, 0.4)` | semantic |
| 111 | `--shadow-md` | `0 6px 20px rgba(0, 0, 0, 0.45)` | semantic |
| 112 | `--shadow-lg` | `0 18px 48px rgba(0, 0, 0, 0.5)` | semantic |
| 113 | `--glow-accent` | `0 0 0 1px rgba(50, 143, 255, 0.28), 0 8px 28px rgba(50, 143, 255, 0.16)` | semantic |
| 114 | `--duration-fast` | `120ms` | semantic |
| 115 | `--duration-standard` | `180ms` | semantic |
| 116 | `--duration-medium` | `260ms` | semantic |
| 117 | `--duration-slow` | `420ms` | semantic |
| 118 | `--duration-hero` | `900ms` | semantic |
| 119 | `--ease-standard` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | semantic |
| 120 | `--dur-instant` | `80ms` | semantic |
| 121 | `--dur-micro` | `150ms` | semantic |
| 122 | `--dur-state` | `220ms` | semantic |
| 123 | `--dur-panel` | `320ms` | semantic |
| 124 | `--dur-section` | `560ms` | semantic |
| 125 | `--dur-hero` | `1100ms` | semantic |
| 126 | `--dur-veil` | `240ms` | component |
| 127 | `--dur-check` | `400ms` | component |
| 128 | `--dur-check-delay` | `120ms` | component |
| 129 | `--stagger` | `60ms` | component |
| 130 | `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | semantic |
| 131 | `--ease-inout` | `cubic-bezier(0.77, 0, 0.175, 1)` | semantic |
| 132 | `--ease-exit` | `cubic-bezier(0.55, 0, 1, 0.45)` | semantic |
| 133 | `--duration-ambient-drift` | `34s` | component |
| 134 | `--duration-ambient-drift-slow` | `46s` | component |
| 135 | `--duration-ambient-pulse` | `6s` | component |
| 136 | `--delay-ambient-pulse` | `2.4s` | component |
| 137 | `--duration-shimmer` | `1400ms` | component |
| 138 | `--header-block-size` | `72px` | component |
| 139 | `--control-height-compact` | `36px` | semantic |
| 140 | `--control-height-standard` | `44px` | semantic |
| 141 | `--control-height-large` | `50px` | semantic |
| 142 | `--input-height` | `48px` | semantic |
| 143 | `--textarea-min-height` | `128px` | semantic |
| 144 | `--touch-target-min` | `44px` | semantic |
| 145 | `--opacity-disabled` | `0.45` | semantic |
| 146 | `--opacity-muted` | `0.6` | semantic |
| 147 | `--focus-ring-width` | `2px` | semantic |
| 148 | `--focus-ring-offset` | `3px` | semantic |
| 149 | `--icon-xs` | `16px` | primitive |
| 150 | `--icon-sm` | `18px` | primitive |
| 151 | `--icon-md` | `20px` | primitive |
| 152 | `--icon-lg` | `24px` | primitive |
| 153 | `--icon-xl` | `32px` | primitive |
| 154 | `--z-base` | `0` | primitive |
| 155 | `--z-raised` | `10` | primitive |
| 156 | `--z-sticky` | `100` | primitive |
| 157 | `--z-overlay` | `200` | primitive |
| 158 | `--z-dialog` | `300` | primitive |
| 159 | `--z-skiplink` | `400` | primitive |
| 160 | `--cmp-header-bg` | `color-mix(in srgb, var(--color-bg-primary) 92%, transparent)` | component |
| 161 | `--cmp-header-border` | `var(--color-border-subtle)` | component |
| 162 | `--cmp-button-primary-bg` | `var(--color-accent)` | component |
| 163 | `--cmp-button-primary-bg-hover` | `var(--color-accent-bright)` | component |
| 164 | `--cmp-button-primary-bg-active` | `var(--color-accent-deep)` | component |
| 165 | `--cmp-button-primary-text` | `var(--color-on-accent)` | component |
| 166 | `--cmp-button-primary-text-active` | `var(--color-on-accent-deep)` | component |
| 167 | `--cmp-button-secondary-border` | `var(--color-control-border)` | component |
| 168 | `--cmp-button-secondary-border-hover` | `var(--color-control-border-hover)` | component |
| 169 | `--cmp-button-secondary-text` | `var(--color-text-primary)` | component |
| 170 | `--cmp-card-bg` | `var(--color-surface)` | component |
| 171 | `--cmp-card-bg-raised` | `var(--color-surface-raised)` | component |
| 172 | `--cmp-card-border` | `var(--color-border-subtle)` | component |
| 173 | `--cmp-card-border-hover` | `var(--color-border-medium)` | component |
| 174 | `--cmp-input-bg` | `var(--color-surface)` | component |
| 175 | `--cmp-input-border` | `var(--color-control-border)` | component |
| 176 | `--cmp-input-border-hover` | `var(--color-control-border-hover)` | component |
| 177 | `--cmp-link` | `var(--color-accent-bright)` | component |
| 178 | `--cmp-badge-border` | `var(--color-border-medium)` | component |
| 179 | `--cmp-badge-text` | `var(--color-text-secondary)` | component |
| 180 | `--cmp-door-bg` | `var(--color-surface-raised)` | component |
| 181 | `--cmp-door-border` | `var(--color-border-medium)` | component |
| 182 | `--cmp-door-label` | `var(--color-silver)` | component |

*End of Step 0 census. Frozen at `c06aacd`; any later step whose census
diff against this file contains more than its own pre-declared changes
fails (architecture section 4.3).*
