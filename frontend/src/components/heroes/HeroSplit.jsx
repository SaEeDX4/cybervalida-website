import styles from './HeroSplit.module.css';

/**
 * T-Hero-Split (Phase 2 §7.8 + Addendum A) — Services index, Service
 * detail, Products index, Product detail.
 *
 * Text column (label → title-1 → body-lg lead → CTA row) + a media
 * slot. The two-column form engages when the hero's CONTAINER reaches
 * --hero-split (1120px) — Addendum A's absorption of T-HERO-SPLIT-1120:
 * in the 900–1119 band a split would squeeze the media (the composed
 * standard document on the service pages) to a third of its measure,
 * so below the split the media stacks after the text at full measure.
 * The frozen viewport breakpoint set is untouched; 1120 lives only in
 * the container query, as the gate permits.
 *
 * The media slot is FRAMED (aspect ratio + cover fit) only when the
 * caller passes a ratio — the §5 screenshot frame on product pages.
 * The service pages mount the composed standard document, a real-text
 * artefact with its own natural height, and pass no ratio.
 *
 * `titleId` (optional, CR-F-025) puts an id on the <h1> for a caller's
 * section aria-labelledby wiring — Products' hero section names its
 * heading. Callers that pass nothing render exactly as before.
 */
export default function HeroSplit({
  eyebrow,
  title,
  lead,
  media = null,
  mediaRatio = null,
  titleId = null,
  children,
  className = '',
}) {
  return (
    <div className={[styles.hero, className].filter(Boolean).join(' ')}>
      <div className={styles.split}>
        <div className={styles.text}>
          <p className={`t-label ${styles.eyebrow}`}>{eyebrow}</p>
          <h1 className="t-title1" id={titleId ?? undefined}>{title}</h1>
          <p className={`t-body-lg ${styles.lead}`}>{lead}</p>
          {children ? <div className={styles.ctaRow}>{children}</div> : null}
        </div>
        {media ? (
          <div
            className={[styles.media, mediaRatio ? styles.framed : ''].filter(Boolean).join(' ')}
            style={mediaRatio ? { aspectRatio: mediaRatio } : undefined}
          >
            {media}
          </div>
        ) : null}
      </div>
    </div>
  );
}
