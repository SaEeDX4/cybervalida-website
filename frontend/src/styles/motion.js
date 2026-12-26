/**
 * The pattern-fixed motion values, mirrored for JS (Phase 2 §8; CR-F-013).
 *
 * CSS owns the values — --dur-veil / --stagger / --ease-out in
 * styles/tokens.css, policed by styles/motion.test.js, which pins this
 * module against the sheet. Any JS that must reason about the same
 * values (an rAF count, a stagger delay) imports from here so the two
 * can never drift: this module is the single JS source.
 *
 * Pattern-fixed durations are research-fixed (R3 §11.5), not builder
 * inventions: P8's veil runs 240 ms, P10's check runs 400 ms with a
 * 120 ms mark delay, P11's count runs 900 ms, P4's stagger step is
 * 20 ms (re-timed under CVX-007 / Phase 03 D-02, 2026-12-25). They
 * live in the token layer like any other duration (charter
 * territory 12).
 */
export const MOTION = Object.freeze({
  veilMs: 240,
  checkMs: 400,
  checkDelayMs: 120,
  ledgerCountMs: 900,
  staggerMs: 20,
  /**
   * P6 Magnetic North's spring constants (CR-F-017): the rAF lerp
   * factor and the translation caps (px) implementing the motion
   * register's --spring-soft behaviour (~170 / 26). A lerp factor has
   * no CSS-token form, so — like the pattern-fixed durations — the
   * values are single-sourced here rather than restated in the page.
   */
  magneticLerp: 0.18,
  magneticMaxX: 6,
  magneticMaxY: 4,
  /** --ease-out, as cubic-bezier control points (x1, y1, x2, y2). */
  easeOutPoints: Object.freeze([0.23, 1, 0.32, 1]),
});

/**
 * A cubic-bezier easing solver (Newton–Raphson with a bisection
 * fallback — the standard construction). Returns a function mapping
 * linear progress t ∈ [0, 1] to eased progress on the exact curve the
 * control points define, so JS-driven motion runs on the token curve
 * itself rather than a polynomial stand-in (MO-STEP2-04).
 */
export function cubicBezier([x1, y1, x2, y2]) {
  const sampleX = (t) => {
    const u = 1 - t;
    return 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t;
  };
  const sampleY = (t) => {
    const u = 1 - t;
    return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t;
  };
  const sampleDerivX = (t) => {
    const u = 1 - t;
    return 3 * u * u * x1 + 6 * u * t * (x2 - x1) + 3 * t * t * (1 - x2);
  };

  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i += 1) {
      const error = sampleX(t) - x;
      if (Math.abs(error) < 1e-6) return sampleY(t);
      const deriv = sampleDerivX(t);
      if (Math.abs(deriv) < 1e-6) break;
      t -= error / deriv;
    }
    let lo = 0;
    let hi = 1;
    t = x;
    while (hi - lo > 1e-6) {
      if (sampleX(t) < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return sampleY(t);
  };
}

/** The --ease-out token curve, evaluated exactly (MOTION.easeOutPoints). */
export const easeOut = cubicBezier(MOTION.easeOutPoints);
