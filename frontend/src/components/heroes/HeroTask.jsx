import styles from './HeroTask.module.css';

/**
 * T-Hero-Task (Phase 2 §7.8) — Careers, Job Detail, Apply, Contact.
 *
 * Compact by rule: title-2 maximum, one body standfirst, no spectacle.
 * Children render after the standfirst — Contact's form + M-Expect
 * follow its hero; Apply's P10 progress cue takes the slot here.
 */
export default function HeroTask({ title, standfirst, children, className = '' }) {
  return (
    <div className={[styles.task, className].filter(Boolean).join(' ')}>
      <h1 className="t-title2">{title}</h1>
      {standfirst ? <p className={`t-body ${styles.standfirst}`}>{standfirst}</p> : null}
      {children}
    </div>
  );
}
