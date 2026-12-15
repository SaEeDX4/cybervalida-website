import { useEffect, useRef } from 'react';
import styles from './ScrollWitness.module.css';

/**
 * ScrollWitness — P3 Scroll Witness (Phase 2 §8.3/§8.4; R3 §11.5;
 * motion register P3).
 *
 * A 2 px progress line that sits directly under the sticky header on
 * the long document pages (How We Build, Disclosure) and fills with
 * the reader's progress through the document. The driver is a passive
 * scroll listener, rAF-throttled, writing only the fill's transform
 * (scaleX) — no layout property is ever touched (PERF-06 property
 * law), and no React state is involved, so scrolling never re-renders.
 *
 * The line is decorative (aria-hidden): progress through a document
 * is non-essential information, and under prefers-reduced-motion the
 * pattern's §8.4 end-state removes it entirely — the stylesheet
 * states that removal in the pattern's own sheet (§11.5), and the
 * driver below does not run under reduced motion either.
 */
export default function ScrollWitness() {
  const fillRef = useRef(null);

  useEffect(() => {
    const fill = fillRef.current;
    if (!fill) return undefined;
    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      fill.style.transform = `scaleX(${progress})`;
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={styles.witness} aria-hidden="true">
      <span ref={fillRef} className={styles.fill} />
    </div>
  );
}
