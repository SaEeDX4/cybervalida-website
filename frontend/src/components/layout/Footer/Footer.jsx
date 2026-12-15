import { Link } from 'react-router';
import Container from '../Container/Container.jsx';
import TextLink from '../../ui/TextLink/TextLink.jsx';
import ResponsiveImage from '../../ui/ResponsiveImage/ResponsiveImage.jsx';
import { productRoute, ROUTES, SECURITY_TXT_PATH, serviceRoute } from '../../../routes/paths.js';
import { SERVICES } from '../../../pages/ServicesPage.content.js';
import styles from './Footer.module.css';

/* Approved symbol-only mark, served from public/ by root-absolute URL.
 * PERF-08: the 30px slot is served by the pipeline's sized variants
 * (60w = 2×, 90w = 3× the rendered size) — the 512 master pulled
 * 131.6 KB down the wire for a 30×30 render. */
const MARK_AVIF_SRCSET =
  '/brand/valida-mark-transparent-60.avif 60w, /brand/valida-mark-transparent-90.avif 90w';
const MARK_WEBP_SRCSET =
  '/brand/valida-mark-transparent-60.webp 60w, /brand/valida-mark-transparent-90.webp 90w';
const MARK_FALLBACK = '/brand/valida-mark-transparent-90.png';

/**
 * Global Footer — Doc 05 sections 163-167, Doc 04 sections 9 and 58;
 * structure rebuilt at Phase 4 Step 1 to Phase 1 §3.2 / Phase 2 §7.2:
 * brand + four link groups (Services, Products, Company, Trust & Legal),
 * then a bottom row carrying the entity line and the Privacy · Legal ·
 * security.txt links. The footer is a document (R1 §10.7): no motion,
 * link states are default/hover/focus only.
 *
 * The Contact entry (Doc 06 sections 193 and 197) is one link to the Contact
 * page, whose email and address the owner approved for publication (A-4,
 * 2026-11-24). Contact details are written on that page only.
 *
 * Every string below is canonical or factual: the brand description is
 * Document 06 section 190, the copyright is section 194, the company code
 * is the Legal page's registered fact. No address, phone, certification,
 * client, regulatory status or capability claim appears here.
 */
export default function Footer() {
  // Doc 06 section 194: the year is dynamic, not hard-coded.
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <Container width="standard">
        <div className={styles.grid}>
          <div className={styles.brand}>
            {/* Approved symbol-only mark, resampled only (brand pack
                rule 1's accepted precedent) into the pipeline's sized
                variants; the artwork itself is unmodified. */}
            <ResponsiveImage
              className={styles.brandMark}
              avifSrcSet={MARK_AVIF_SRCSET}
              webpSrcSet={MARK_WEBP_SRCSET}
              fallbackSrc={MARK_FALLBACK}
              sizes="30px"
              alt="Valida"
              width={90}
              height={90}
            />
            <p className={`t-body-sm ${styles.brandText}`}>
              Cybersecurity, secure technology, and security-first engineering.
            </p>
          </div>

          <nav aria-label="Services">
            <h2 className={`t-label ${styles.groupHeading}`}>Services</h2>
            <ul className={styles.list}>
              <li>
                <TextLink as={Link} to={ROUTES.SERVICES} variant="quiet" className="t-body-sm">
                  All services
                </TextLink>
              </li>
              {SERVICES.map((service) => (
                <li key={service.slug}>
                  <TextLink as={Link} to={serviceRoute(service.slug)} variant="quiet" className="t-body-sm">
                    {service.title}
                  </TextLink>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Products">
            <h2 className={`t-label ${styles.groupHeading}`}>Products</h2>
            <ul className={styles.list}>
              <li>
                <TextLink as={Link} to={ROUTES.PRODUCTS} variant="quiet" className="t-body-sm">
                  All products
                </TextLink>
              </li>
              <li>
                <TextLink as={Link} to={productRoute('eagergo')} variant="quiet" className="t-body-sm">
                  Eagergo
                </TextLink>
              </li>
            </ul>
          </nav>

          <nav aria-label="Company">
            <h2 className={`t-label ${styles.groupHeading}`}>Company</h2>
            <ul className={styles.list}>
              <li>
                <TextLink as={Link} to={ROUTES.ABOUT} variant="quiet" className="t-body-sm">
                  About
                </TextLink>
              </li>
              <li>
                <TextLink as={Link} to={ROUTES.HOW_WE_BUILD} variant="quiet" className="t-body-sm">
                  How We Build
                </TextLink>
              </li>
              <li>
                <TextLink as={Link} to={ROUTES.CAREERS} variant="quiet" className="t-body-sm">
                  Careers
                </TextLink>
              </li>
              <li>
                <TextLink as={Link} to={ROUTES.CONTACT} variant="quiet" className="t-body-sm">
                  Contact
                </TextLink>
              </li>
            </ul>
          </nav>

          <nav aria-label="Trust and legal">
            <h2 className={`t-label ${styles.groupHeading}`}>Trust &amp; Legal</h2>
            <ul className={styles.list}>
              <li>
                <TextLink as={Link} to={ROUTES.DISCLOSURE} variant="quiet" className="t-body-sm">
                  Disclosure
                </TextLink>
              </li>
              <li>
                <TextLink as={Link} to={ROUTES.PRIVACY} variant="quiet" className="t-body-sm">
                  Privacy
                </TextLink>
              </li>
              <li>
                <TextLink as={Link} to={ROUTES.LEGAL} variant="quiet" className="t-body-sm">
                  Legal
                </TextLink>
              </li>
            </ul>
          </nav>
        </div>

        <div className={styles.bottom}>
          <p className={`t-caption ${styles.entity}`}>
            © {currentYear} Valida MB · Company code 308123132. All rights reserved.
          </p>
          <ul className={styles.bottomLinks}>
            <li>
              <TextLink as={Link} to={ROUTES.PRIVACY} variant="quiet" className="t-caption">
                Privacy
              </TextLink>
            </li>
            <li>
              <TextLink as={Link} to={ROUTES.LEGAL} variant="quiet" className="t-caption">
                Legal
              </TextLink>
            </li>
            <li>
              {/* security.txt is served by the document server, not the
                  router (RFC 9116) — a plain anchor, never a route. */}
              <TextLink href={SECURITY_TXT_PATH} variant="quiet" className="t-caption">
                security.txt
              </TextLink>
            </li>
          </ul>
        </div>
      </Container>
    </footer>
  );
}
