import { Link, useParams } from 'react-router';
import Container from '../components/layout/Container/Container.jsx';
import Section from '../components/layout/Section/Section.jsx';
import Button from '../components/ui/Button/Button.jsx';
import Icon from '../components/ui/Icon/Icon.jsx';
import StatusChip from '../components/ui/StatusChip/StatusChip.jsx';
import TextLink from '../components/ui/TextLink/TextLink.jsx';
import PageMeta from '../components/seo/PageMeta.jsx';
import { productDetailHead } from '../seo/heads/products.js';
import { ROUTES, productRoute } from '../routes/paths.js';
import NotFoundPage from './NotFoundPage.jsx';
import {
  BADGE_EXPLAINER_PATH,
  PRIVACY_SECTION_ID,
  PRODUCT_BY_SLUG,
  PRODUCT_GROUPS,
  PRODUCTS,
  PRODUCTS_INDEX,
} from './ProductsPage.content.js';
import ProductBadge from '../features/products/components/ProductBadge.jsx';
import ProductMedia from '../features/products/components/ProductMedia.jsx';
import ProductView from '../features/products/components/ProductView.jsx';
import PrivacyFacts from '../features/products/components/PrivacyFacts.jsx';
import ResponsiveImage, {
  ScreenshotFrame,
} from '../components/ui/ResponsiveImage/ResponsiveImage.jsx';
import styles from './ProductDetailPage.module.css';
import eyebrowStyles from '../components/ui/Eyebrow/eyebrow.module.css';

/**
 * Product Detail — Proposal 4 (roadmap item B1), owner approval
 * 2026-12-06. The reusable product template; Eagergo is its first
 * instance.
 *
 * The page's job is evaluation and trust, in the template's fixed
 * order: identity (with the category stated honestly), what it does,
 * what you can do with it, how it is built, the privacy & security
 * summary, the handoff to the product's own site, the company context,
 * and the way back to the other products. The handoff is this site's
 * only outbound action (UX-15): the destination is named before the
 * click, and what does and does not happen is stated beside it
 * (UX-20, UX-22).
 *
 * The products are fixed content, so an unknown slug is simply a page
 * that does not exist: the application's own 404 state here, and a real
 * 404 from the document server (server/renderDocument.js).
 *
 * Phase 4 Step 5 (GA-3 §2): the hero media is the storyboard's V1 in
 * the §5.5 frame; the "What you can do with it" section carries the
 * V2–V5 sequence — each feature whose treated capture has landed
 * renders as an alternating ProductView split in journey order, the
 * rest keep the plain list item (the slot rule); the sign-in view
 * (V6) supports the "Get Eagergo" section only, when it lands. The
 * privacy & security summary is untouched in substance.
 */
export default function ProductDetailPage() {
  const { productSlug } = useParams();
  const product = PRODUCT_BY_SLUG[productSlug];

  if (!product) return <NotFoundPage />;

  // The sequence's media side alternates between landed views only.
  let viewCount = 0;
  const featureViews = product.features.map((feature) => {
    if (!feature.view) return null;
    const flip = viewCount % 2 === 1;
    viewCount += 1;
    return flip;
  });

  const others = PRODUCTS.filter(
    (candidate) => candidate.slug !== product.slug && candidate.status === 'live',
  );

  return (
    <>
      <PageMeta {...productDetailHead(product)} />

      {/* 1 — IDENTITY */}
      <section className={styles.hero} aria-labelledby="product-heading">
        <Container width="standard">
          <p className={styles.back}>
            <TextLink as={Link} to={ROUTES.PRODUCTS}>
              {PRODUCTS_INDEX.backToIndex}
            </TextLink>
          </p>
          <div className={styles.heroInner}>
            <p className={`t-label ${eyebrowStyles.eyebrow}`}>{PRODUCT_GROUPS[product.group]}</p>
            <h1 id="product-heading" className={`t-h1 ${styles.heroHeading}`}>
              {product.name}
            </h1>
            <p className={`t-body ${styles.categoryLine}`}>{product.categoryLine}</p>
            <span className={styles.heroRule} aria-hidden="true" />
            <p className={`t-body-lg ${styles.heroBody}`}>{product.heroLead}</p>
            <div className={styles.metaRow}>
              <StatusChip tone={product.statusTone}>{product.statusLabel}</StatusChip>
              {product.badge ? <ProductBadge /> : null}
            </div>
            <div className={styles.actions}>
              <Button href={product.getIt.href} external variant="primary" size="large">
                {product.getIt.label}
              </Button>
              <TextLink href={`#${PRIVACY_SECTION_ID}`}>{product.privacyHeading}</TextLink>
            </div>
          </div>
          <div className={styles.heroMedia}>
            <ProductMedia media={product.media} priority />
          </div>
        </Container>
      </section>

      {/* 2 — WHAT IT DOES */}
      <Section spacing="lg" aria-labelledby="product-story-heading">
        <Container width="standard">
          <div className={styles.split}>
            <h2 id="product-story-heading" className={`t-h2 ${styles.splitHeading}`}>
              {product.storyHeading}
            </h2>
            <div className={styles.splitBody}>
              {product.story.map((paragraph) => (
                <p key={paragraph} className={`t-body-lg ${styles.paragraph}`}>
                  {paragraph}
                </p>
              ))}
              <p className={`t-body ${styles.slogan}`}>
                {product.name}’s own slogan: “{product.slogan}”
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* 3 — WHAT YOU CAN DO WITH IT */}
      <Section spacing="lg" surface="secondary" aria-labelledby="product-features-heading">
        <Container width="standard">
          <div className={styles.split}>
            <h2 id="product-features-heading" className={`t-h2 ${styles.splitHeading}`}>
              {product.featuresHeading}
            </h2>
            <ul className={styles.features}>
              {product.features.map((feature, index) =>
                feature.view ? (
                  <li key={feature.name} className={styles.featureView}>
                    <ProductView feature={feature} flip={featureViews[index]} />
                  </li>
                ) : (
                  <li key={feature.name} className={styles.feature}>
                    <h3 className={`t-h3 ${styles.featureName}`}>
                      <Icon name="check" size="sm" className={styles.featureIcon} />
                      {feature.name}
                    </h3>
                    <p className={`t-body ${styles.featureBody}`}>{feature.description}</p>
                  </li>
                ),
              )}
            </ul>
          </div>
        </Container>
      </Section>

      {/* 4 — HOW IT IS BUILT */}
      <Section spacing="lg" aria-labelledby="product-built-heading">
        <Container width="standard">
          <div className={styles.split}>
            <h2 id="product-built-heading" className={`t-h2 ${styles.splitHeading}`}>
              {product.builtHeading}
            </h2>
            <div className={styles.splitBody}>
              {product.built.map((paragraph) => (
                <p key={paragraph} className={`t-body-lg ${styles.paragraph}`}>
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* 5 — PRIVACY & SECURITY SUMMARY */}
      <Section
        spacing="lg"
        surface="secondary"
        id={PRIVACY_SECTION_ID}
        aria-labelledby="product-privacy-heading"
      >
        <Container width="standard">
          <div className={styles.privacyHead}>
            <p className={`t-label ${eyebrowStyles.eyebrow}`}>{product.privacyEyebrow}</p>
            <h2 id="product-privacy-heading" className={`t-h2 ${styles.splitHeading}`}>
              {product.privacyHeading}
            </h2>
            <p className={`t-body ${styles.privacyIntro}`}>{product.privacyIntro}</p>
          </div>
          <PrivacyFacts facts={product.privacyFacts} />
          <p className={styles.privacyNotice}>
            <TextLink href={product.privacyNotice.href} external>
              {product.privacyNotice.label}
            </TextLink>
          </p>
        </Container>
      </Section>

      {/* 6 — GET IT */}
      <Section spacing="lg" aria-labelledby="product-getit-heading">
        <Container width="standard">
          <div className={styles.getIt}>
            <h2 id="product-getit-heading" className={`t-h2 ${styles.splitHeading}`}>
              {product.getItHeading}
            </h2>
            <PrivacyFacts facts={product.availability} />
            <p className={`t-body ${styles.getItBody}`}>{product.getItExpectation}</p>
            <p className={`t-body ${styles.getItBody}`}>{product.getItNotHappens}</p>
            {product.media.signIn ? (
              <figure className={styles.signInView}>
                <ScreenshotFrame>
                  <ResponsiveImage
                    avifSrcSet={product.media.signIn.avifSrcSet}
                    webpSrcSet={product.media.signIn.webpSrcSet}
                    fallbackSrc={product.media.signIn.src}
                    sizes="(max-width: 599.98px) 100vw, 480px"
                    alt={product.media.signIn.alt}
                    width={product.media.signIn.width}
                    height={product.media.signIn.height}
                  />
                </ScreenshotFrame>
                <figcaption className={`t-caption ${styles.signInCaption}`}>
                  {product.media.signIn.caption}
                </figcaption>
              </figure>
            ) : null}
            <div>
              <Button href={product.getIt.href} external variant="primary" size="large">
                {product.getIt.label}
              </Button>
            </div>
          </div>
        </Container>
      </Section>

      {/* 7 — COMPANY CONTEXT: THE BADGE, SUMMARISED HERE */}
      <Section spacing="lg" surface="secondary" aria-labelledby="product-company-heading">
        <Container width="standard">
          <div className={styles.company}>
            <p className={`t-label ${eyebrowStyles.eyebrow}`}>Built by Valida</p>
            <h2 id="product-company-heading" className={`t-h2 ${styles.splitHeading}`}>
              {product.companyHeading}
            </h2>
            <p className={`t-body-lg ${styles.paragraph}`}>{product.companyBody}</p>
            <div className={styles.companyLinks}>
              <TextLink as={Link} to={BADGE_EXPLAINER_PATH}>
                What the badge means
              </TextLink>
              <TextLink as={Link} to={ROUTES.ABOUT}>
                About Valida
              </TextLink>
            </div>
          </div>
        </Container>
      </Section>

      {/* 8 — MORE PRODUCTS */}
      <Section spacing="lg" aria-labelledby="product-more-heading">
        <Container width="standard">
          <h2 id="product-more-heading" className={`t-h2 ${styles.moreHeading}`}>
            {product.moreHeading}
          </h2>
          <p className={`t-body ${styles.moreBody}`}>{product.moreBody}</p>
          <ul className={styles.moreList}>
            {others.map((other) => (
              <li key={other.slug} className={styles.moreItem}>
                <TextLink as={Link} to={productRoute(other.slug)}>
                  {other.name}
                </TextLink>
              </li>
            ))}
            <li className={styles.moreItem}>
              <TextLink as={Link} to={ROUTES.PRODUCTS}>
                {PRODUCTS_INDEX.backToIndex}
              </TextLink>
            </li>
            <li className={styles.moreItem}>
              <TextLink as={Link} to={ROUTES.SERVICES}>
                Valida’s services
              </TextLink>
            </li>
          </ul>
        </Container>
      </Section>
    </>
  );
}
