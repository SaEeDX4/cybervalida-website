import styles from './HeroHome.module.css';

/**
 * T-Hero-Home (Phase 2 §7.8 + Phase 4 Addendum A).
 *
 * Anatomy: label → display headline → body-lg mechanism sentence → one
 * proof element in the first viewport → the CTA row. The two-column
 * split is the named container query: the hero splits when its
 * CONTAINER reaches --hero-split (1120px) and stacks below it — the
 * breakpoint set is untouched. Direction B's content (the composed
 * standard as the proof object) arrives with the Home build in Step 2;
 * this template owns the anatomy and the split, the page owns the words
 * and passes the proof element and CTAs as children/slots.
 */
export default function HeroHome({ eyebrow, headline, mechanism, note = null, proof = null, children, className = '' }) {
  return (
    <div className={[styles.hero, className].filter(Boolean).join(' ')}>
      <div className={styles.split}>
        <div className={styles.main}>
          <p className={`t-label ${styles.eyebrow}`}>{eyebrow}</p>
          <h1 className={`t-display ${styles.headline}`}>{headline}</h1>
          <p className={`t-body-lg ${styles.mechanism}`}>{mechanism}</p>
          {children ? <div className={styles.ctaRow}>{children}</div> : null}
          {note ? <div className={styles.note}>{note}</div> : null}
        </div>
        {proof ? <div className={styles.proof}>{proof}</div> : null}
      </div>
    </div>
  );
}
