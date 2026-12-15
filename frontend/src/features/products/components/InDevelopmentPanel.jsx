import { Link } from 'react-router';
import StatusChip from '../../../components/ui/StatusChip/StatusChip.jsx';
import Surface from '../../../components/ui/Surface/Surface.jsx';
import TextLink from '../../../components/ui/TextLink/TextLink.jsx';
import { ROUTES } from '../../../routes/paths.js';
import { SECURITY_PRODUCTS_PANEL } from '../../../pages/ProductsPage.content.js';
import styles from './InDevelopmentPanel.module.css';
import eyebrowStyles from '../../../components/ui/Eyebrow/eyebrow.module.css';

/**
 * InDevelopmentPanel — the security group's launch state (Proposal 4).
 *
 * Deliberately a single panel, not a card grid: the future security
 * products have no names, features or dates today, so there is nothing
 * truthful to put in a card. The panel states the state, carries no
 * badge (UX-19) and offers exactly one action — the bridge to Services,
 * where the same expertise is available today.
 *
 * Phase 4 Step 5: the panel takes P-2's rebalanced two-column
 * composition (the Phase 3 closure anatomy) — status/title block left,
 * body and route right, vertically centred at desktop; stacked below
 * 900 unchanged.
 */
export default function InDevelopmentPanel() {
  return (
    <Surface level="raised" className={styles.panel}>
      <div className={styles.head}>
        <StatusChip tone="neutral">{SECURITY_PRODUCTS_PANEL.statusLabel}</StatusChip>
        <p className={`t-label ${eyebrowStyles.eyebrow}`}>{SECURITY_PRODUCTS_PANEL.eyebrow}</p>
        <h2 className={`t-h2 ${styles.heading}`}>{SECURITY_PRODUCTS_PANEL.heading}</h2>
      </div>
      <div className={styles.main}>
        <p className={`t-body-lg ${styles.body}`}>{SECURITY_PRODUCTS_PANEL.body}</p>
        <div>
          <TextLink as={Link} to={ROUTES.SERVICES} className={styles.routeLink}>
            {SECURITY_PRODUCTS_PANEL.linkLabel}
          </TextLink>
        </div>
      </div>
    </Surface>
  );
}
