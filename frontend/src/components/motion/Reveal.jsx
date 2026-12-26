import { useLayoutEffect, useRef, useState } from 'react';
import styles from './Reveal.module.css';

/**
 * Reveal — P4 Evidence Rise (Phase 2 §8.3/§8.4; motion register).
 *
 * Sections rise 16 px once, when they first enter the viewport. The
 * mechanism is the register's IntersectionObserver play-once variant
 * (identical visuals to the CSS view() scrub; the observer is what this
 * build can pin and test). Transform only — no layout property is ever
 * animated (PERF-06 property law), and no opacity: a fade would render
 * the band's text below WCAG AA contrast for the fade's whole duration
 * (C5-06 on the served stack; see Reveal.module.css).
 *
 * Paint-order law (motion charter §7): content is rendered VISIBLE. The
 * pre-rise state is applied by script after mount, never present in the
 * markup — if the script or the observer is unavailable, the content
 * simply stands. Under prefers-reduced-motion the pattern does not arm
 * at all (and the stylesheet states the same end-state independently):
 * no transform — content present (§8.4).
 *
 * `index` staggers siblings at the §8.1 --stagger step, total capped at
 * 160 ms by construction (index is clamped to 8). The delay is stated
 * in the sheet as a step class multiplying the --stagger token
 * (Reveal.module.css) — never as an inline style: under the site's
 * style-src 'self' CSP an inline custom property in server-rendered
 * markup is blocked at parse and hydration adopts the attribute
 * without re-applying it, which silently zeroed every stagger delay
 * on the prerendered Home (PERF-07 prerender fix round, 2026-12-15).
 *
 * Trigger (HB-1): the observer's root is expanded 30% below the
 * viewport, so a band is witnessed — and its rise begins — BEFORE it
 * scrolls into view. A fast scroll therefore meets content already
 * rising or settled, never a band still held invisible at the moment
 * it arrives; the rise a fast scroller can outrun was the Step 2
 * finding (bands photographed empty in full-page captures). The
 * end-state is unchanged: shown is shown, once, at full opacity.
 */
export default function Reveal({ as: Tag = 'div', index = 0, className = '', children, ...rest }) {
  const ref = useRef(null);
  const [phase, setPhase] = useState('rest');

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver !== 'function') return undefined;

    setPhase('armed');
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPhase('shown');
          observer.disconnect();
        }
      },
      { threshold: 0, rootMargin: '0px 0px 30% 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const step = Math.min(Math.max(index, 0), 8);

  return (
    <Tag
      ref={ref}
      className={[
        styles.reveal,
        styles[`delay${step}`],
        phase === 'armed' ? styles.armed : '',
        phase === 'shown' ? styles.shown : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </Tag>
  );
}
