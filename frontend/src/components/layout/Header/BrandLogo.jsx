import { Link } from 'react-router';
import { ROUTES } from '../../../routes/paths.js';
import styles from './BrandLogo.module.css';

/*
 * Approved asset, referenced by root-absolute URL. Vite serves files in
 * public/ verbatim at the site root; they are deliberately NOT imported as
 * modules, because Vite does not hash or transform them and the documented
 * pattern is a plain absolute URL.
 *
 * PERF-08: the lockup is served through the image pipeline's format
 * order (AVIF → WebP → PNG) at sized variants — 334w (2× the widest
 * rendered width, 167px at the 38px header height) and 500w (the
 * master's own width). The <picture> is written out here rather than
 * through ResponsiveImage because this slot's geometry contract is
 * height-fixed / width-by-aspect, where ResponsiveImage's img is
 * width-driven; format order, sizing and explicit dimensions match.
 */
const LOGO_AVIF_SRCSET =
  '/brand/valida-logo-horizontal-transparent-334.avif 334w, /brand/valida-logo-horizontal-transparent-500.avif 500w';
const LOGO_WEBP_SRCSET =
  '/brand/valida-logo-horizontal-transparent-334.webp 334w, /brand/valida-logo-horizontal-transparent-500.webp 500w';
const LOGO_PNG_SRCSET =
  '/brand/valida-logo-horizontal-transparent-334.png 334w, /brand/valida-logo-horizontal-transparent-500.png 500w';
const LOGO_HORIZONTAL = '/brand/valida-logo-horizontal-transparent-500.png';

/**
 * BrandLogo — the approved Valida identity in the global header.
 *
 * Uses the approved asset pack at frontend/public/brand/ unmodified. The brand
 * README names valida-logo-horizontal-transparent.png as the preferred
 * header/navbar lockup on dark surfaces, which is exactly this context; the
 * 500 px file is that lockup, resampled only (sharp at 38 px on 3x screens).
 *
 * The mark is never redrawn, recoloured, distorted or approximated in SVG
 * (brand pack rules 1-2, and the A3 authorization). Aspect ratio is preserved
 * by fixing height and letting width follow.
 *
 * Doc 05 section 10: the logo returns to /, is keyboard focusable and carries
 * an accessible name. The accessible name is the canonical string from
 * Document 06 section 8 — "Valida — Home" — so screen-reader users are told
 * both the identity and the destination. The image itself therefore carries an
 * empty alt: the link already names it, and repeating it would announce twice.
 */
export default function BrandLogo({ className = '' }) {
  return (
    <Link
      to={ROUTES.HOME}
      className={`${styles.logoLink} ${className}`.trim()}
      aria-label="Valida — Home"
    >
      <picture>
        <source type="image/avif" srcSet={LOGO_AVIF_SRCSET} sizes="167px" />
        <source type="image/webp" srcSet={LOGO_WEBP_SRCSET} sizes="167px" />
        <img
          className={styles.logo}
          src={LOGO_HORIZONTAL}
          srcSet={LOGO_PNG_SRCSET}
          sizes="167px"
          alt=""
          width="500"
          height="114"
          decoding="async"
          // The header lockup is above the fold and is part of the initial
          // identity, so it is not lazy-loaded (Doc 08 section 150).
          fetchPriority="high"
        />
      </picture>
    </Link>
  );
}
