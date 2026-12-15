import styles from './HeroDoc.module.css';

/**
 * T-Hero-Doc (Phase 2 §7.8) — How We Build, Disclosure, Privacy, Legal.
 *
 * Single column at reading width, document register: label → title-1 →
 * body-lg standfirst → a meta row (caption, muted). No media, no
 * CTA-Primary. (The P3 progress line for the long documents sits under
 * the header, not in this template.)
 */
export default function HeroDoc({ eyebrow, title, standfirst, meta = [], className = '' }) {
  return (
    <div className={[styles.doc, className].filter(Boolean).join(' ')}>
      <p className={`t-label ${styles.eyebrow}`}>{eyebrow}</p>
      <h1 className="t-title1">{title}</h1>
      {standfirst ? <p className={`t-body-lg ${styles.standfirst}`}>{standfirst}</p> : null}
      {meta.length > 0 ? (
        <p className={`t-caption ${styles.meta}`}>{meta.join(' · ')}</p>
      ) : null}
    </div>
  );
}
