/**
 * The frozen breakpoint set, mirrored for JS (Phase 2 §3.2/§11.2).
 *
 * CSS owns the set — {600, 900, 1240} in the stylesheets, policed by
 * styles/breakpoints.test.js. Any JS that must reason about the same
 * widths (a matchMedia check, a canvas size decision) imports from here
 * so the two can never drift: this module is the single JS source, and
 * its values are pinned against the CSS set by the same gate.
 */
export const BREAKPOINTS = Object.freeze({
  medium: 600,
  large: 900,
  wide: 1240,
});

/** The hero container-query value (Addendum A) — a token, not a breakpoint. */
export const HERO_SPLIT = 1120;
