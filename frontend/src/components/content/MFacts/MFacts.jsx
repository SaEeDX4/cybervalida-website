import styles from './MFacts.module.css';

/**
 * M-Facts — the company facts strip (Phase 2 §7.6.2).
 *
 * Four facts — entity · company code · registration · founder — as
 * label + mono value pairs separated by hairlines. The values are the
 * company's registered facts, published on the Legal page; they are
 * stated here once so every surface that carries the strip agrees.
 * Motion: none — facts do not animate in.
 */
export const COMPANY_FACTS = Object.freeze([
  { label: 'Entity', value: 'Valida MB' },
  { label: 'Company code', value: '308123132' },
  { label: 'Registered', value: '7 September 2026' },
  { label: 'Founder', value: 'Shervin Fallahdoust' },
]);

export default function MFacts({ facts = COMPANY_FACTS, className = '' }) {
  return (
    <dl className={[styles.strip, className].filter(Boolean).join(' ')}>
      {facts.map((fact) => (
        <div key={fact.label} className={styles.fact}>
          <dt className={`t-label ${styles.label}`}>{fact.label}</dt>
          <dd className={`t-mono-v2 ${styles.value}`}>{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
