import { Link } from 'react-router';
import Container from '../components/layout/Container/Container.jsx';
import Section from '../components/layout/Section/Section.jsx';
import MProduct from '../components/content/MProduct/MProduct.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import Button from '../components/ui/Button/Button.jsx';
import Icon from '../components/ui/Icon/Icon.jsx';
import HeroSplit from '../components/heroes/HeroSplit.jsx';
import PageMeta from '../components/seo/PageMeta.jsx';
import { PRODUCTS_HEAD } from '../seo/heads/products.js';
import { CONTACT_GENERAL_ENQUIRIES_PATH, ROUTES } from '../routes/paths.js';
import { SERVICES_CTA } from './ServicesPage.content.js';
import {
  BADGE_EXPLAINER_PATH,
  BADGE_SECTION_ID,
  HOW_WE_BUILD,
  MORE_FROM_VALIDA,
  PRODUCTS,
  PRODUCTS_CTA_EYEBROW,
  PRODUCTS_INDEX,
} from './ProductsPage.content.js';
import { STANDARD_LINK_LABEL } from './HowWeBuildPage.content.js';
import ProductFeature from '../features/products/components/ProductFeature.jsx';
import ProductMedia from '../features/products/components/ProductMedia.jsx';
import InDevelopmentPanel from '../features/products/components/InDevelopmentPanel.jsx';
import styles from './ProductsPage.module.css';
import eyebrowStyles from '../components/ui/Eyebrow/eyebrow.module.css';

/**
 * Products — Proposal 4 (roadmap item B1), owner approval 2026-12-06.
 * Direction A, "The Showcase".
 *
 * The index of the products layer, in the reading order the two-layer
 * brand needs: the build discipline first (the statement hero), then
 * the proof — one real, shipped product, shown large — then the
 * security future, honestly labelled, then what the Built by Valida
 * badge means, then the services enquiry route, untouched. The page
 * carries no outbound link: leaving the site happens only from a
 * product's own page (UX-15).
 *
 * Phase 4 Step 5 (the Phase 3 prototype's anatomy, GA-3 §2): the hero
 * is the T-Hero-Split — statement and actions left, the product's one
 * media slot right (the mark-and-index panel until the GA-3 hero
 * capture lands; the framed capture after) — engaging at the named
 * --hero-split container threshold (§1.1). CR-F-025 (central merge):
 * the hero now consumes the shared HeroSplit component, as the
 * Services pages do — Step 5's hand-rolled split is retired. The
 * judged deltas (container semantics, title font, measures, eyebrow
 * treatment, D-3 ladder) are the merge plan §3's D-1…D-5, reserved
 * for WS-VIS's post-merge arbitration. The featured product sits
 * in the M-Product shelf, whose Built-by-Valida sign-off stands at the
 * shelf's own rank (Phase 1 §3.5); the hero's primary action anchors
 * to it (Phase 1 §4.4's Products exception: the product primary leads).
 *
 * Copy lives in ProductsPage.content.js under the claim-control rules
 * documented there.
 */
export default function ProductsPage() {
  const liveProducts = PRODUCTS.filter((product) => product.status === 'live');
  const featured = liveProducts[0];

  return (
    <>
      <PageMeta {...PRODUCTS_HEAD} />

      {/* 1 — STATEMENT + THE PRODUCT'S MEDIA SLOT (T-Hero-Split) */}
      <section className={styles.hero} aria-labelledby="products-heading">
        <Container width="standard">
          <HeroSplit
            eyebrow={PRODUCTS_INDEX.eyebrow}
            title={PRODUCTS_INDEX.heading}
            lead={PRODUCTS_INDEX.intro}
            titleId="products-heading"
            media={featured ? <ProductMedia media={featured.media} priority /> : null}
          >
            <Button
              href="#eagergo"
              variant="primary"
              size="large"
              data-measure-event="product_cta_click"
              data-measure-route={ROUTES.PRODUCTS}
            >
              {PRODUCTS_INDEX.featureCta}
            </Button>
            <Button href={`#${BADGE_SECTION_ID}`} variant="ghost" size="large" className={styles.heroSecondary}>
              {PRODUCTS_INDEX.buildCta} <span aria-hidden="true">→</span>
            </Button>
          </HeroSplit>
        </Container>
      </section>

      {/* 2 — THE LIVE PRODUCTS, FEATURED (the M-Product shelf) */}
      <Section spacing="lg" aria-label="Featured products" id="eagergo">
        <Container width="standard">
          <p className={`t-body ${styles.rationale}`}>{MORE_FROM_VALIDA.rationale}</p>
          <Reveal>
            <MProduct standardHref={BADGE_EXPLAINER_PATH}>
              <div className={styles.features}>
                {liveProducts.map((product) => (
                  <ProductFeature key={product.slug} product={product} />
                ))}
              </div>
            </MProduct>
          </Reveal>
        </Container>
      </Section>

      {/* 3 — SECURITY PRODUCTS, IN DEVELOPMENT */}
      <Section spacing="lg" surface="secondary" aria-label="Security products">
        <Container width="standard">
          <InDevelopmentPanel />
        </Container>
      </Section>

      {/* 4 — HOW WE BUILD: THE BADGE, SUMMARISED. The full standard lives
          on its own page (Proposal 5, HWB-07); this section stays as the
          summary the published anchor promises, and defers to it. */}
      <Section
        spacing="lg"
        id={BADGE_SECTION_ID}
        aria-labelledby="how-we-build-heading"
      >
        <Container width="standard">
          <div className={styles.buildHead}>
            <p className={`t-label ${eyebrowStyles.eyebrow}`}>{HOW_WE_BUILD.eyebrow}</p>
            <h2 id="how-we-build-heading" className={`t-h2 ${styles.buildHeading}`}>
              {HOW_WE_BUILD.heading}
            </h2>
            <p className={`t-body-lg ${styles.buildIntro}`}>{HOW_WE_BUILD.intro}</p>
          </div>

          <div className={styles.principles}>
            {HOW_WE_BUILD.principles.map((principle) => (
              <div key={principle.heading} className={styles.principle}>
                <Icon name={principle.icon} size="lg" className={styles.principleIcon} />
                <h3 className={`t-h3 ${styles.principleHeading}`}>{principle.heading}</h3>
                <p className={`t-body ${styles.principleBody}`}>{principle.body}</p>
              </div>
            ))}
          </div>

          <div className={styles.criteria}>
            <p className={`t-body ${styles.criteriaIntro}`}>{HOW_WE_BUILD.certifiesIntro}</p>
            <ul className={styles.certifies}>
              {HOW_WE_BUILD.certifies.map((item) => (
                <li key={item} className={`t-body ${styles.certifyItem}`}>
                  <Icon name="check" size="sm" className={styles.certifyIcon} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div>
              <Button
                as={Link}
                href={BADGE_EXPLAINER_PATH}
                variant="secondary"
                size="standard"
                className={styles.standardCta}
              >
                {STANDARD_LINK_LABEL}
              </Button>
            </div>
          </div>
        </Container>
      </Section>

      {/* 5 — ENQUIRY ROUTE */}
      <Section spacing="lg" surface="secondary" aria-labelledby="products-cta-heading">
        <Container width="standard">
          <div className={styles.cta}>
            <p className={`t-label ${eyebrowStyles.eyebrow}`}>{PRODUCTS_CTA_EYEBROW}</p>
            <h2 id="products-cta-heading" className={`t-h2 ${styles.ctaHeading}`}>
              {SERVICES_CTA.heading}
            </h2>
            <p className={`t-body-lg ${styles.ctaBody}`}>{SERVICES_CTA.body}</p>
            <div>
              <Button as={Link} href={CONTACT_GENERAL_ENQUIRIES_PATH} variant="primary" size="large">
                {SERVICES_CTA.cta}
              </Button>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
