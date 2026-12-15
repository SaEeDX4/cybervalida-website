import { Link } from 'react-router';
import Icon from '../../ui/Icon/Icon.jsx';
import styles from './MProduct.module.css';

/**
 * M-Product — the product shelf (Phase 2 §7.6.4).
 *
 * The shelf frames product card(s) at full media treatment and closes
 * with the Built-by-Valida sign-off line linking to the standard — the
 * badge's substantiation one click from the product claim (Phase 1
 * §3.4.4). The cards arrive as children from the page; the D3 capture
 * drops into the card's media slot without redesign when it lands.
 */
export default function MProduct({ standardHref, children, className = '' }) {
  return (
    <div className={[styles.shelf, className].filter(Boolean).join(' ')}>
      {children}
      <p className={styles.signoff}>
        <Icon name="shieldCheck" size="sm" className={styles.signoffIcon} />
        <span className="t-body-sm">
          Built by Valida — the standard behind this product is{' '}
          <Link to={standardHref} className={styles.signoffLink}>
            published in full
          </Link>
          .
        </span>
      </p>
    </div>
  );
}
