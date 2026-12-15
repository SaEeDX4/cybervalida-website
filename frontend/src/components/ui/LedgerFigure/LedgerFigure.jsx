import { useEffect, useRef, useState } from 'react';
import { MOTION, easeOut } from '../../../styles/motion.js';

/**
 * LedgerFigure — P11 Ledger Count (Phase 2 §8.3/§8.4; motion register).
 *
 * A real figure counts up once, the first time it is witnessed, over
 * the pattern-fixed 900 ms on --ease-out's curve — the token curve
 * itself, evaluated by the solver in styles/motion.js (the single JS
 * mirror of the motion tokens, CR-F-013 / MO-STEP2-04). Real figures
 * only — the caller owns the fact; this component owns the counting.
 * Digits are tabular (the caller's mono class carries
 * font-variant-numeric), so the count cannot shift layout as it grows
 * (zero CLS by digit width; PERF-06 cross-check).
 *
 * End-state law (§8.4): under prefers-reduced-motion — or with no
 * IntersectionObserver, or no requestAnimationFrame — the final number
 * stands immediately. The markup itself renders the final value, so
 * nothing depends on the script to state the fact.
 */

export default function LedgerFigure({ value, format = (n) => n.toLocaleString('en-GB'), className = '' }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver !== 'function' || typeof requestAnimationFrame !== 'function') {
      return undefined;
    }

    let frame = 0;
    let started = false;
    // Counting is possible: the figure starts from zero and counts on
    // first witness. (The markup rendered the final value first, so a
    // surface that never runs this effect still states the fact.)
    setDisplay(0);
    const observer = new IntersectionObserver(
      (entries) => {
        if (started || !entries.some((entry) => entry.isIntersecting)) return;
        started = true;
        observer.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min((now - start) / MOTION.ledgerCountMs, 1);
          // The token curve itself: --ease-out (0.23, 1, 0.32, 1),
          // evaluated exactly by the styles/motion.js solver.
          setDisplay(Math.round(value * easeOut(t)));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.1 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {format(display)}
    </span>
  );
}
