import styles from './MOutcome.module.css';

/**
 * M-Outcome — the outcome module (Phase 2 §7.6.6), shipped empty BY LAW.
 *
 * Owner decisions D4/D5 (2026-12-13): no testimonial, quote, name or
 * outcome figure is ever fabricated, and none is published without the
 * person's explicit permission and their own real text. Until such
 * material exists, this module renders ZERO DOM output — no placeholder,
 * no skeleton, no "coming soon": an empty module that announces itself
 * would breach claim discipline.
 *
 * When real permitted material arrives, the caller passes it as
 * `outcome` — { figure, context, sourceNote } — and the module renders
 * the figure (title-2, tabular), its context sentence, and its
 * source/permissions note. That day is a content landing, not a code
 * change.
 */
export default function MOutcome({ outcome = null, className = '' }) {
  if (!outcome) return null;
  return (
    <figure className={[styles.outcome, className].filter(Boolean).join(' ')}>
      <p className={`t-title2 ${styles.figure}`}>{outcome.figure}</p>
      <figcaption>
        <p className={`t-body ${styles.context}`}>{outcome.context}</p>
        {outcome.sourceNote ? <p className={`t-caption ${styles.source}`}>{outcome.sourceNote}</p> : null}
      </figcaption>
    </figure>
  );
}
