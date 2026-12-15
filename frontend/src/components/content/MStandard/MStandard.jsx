import { Link } from 'react-router';
import Icon from '../../ui/Icon/Icon.jsx';
import LedgerFigure from '../../ui/LedgerFigure/LedgerFigure.jsx';
import styles from './MStandard.module.css';

/**
 * M-Standard — the standard band (Phase 2 §7.6.1).
 *
 * Anatomy: the "How we build" label → a title-2 statement → three-to-four
 * numbered clause summaries in the standard's own grammar → a
 * gates-in-numbers row (mono figures) → a ghost link to the standard →
 * the honest Limits line in body-sm muted. The Limits clause is PART of
 * the module, not fine print: it is the differentiator (Phase 1 §3.4.2),
 * so the module renders it whenever it renders at all — a caller cannot
 * take the claim and drop the limit.
 *
 * All copy arrives as props from the page that mounts the module; the
 * module owns the anatomy, never the wording.
 *
 * `countFigures` (P11 Ledger Count, Phase 2 §8.3): a gate whose entry
 * carries a numeric `value` counts up on first witness. Off by default —
 * a page opts in per surface, and only for figures that are real.
 */
export default function MStandard({ statement, clauses = [], gates = [], limits, standardHref, countFigures = false, className = '' }) {
  return (
    <div className={[styles.band, className].filter(Boolean).join(' ')}>
      <p className={`t-label ${styles.eyebrow}`}>How we build</p>
      <h2 className={`t-title2 ${styles.statement}`}>{statement}</h2>

      {clauses.length > 0 ? (
        <ol className={styles.clauses}>
          {clauses.map((clause, index) => (
            <li key={clause.title} className={styles.clause}>
              <span className={`t-mono-v2 ${styles.clauseNumber}`} aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className={`t-headline ${styles.clauseTitle}`}>{clause.title}</h3>
                <p className={`t-body ${styles.clauseText}`}>{clause.text}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : null}

      {gates.length > 0 ? (
        <dl className={styles.gates}>
          {gates.map((gate) => (
            <div key={gate.label} className={styles.gate}>
              <dt className={`t-caption ${styles.gateLabel}`}>{gate.label}</dt>
              <dd className={`t-mono-v2 ${styles.gateFigure}`}>
                {countFigures && typeof gate.value === 'number' ? (
                  <LedgerFigure value={gate.value} />
                ) : (
                  gate.figure
                )}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      <div className={styles.foot}>
        <Link to={standardHref} className={`t-body ${styles.link}`}>
          Read the standard
          <Icon name="arrowRight" size="sm" />
        </Link>
        {limits ? <p className={`t-body-sm ${styles.limits}`}>{limits}</p> : null}
      </div>
    </div>
  );
}
