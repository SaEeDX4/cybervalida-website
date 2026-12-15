import { Link } from 'react-router';
import Icon from '../../ui/Icon/Icon.jsx';
import { ROUTES, SECURITY_TXT_PATH } from '../../../routes/paths.js';
import styles from './MDisclosure.module.css';

/**
 * M-Disclosure — the disclosure card (Phase 2 §7.6.5).
 *
 * A compact card: shield-check icon, "Found a vulnerability?", one line
 * on the route, ghost links to Disclosure and security.txt, and the
 * safe-harbour scope in one honest sentence. The scope sentence is the
 * Disclosure page's own scope (this website + products carrying the
 * Built by Valida badge) — the card summarises the page, it does not
 * widen it. Placement (page steps decide): a footer-adjacent band on
 * Home/About. Motion: none beyond a page's P4 entry.
 */
export default function MDisclosure({ className = '' }) {
  return (
    <div className={[styles.card, className].filter(Boolean).join(' ')}>
      <Icon name="shieldCheck" size="lg" className={styles.icon} />
      <div className={styles.body}>
        <h2 className={`t-headline ${styles.heading}`}>Found a vulnerability?</h2>
        <p className={`t-body ${styles.line}`}>
          Report it through our coordinated disclosure route — we read every report and reply.
        </p>
        <p className={styles.links}>
          <Link to={ROUTES.DISCLOSURE} className={`t-body-sm ${styles.link}`}>
            Disclosure
            <Icon name="arrowRight" size="sm" />
          </Link>
          <a href={SECURITY_TXT_PATH} className={`t-body-sm ${styles.link}`}>
            security.txt
            <Icon name="arrowRight" size="sm" />
          </a>
        </p>
        <p className={`t-body-sm ${styles.scope}`}>
          Safe harbour covers good-faith testing and reporting in line with the Disclosure page, within
          its scope: this website and the products that carry the Built by Valida badge.
        </p>
      </div>
    </div>
  );
}
