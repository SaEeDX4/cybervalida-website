import Surface from '../../../components/ui/Surface/Surface.jsx';
import ResponsiveImage, {
  ScreenshotFrame,
} from '../../../components/ui/ResponsiveImage/ResponsiveImage.jsx';
import styles from './ProductMedia.module.css';

/**
 * ProductMedia — the product visual slot (Proposal 4; Phase 4 Step 5).
 *
 * One slot for both Products pages and the Home shelf, wired for the
 * GA-3 storyboard's hero view (V1, the signed-in workspace): when the
 * product record carries the treated real capture (`media.hero`), it
 * renders here inside the §5.5 browser-chrome frame, served through
 * the Step 1 pipeline (AVIF→WebP srcset, explicit dimensions, the
 * phone capture as the below-600 art direction when `media.heroMobile`
 * is present). Hero placements pass `priority` — the hero image is
 * LCP-eligible and never lazy (GA-3 §4.4).
 *
 * Until the capture lands, the slot renders the mark-and-index panel:
 * the product's real mark and the names of its eight modules — real,
 * verifiable content in the site's indexed-list grammar, never a
 * fabricated screenshot, a mock-up or a stock image (the claim-control
 * rule for product visuals; PHASE4-PLAN Step 5 slot rule — P-3 stays
 * open by name while `media.hero` is null).
 */
export default function ProductMedia({ media, priority = false }) {
  if (media.hero) {
    const hero = media.hero;
    const mobile = media.heroMobile;
    return (
      <figure className={styles.figure}>
        <ScreenshotFrame>
          <ResponsiveImage
            avifSrcSet={hero.avifSrcSet}
            webpSrcSet={hero.webpSrcSet}
            mobileAvifSrcSet={mobile?.avifSrcSet}
            mobileWebpSrcSet={mobile?.webpSrcSet}
            fallbackSrc={hero.src}
            sizes="(max-width: 599.98px) 100vw, (max-width: 1240px) 90vw, 1168px"
            alt={hero.alt}
            width={hero.width}
            height={hero.height}
            eager={priority}
          />
        </ScreenshotFrame>
        <figcaption className={`t-caption ${styles.caption}`}>{hero.caption}</figcaption>
      </figure>
    );
  }

  return (
    <figure className={styles.figure}>
      <Surface level="raised" padding="none" className={styles.frame}>
        <div className={styles.panel}>
          <span className={styles.markFrame}>
            <img
              className={styles.mark}
              src={media.mark}
              alt={media.markAlt}
              width="512"
              height="512"
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
            />
          </span>
          <p className={`t-h3 ${styles.panelHeading}`}>{media.panelHeading}</p>
          <ul className={styles.modules}>
            {media.modules.map((name, index) => (
              <li key={name} className={styles.module}>
                <span className={`t-mono ${styles.moduleIndex}`} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="t-body">{name}</span>
              </li>
            ))}
          </ul>
        </div>
      </Surface>
      <figcaption className={`t-caption ${styles.caption}`}>{media.caption}</figcaption>
    </figure>
  );
}
