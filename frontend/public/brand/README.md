# Valida Brand Assets v1 — APPROVED

Approval date: 2026-09-10
Approved identity: shield + stylized V + metallic silver/white + electric blue on black.

## Canonical source
`valida-logo-approved-dark-1254.png` is the approved master raster reference.

## Production-use variants
- `valida-logo-horizontal-transparent.png` — preferred header/navbar lockup on dark surfaces.
- `valida-logo-horizontal-transparent-500.png` — the same lockup, resampled only to 500 x 114 px, used by the website header.
- `valida-mark-transparent-512.png` — symbol-only transparent mark.
- Derived web-delivery variants (2026-12-14, PERF-08 — resampled only from the files above, artwork unmodified; alpha preserved in every format): `valida-logo-horizontal-transparent-334.png/.webp/.avif` and `valida-logo-horizontal-transparent-500.webp/.avif` — header lockup srcset (334w = 2× the widest rendered width; 500w = master width). `valida-mark-transparent-60.png/.webp/.avif` and `valida-mark-transparent-90.png/.webp/.avif` — footer mark srcset (60w = 2×, 90w = 3× the 30 px rendered slot). PNG/WebP encoded with Pillow (WebP lossless for the mark, q92 for the lockup); AVIF with libavif via pillow-avif-plugin, q82.
- `valida-logo-full-transparent-cropped.png` — full stacked lockup with transparent background.
- `valida-app-icon-512.png`, `valida-app-icon-192.png` — PWA/app icons.
- `valida-app-icon-180.png` — Apple touch icon.
- `favicon.ico` plus 16/32/48/64 PNGs — browser/favicon use.

## Important implementation rules
1. Do not redraw, reshape, recolor, distort, rotate, or add effects to the approved mark.
2. Maintain aspect ratio.
3. Prefer dark/black backgrounds; transparent variants were mechanically derived from the approved raster and are optimized for dark surfaces.
4. Keep adequate clear space around the mark.
5. Do not use the words or symbol as evidence of a capability, certification, compliance status, or security guarantee.
6. This pack is raster-based. If a true vector SVG master is required later, it should be manually vector-traced from this approved reference and separately approved before replacing these assets.

## Integrity
SHA-256 checksums are listed in `SHA256SUMS.txt`.
