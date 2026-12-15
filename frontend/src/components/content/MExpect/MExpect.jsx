import styles from './MExpect.module.css';

/**
 * M-Expect — the expectation block (Phase 2 §7.7).
 *
 * Three short rows — Who reads it · When we reply · What happens next —
 * each a label + body-sm text. The SLOTS are the design system's; the
 * FACTS are the owner's (D1: the Valida security team reads enquiries;
 * the published promise is a reply within two business days). The module
 * takes the three facts as required props and invents none of them; a
 * caller without decided facts cannot render the block.
 *
 * The compressed variant renders the same three facts as one line, for
 * service-detail CTA sections (Phase 1 §4.2 placement).
 */
export default function MExpect({ who, when, next, compressed = false, className = '' }) {
  if (compressed) {
    return (
      <p className={[`t-body-sm`, styles.compressed, className].filter(Boolean).join(' ')}>
        <strong className={styles.inlineLabel}>Who reads it:</strong> {who} ·{' '}
        <strong className={styles.inlineLabel}>When:</strong> {when} ·{' '}
        <strong className={styles.inlineLabel}>What happens next:</strong> {next}
      </p>
    );
  }

  const rows = [
    { label: 'Who reads it', text: who },
    { label: 'When we reply', text: when },
    { label: 'What happens next', text: next },
  ];

  return (
    <dl className={[styles.block, className].filter(Boolean).join(' ')}>
      {rows.map((row) => (
        <div key={row.label} className={styles.row}>
          <dt className={`t-label ${styles.label}`}>{row.label}</dt>
          <dd className={`t-body-sm ${styles.text}`}>{row.text}</dd>
        </div>
      ))}
    </dl>
  );
}
