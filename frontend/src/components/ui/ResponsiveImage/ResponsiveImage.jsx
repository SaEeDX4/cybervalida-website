import styles from './ResponsiveImage.module.css';

/**
 * ResponsiveImage — the imagery pipeline's component (Phase 2 §5,
 * Phase 4 Step 1, PERF-08 build half).
 *
 * Renders a <picture> with an AVIF source first and a WebP fallback,
 * each a srcset across the pipeline widths (480/768/1024/1440/1920 —
 * callers pass the subset their slot needs), over a plain <img> fallback.
 * Dimensions are REQUIRED props: every image states its width and
 * height so the browser reserves the box before the bytes arrive (the
 * CLS rule, §5.4). Below-fold images load lazily; the LCP image never
 * does — pass `eager` for exactly that one.
 *
 * Variant files are produced at asset-build time (the pipeline's
 * transcode step); this component is the contract they are consumed
 * through, and it invents no URL of its own: callers pass full srcset
 * strings per format.
 *
 * Art direction (Phase 4 Step 5, GA-3 §3): a caller holding a distinct
 * phone capture of the same view passes `mobileAvifSrcSet` /
 * `mobileWebpSrcSet`; those sources are emitted first with the
 * below-600 media condition (the frozen set's 599.98 companion), so a
 * phone downloads the phone capture and nothing else changes for any
 * existing caller.
 */
export default function ResponsiveImage({
  avifSrcSet,
  webpSrcSet,
  mobileAvifSrcSet,
  mobileWebpSrcSet,
  fallbackSrc,
  sizes,
  alt,
  width,
  height,
  eager = false,
  className = '',
}) {
  return (
    <picture className={[styles.picture, className].filter(Boolean).join(' ')}>
      {mobileAvifSrcSet ? (
        <source
          type="image/avif"
          media="(max-width: 599.98px)"
          srcSet={mobileAvifSrcSet}
          sizes={sizes}
        />
      ) : null}
      {mobileWebpSrcSet ? (
        <source
          type="image/webp"
          media="(max-width: 599.98px)"
          srcSet={mobileWebpSrcSet}
          sizes={sizes}
        />
      ) : null}
      {avifSrcSet ? <source type="image/avif" srcSet={avifSrcSet} sizes={sizes} /> : null}
      {webpSrcSet ? <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} /> : null}
      <img
        src={fallbackSrc}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
        className={styles.img}
      />
    </picture>
  );
}

/**
 * ScreenshotFrame — the D3 capture's frame (Phase 2 §5 rule 5): a
 * surface-raised bar with three NEUTRAL window dots (no fake
 * traffic-light colours), card radius, medium border. The capture drops
 * in as children when the D3 workstream lands it; until then the slot
 * is used by the existing product media, not a placeholder graphic.
 */
export function ScreenshotFrame({ children, className = '' }) {
  return (
    <div className={[styles.frame, className].filter(Boolean).join(' ')}>
      <div className={styles.frameBar} aria-hidden="true">
        <span className={styles.dot} />
        <span className={styles.dot} />
        <span className={styles.dot} />
      </div>
      <div className={styles.frameBody}>{children}</div>
    </div>
  );
}
