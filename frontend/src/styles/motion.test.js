import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { MOTION, cubicBezier, easeOut } from './motion.js';

/**
 * The motion mirror gate (CR-F-013): styles/motion.js is the single JS
 * source for the pattern-fixed motion values, and this suite pins it
 * against the CSS token layer (styles/tokens.css) the way
 * breakpoints.test.js pins BREAKPOINTS — the two can never drift
 * silently. It also pins the bézier solver against the known shape of
 * the --ease-out curve, so the P11 count provably runs on the token
 * curve and not on a polynomial approximation (MO-STEP2-04).
 */

const tokensCss = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'tokens.css'), 'utf8');

describe('motion mirror — JS values pinned against the token layer', () => {
  it('the veil duration matches --dur-veil', () => {
    expect(tokensCss).toContain(`--dur-veil: ${MOTION.veilMs}ms;`);
  });

  it('the check durations match --dur-check / --dur-check-delay', () => {
    expect(tokensCss).toContain(`--dur-check: ${MOTION.checkMs}ms;`);
    expect(tokensCss).toContain(`--dur-check-delay: ${MOTION.checkDelayMs}ms;`);
  });

  it('the magnetic spring constants are the register’s pattern-fixed values (CR-F-017)', () => {
    // No CSS-token form exists for a lerp factor or a pixel cap; the
    // pin is the register value itself, as with the count duration.
    expect(MOTION.magneticLerp).toBe(0.18);
    expect(MOTION.magneticMaxX).toBe(6);
    expect(MOTION.magneticMaxY).toBe(4);
  });

  it('the stagger step matches --stagger', () => {
    expect(tokensCss).toContain(`--stagger: ${MOTION.staggerMs}ms;`);
  });

  it('the count duration is the register’s pattern-fixed 900 ms (R3 §11.5)', () => {
    expect(MOTION.ledgerCountMs).toBe(900);
  });

  it('the ease points match --ease-out, component for component', () => {
    const [x1, y1, x2, y2] = MOTION.easeOutPoints;
    expect(tokensCss).toContain(`--ease-out: cubic-bezier(${x1}, ${y1}, ${x2}, ${y2});`);
  });
});

describe('cubicBezier solver — the token curve, evaluated exactly', () => {
  it('pins the endpoints', () => {
    expect(easeOut(0)).toBe(0);
    expect(easeOut(1)).toBe(1);
  });

  it('is monotonically non-decreasing across the range', () => {
    let previous = 0;
    for (let i = 1; i <= 20; i += 1) {
      const value = easeOut(i / 20);
      expect(value).toBeGreaterThanOrEqual(previous);
      previous = value;
    }
  });

  it('matches the --ease-out curve’s known midpoint (≈0.966 at t=0.5)', () => {
    // cubic-bezier(0.23, 1, 0.32, 1) rises far faster than the cubic
    // ease-out polynomial 1-(1-t)^3 it replaces (0.875 at the midpoint).
    expect(easeOut(0.5)).toBeCloseTo(0.966, 2);
    expect(easeOut(0.5)).toBeGreaterThan(1 - Math.pow(1 - 0.5, 3) + 0.05);
  });

  it('solves a symmetric curve to its symmetric midpoint', () => {
    const easeInOut = cubicBezier([0.77, 0, 0.175, 1]);
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(1)).toBe(1);
    expect(easeInOut(0.5)).toBeGreaterThan(0.4);
    expect(easeInOut(0.5)).toBeLessThan(0.6);
  });
});
