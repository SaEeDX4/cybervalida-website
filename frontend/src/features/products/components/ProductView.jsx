import Icon from '../../../components/ui/Icon/Icon.jsx';
import ResponsiveImage, {
  ScreenshotFrame,
} from '../../../components/ui/ResponsiveImage/ResponsiveImage.jsx';
import styles from './ProductView.module.css';

/**
 * ProductView — one GA-3 storyboard view on the product detail page
 * (Phase 4 Step 5).
 *
 * The detail sequence walks the product's journey in its own order
 * (GA-3 §3): each feature that carries a treated real capture renders
 * as an alternating split — the framed capture as the proof, the
 * feature's name and its record description as the text; the
 * description IS the view's caption, verbatim from the record (GA-3's
 * one-message-per-view discipline). `flip` alternates the media side
 * between consecutive views. Below the fold by construction, so the
 * image is always lazy.
 *
 * A feature without a landed capture never reaches this component —
 * the page renders its plain list item instead (the slot rule).
 */
export default function ProductView({ feature, flip = false }) {
  const view = feature.view;
  return (
    <div className={[styles.view, flip ? styles.flip : ''].filter(Boolean).join(' ')}>
      <figure className={styles.media}>
        <ScreenshotFrame>
          <ResponsiveImage
            avifSrcSet={view.avifSrcSet}
            webpSrcSet={view.webpSrcSet}
            fallbackSrc={view.src}
            sizes="(max-width: 899.98px) 100vw, 55vw"
            alt={view.alt}
            width={view.width}
            height={view.height}
          />
        </ScreenshotFrame>
      </figure>
      <div className={styles.text}>
        <h3 className={`t-h3 ${styles.name}`}>
          <Icon name="check" size="sm" className={styles.icon} />
          {feature.name}
        </h3>
        <p className={`t-body ${styles.body}`}>{feature.description}</p>
      </div>
    </div>
  );
}
