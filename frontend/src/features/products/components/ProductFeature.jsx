import { Link } from 'react-router';
import Button from '../../../components/ui/Button/Button.jsx';
import Icon from '../../../components/ui/Icon/Icon.jsx';
import StatusChip from '../../../components/ui/StatusChip/StatusChip.jsx';
import { productRoute, ROUTES } from '../../../routes/paths.js';
import { PRODUCT_GROUPS, PRODUCTS_INDEX } from '../../../pages/ProductsPage.content.js';
import ProductBadge from './ProductBadge.jsx';
import styles from './ProductFeature.module.css';
import eyebrowStyles from '../../../components/ui/Eyebrow/eyebrow.module.css';

/**
 * ProductFeature — the Products index feature block (Proposal 4,
 * Direction A).
 *
 * The single live product presented as a feature, not a catalogue row:
 * group eyebrow, name with its lifecycle chip, lead, what it does, the
 * product's own slogan, its one trust sentence, the category stated
 * plainly, the badge — then one action, to the product's page on this
 * site. The block never links off-domain (UX-06, UX-15): the only
 * outbound link on the site lives on the product detail page.
 * Data-driven from the product record, so a future security product
 * takes this slot when it ships (the precedence rule) and Eagergo
 * steps down to a standard row.
 *
 * Phase 4 Step 5: the product's media lives in the index hero (the
 * T-Hero-Split's media slot, GA-3 §2 — the shelf's one frame), so this
 * block is the shelf's copy column; the M-Product shelf wraps it on
 * the page and carries the Built-by-Valida sign-off beneath.
 */
export default function ProductFeature({ product }) {
  return (
    <div className={styles.feature}>
      <div className={styles.copy}>
        <p className={`t-label ${eyebrowStyles.eyebrow}`}>{PRODUCT_GROUPS[product.group]}</p>
        <div className={styles.nameRow}>
          <h2 className={`t-h2 ${styles.name}`}>{product.name}</h2>
          <StatusChip tone={product.statusTone}>{product.statusLabel}</StatusChip>
        </div>
        <p className={`t-body-lg ${styles.lead}`}>{product.lead}</p>
        <p className={`t-body ${styles.intro}`}>{product.featureIntro}</p>
        <p className={`t-title2 ${styles.slogan}`}>{product.slogan}</p>
        <p className={`t-body-sm ${styles.trust}`}>
          <Icon name="shieldCheck" size="sm" className={styles.trustIcon} />
          <span>{product.trustLine}</span>
        </p>
        <p className={`t-body-sm ${styles.category}`}>{product.categoryLine}</p>
        <div className={styles.actions}>
          <Button
            as={Link}
            href={productRoute(product.slug)}
            variant="primary"
            size="large"
            data-measure-event="product_cta_click"
            data-measure-route={ROUTES.PRODUCTS}
          >
            {PRODUCTS_INDEX.featureCta}
          </Button>
          {product.badge ? <ProductBadge /> : null}
        </div>
      </div>
    </div>
  );
}
