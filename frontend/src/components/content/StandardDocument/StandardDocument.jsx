import { Link } from 'react-router';
import styles from './StandardDocument.module.css';

/**
 * StandardDocument — the How We Build standard composed as a CSS
 * document (Direction B's proof object; Phase 2 §7.8 + Addendum C).
 *
 * The document is REAL TEXT (the A-08 resolution): no role="img"
 * wrapper, nothing about it is a picture of a document. A-17 heading
 * outline: the document's title is an <h2> and its clause rows are
 * <h3>s, so a page that mounts it under its <h1> descends
 * h1 → h2 → h3 with no skipped level, visuals unchanged from the
 * Phase 3 prototype that WS-VIS passed.
 *
 * Placement law (Addendum C): at most once per page, in a hero. Home
 * mounts it in the T-Hero-Home proof slot (Step 2); the Services index
 * and Service detail mount it in their hero media slot (Step 4).
 *
 * The doc-foot stacking (T-DOCFOOT-STACK) and the stacked-presentation
 * width cap key off the nearest ancestor container — on Home that is
 * the hero's own container, so "below the split" is measured where the
 * split itself is decided. Mounted outside any container, the foot
 * still stacks on narrow viewports via the width media rule.
 */
export default function StandardDocument({
  kicker = 'How we build',
  version = 'v1.0 · 2026',
  title,
  clauses = [],
  limitsLine,
  href,
  linkLabel = 'Read it',
  caption,
  className = '',
}) {
  return (
    <div className={[styles.root, className].filter(Boolean).join(' ')}>
      <div className={styles.doc}>
        <div className={styles.head}>
          <span className={`t-label ${styles.kicker}`}>{kicker}</span>
          <span className={`t-mono-v2 ${styles.version}`}>{version}</span>
        </div>
        <h2 className={styles.title}>{title}</h2>
        <div className={styles.rows}>
          {clauses.map((clause, index) => (
            <div key={clause.title} className={styles.row}>
              <span className={`t-mono-v2 ${styles.num}`} aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className={styles.clauseTitle}>{clause.title}</h3>
                <p className={`t-body-sm ${styles.clauseText}`}>{clause.text}</p>
              </div>
            </div>
          ))}
        </div>
        <div className={styles.foot}>
          {limitsLine ? <span className={`t-body-sm ${styles.limits}`}>{limitsLine}</span> : null}
          {href ? (
            <Link to={href} className={styles.readLink}>
              {linkLabel} →
            </Link>
          ) : null}
        </div>
      </div>
      {caption ? <p className={`t-body-sm ${styles.caption}`}>{caption}</p> : null}
    </div>
  );
}
