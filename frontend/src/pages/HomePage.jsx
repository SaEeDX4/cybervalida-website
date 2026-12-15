import { Link } from 'react-router';
import Container from '../components/layout/Container/Container.jsx';
import Section from '../components/layout/Section/Section.jsx';
import Button from '../components/ui/Button/Button.jsx';
import TextLink from '../components/ui/TextLink/TextLink.jsx';
import EmergencyCta from '../components/ui/EmergencyCta/EmergencyCta.jsx';
import HeroHome from '../components/heroes/HeroHome.jsx';
import StandardDocument from '../components/content/StandardDocument/StandardDocument.jsx';
import MFacts from '../components/content/MFacts/MFacts.jsx';
import MStandard from '../components/content/MStandard/MStandard.jsx';
import MWorkedExample from '../components/content/MWorkedExample/MWorkedExample.jsx';
import MProduct from '../components/content/MProduct/MProduct.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import ProductMedia from '../features/products/components/ProductMedia.jsx';
import PageMeta from '../components/seo/PageMeta.jsx';
import { STATIC_HEADS } from '../seo/routeHeads.js';
import { ROUTES, productRoute, serviceRoute } from '../routes/paths.js';
import {
  HERO,
  HERO_DOCUMENT,
  POSITIONING,
  CAPABILITIES,
  SERVICES_BAND,
  WORKED_EXAMPLE,
  PHILOSOPHY,
  OPERATING,
  CAREERS_FEATURE,
  FINAL_CTA,
  CLOSING_BAND,
  EMERGENCY_BAND,
} from './HomePage.content.js';
import {
  AT_A_GLANCE,
  SIGN_OFF,
  BUILT,
  VULNERABILITIES,
  PRIVACY,
} from './HowWeBuildPage.content.js';
import { PRODUCTS, PRODUCTS_INDEX } from './ProductsPage.content.js';
import { SERVICE_BY_TITLE } from './ServicesPage.content.js';
import styles from './HomePage.module.css';

/**
 * Home — Phase 4 Step 2, Direction B ("The Standard, Composed").
 *
 * Section sequence (Phase 1 §5, Phase 4 plan Step 2):
 *   1 Hero (offer + mechanism + the composed standard as proof)
 *   2 M-Facts strip · 3 Problem → Solution (positioning) · 4 Services
 *   5 The standard band (M-Standard) · 6 DMARC worked example
 *   7 Products shelf (M-Product) · 8 Merged philosophy statement
 *   9 Careers (demoted) · 10 Emergency band (Step 6, GA-1 §6.2) ·
 *   11 Closing CTA band · (12 Global Footer)
 *
 * The hero document is real text (A-08) and the heading outline
 * descends h1 → h2 → h3 through it with no skipped level (A-17,
 * discharged here for Home). SecurityField does not appear: P2 is
 * retired under Direction B (Addendum D).
 *
 * CLAIM CONTROL (02_BRAND_TRUTH_AND_CLAIMS.md) — unchanged law:
 * capability entries describe technical direction, never delivered
 * work; the page contains no customer, certification, metric, award or
 * track-record claim. The only figures on the page are the standard's
 * own gate counts (M-Standard, dated) and the company's registered
 * facts (M-Facts). There is no Job record and no role preview.
 *
 * Motion (Addendum D): P4 Evidence Rise on the below-fold bands, P5
 * Card Assurance on the product card, P11 Ledger Count on the
 * standard's gate figures — real figures only.
 */

const STANDARD_CLAUSES = [
  { title: SIGN_OFF.heading, text: SIGN_OFF.summary },
  { title: BUILT.heading, text: BUILT.summary },
  { title: VULNERABILITIES.heading, text: VULNERABILITIES.summary },
  { title: PRIVACY.heading, text: PRIVACY.summary },
];

// The standard's gates, in numbers — the repository's own counts, as
// the How We Build standard states them (clause 03, Verify stage).
// The figures DERIVE from the canonical content source
// (HowWeBuildPage.content.js, BUILT.gates.rows) so a count changes in
// exactly one place and Home can never silently go stale wearing the
// standard's authority (CR-F-014). Dated, because counts move: the
// caption under the band says when. Home's labels are its own display
// copy; the facts are the figures.
const gateFigure = (rowLabel) => {
  const row = BUILT.gates.rows.find((entry) => entry.label === rowLabel);
  const figure = row.statement.match(/^[\d,]+/)[0];
  return { figure, value: Number(figure.replace(/,/g, '')) };
};

const STANDARD_GATES = [
  { ...gateFigure('Checks on every pull request'), label: 'checks on every pull request' },
  { ...gateFigure('Frontend tests'), label: 'frontend tests' },
  { ...gateFigure('Backend unit tests'), label: 'backend unit tests' },
  { ...gateFigure('Backend database tests'), label: 'backend database tests in CI' },
];

const eagergo = PRODUCTS.find((product) => product.slug === 'eagergo');

export default function HomePage() {
  return (
    <>
      <PageMeta {...STATIC_HEADS.HOME} />

      {/* 1 — HERO */}
      <section className={styles.hero} aria-label="Introduction">
        <Container width="standard">
          <HeroHome
            eyebrow={HERO.eyebrow}
            headline={
              <>
                {HERO.headingLines[0]}
                <br /> {HERO.headingLines[1]}
              </>
            }
            mechanism={HERO.body}
            note={
              <>
                {HERO.noteLead} <strong>{HERO.noteStrong}</strong> {HERO.noteTail}
              </>
            }
            proof={
              <StandardDocument
                title={HERO_DOCUMENT.title}
                clauses={HERO_DOCUMENT.clauses}
                limitsLine={HERO_DOCUMENT.limitsLine}
                href={ROUTES.HOW_WE_BUILD}
                caption={
                  <>
                    {HERO_DOCUMENT.captionLead} <em>{HERO_DOCUMENT.captionEmphasis}</em>
                    {HERO_DOCUMENT.captionTail}
                  </>
                }
              />
            }
          >
            <Button as={Link} href={ROUTES.CONTACT} variant="primary" size="large">
              {HERO.primaryCta}
            </Button>
            <Button as={Link} href={ROUTES.SERVICES} variant="ghost" size="large">
              {HERO.secondaryCta}
            </Button>
          </HeroHome>
        </Container>
      </section>

      {/* 2 — M-FACTS STRIP */}
      <div className={styles.factsWrap}>
        <Container width="standard">
          <MFacts />
        </Container>
      </div>

      {/* 3 — PROBLEM → SOLUTION (POSITIONING) */}
      <Section spacing="md" aria-labelledby="home-positioning-heading">
        <Container width="standard">
          <Reveal>
            <p className={`t-label ${styles.bandLabel}`}>{POSITIONING.label}</p>
            <h2 id="home-positioning-heading" className={`t-title1 ${styles.positioningHeading}`}>
              {POSITIONING.heading}
            </h2>
            <p className={`t-body-lg t-measure ${styles.positioningBody}`}>{POSITIONING.body}</p>
          </Reveal>
        </Container>
      </Section>

      {/* 4 — SERVICES */}
      <Section spacing="md" aria-labelledby="home-services-heading">
        <Container width="standard">
          <p className={`t-label ${styles.bandLabel}`}>{SERVICES_BAND.label}</p>
          <h2 id="home-services-heading" className={`t-title2 ${styles.bandHeading}`}>
            {CAPABILITIES.heading}
          </h2>
          <ul className={styles.svcList}>
            {SERVICES_BAND.featuredTitles.map((title, index) => {
              const item = CAPABILITIES.items.find((entry) => entry.title === title);
              return (
                <Reveal as="li" key={title} index={index} className={styles.svcItem}>
                  <Link
                    className={styles.svcRow}
                    to={serviceRoute(SERVICE_BY_TITLE[title].slug)}
                  >
                    <span className={`t-mono-v2 ${styles.svcIndex}`} aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className={styles.svcContent}>
                      <h3 className={`t-headline ${styles.svcTitle}`}>{item.title}</h3>
                      <p className={`t-body-sm ${styles.svcBody}`}>{item.body}</p>
                    </span>
                    <span className={styles.svcArrow} aria-hidden="true">
                      →
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </ul>
          <p className={styles.viewAll}>
            <TextLink as={Link} to={ROUTES.SERVICES}>
              {SERVICES_BAND.viewAllLabel} →
            </TextLink>
          </p>
        </Container>
      </Section>

      {/* 5 — THE STANDARD BAND */}
      <Section spacing="lg" surface="secondary" aria-label="The standard">
        <Container width="standard">
          <Reveal>
            <MStandard
              statement={AT_A_GLANCE.summary}
              clauses={STANDARD_CLAUSES}
              gates={STANDARD_GATES}
              limits={AT_A_GLANCE.limitsShort.join(' ')}
              standardHref={ROUTES.HOW_WE_BUILD}
              countFigures
            />
            <p className={`t-caption ${styles.countsCaption}`}>Counts as of December 2026</p>
          </Reveal>
        </Container>
      </Section>

      {/* 6 — DMARC WORKED EXAMPLE */}
      <Section spacing="md" aria-labelledby="home-worked-example-heading">
        <Container width="standard">
          {/* HB-4: at the wide breakpoint the band head takes the left
              column and the timeline the right — the page's own
              two-column grammar (the philosophy band below) — so the
              timeline no longer sits beside a full-height dead field.
              Below it, head and timeline stack as before. */}
          <div className={styles.workedGrid}>
            <div>
              <p className={`t-label ${styles.bandLabel}`}>{WORKED_EXAMPLE.label}</p>
              <h2 id="home-worked-example-heading" className={`t-title2 ${styles.bandHeading}`}>
                {WORKED_EXAMPLE.heading}
              </h2>
              <p className={`t-body t-measure ${styles.bandIntro}`}>{WORKED_EXAMPLE.intro}</p>
            </div>
            <MWorkedExample stages={WORKED_EXAMPLE.stages} revealStages />
          </div>
        </Container>
      </Section>

      {/* 7 — PRODUCTS SHELF */}
      <Section spacing="md" aria-labelledby="home-products-heading">
        <Container width="standard">
          <p className={`t-label ${styles.bandLabel}`}>Products</p>
          <h2 id="home-products-heading" className={`t-title2 ${styles.bandHeading}`}>
            {PRODUCTS_INDEX.heading}
          </h2>
          <Reveal>
            <MProduct standardHref={ROUTES.HOW_WE_BUILD}>
              {/* P5's lift + pre-rendered shadow layer ride on this
                  wrapper (MO-STEP2-03); the card itself only ever
                  transitions its border colour. */}
              <div className={styles.productLift}>
                <article className={styles.productCard}>
                  <ProductMedia media={eagergo.media} />
                  <div className={styles.productBody}>
                    <h3 className={`t-title3 ${styles.productName}`}>{eagergo.name}</h3>
                    <p className={`t-body-sm ${styles.productCategory}`}>{eagergo.categoryLine}</p>
                    <p className={`t-body ${styles.productLead}`}>{eagergo.lead}</p>
                    <TextLink as={Link} to={productRoute('eagergo')}>
                      {PRODUCTS_INDEX.featureCta} →
                    </TextLink>
                  </div>
                </article>
              </div>
            </MProduct>
          </Reveal>
        </Container>
      </Section>

      {/* 8 — MERGED PHILOSOPHY STATEMENT */}
      <Section spacing="md" surface="secondary" aria-labelledby="home-philosophy-heading">
        <Container width="standard">
          <Reveal>
            <div className={styles.philosophyGrid}>
              <div>
                <p className={`t-label ${styles.bandLabel}`}>{PHILOSOPHY.label}</p>
                <h2 id="home-philosophy-heading" className={`t-title2 ${styles.bandHeading}`}>
                  {PHILOSOPHY.heading}
                </h2>
                <p className={`t-body ${styles.philosophyBody}`}>{PHILOSOPHY.body}</p>
                <p className={`t-body ${styles.philosophyBody}`}>{POSITIONING.body}</p>
              </div>
              <ul className={styles.principleList}>
                {PHILOSOPHY.principles.map((principle) => (
                  <li key={principle.title} className={styles.principleItem}>
                    <h3 className={`t-headline ${styles.principleTitle}`}>{principle.title}</h3>
                    <p className={`t-body-sm ${styles.principleBody}`}>{principle.body}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className={styles.operatingBlock}>
              <p className={`t-title3 ${styles.operatingHeading}`}>{OPERATING.heading}</p>
              <ul className={styles.operatingGrid}>
                {OPERATING.principles.map((principle) => (
                  <li key={principle.title} className={styles.operatingItem}>
                    <h3 className={`t-label ${styles.operatingTitle}`}>{principle.title}</h3>
                    <p className={`t-body-sm ${styles.operatingBody}`}>{principle.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* 9 — CAREERS (DEMOTED) */}
      <Section spacing="md" aria-labelledby="home-careers-heading">
        <Container width="standard">
          <Reveal>
            <div className={styles.careersGrid}>
              <div>
                <p className={`t-label ${styles.bandLabel}`}>{CAREERS_FEATURE.label}</p>
                <h2 id="home-careers-heading" className={`t-title2 ${styles.bandHeading}`}>
                  {CAREERS_FEATURE.heading}
                </h2>
                <p className={`t-body t-measure ${styles.careersBody}`}>{CAREERS_FEATURE.body}</p>
              </div>
              <div className={styles.careersAction}>
                <Button as={Link} href={ROUTES.CAREERS} variant="secondary">
                  {CAREERS_FEATURE.cta}
                </Button>
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* 10 — EMERGENCY BAND (Step 6, GA-1 §6.2): the door at the foot
          of Home, beside the pack's sentence. The door and its route
          ship together; the band is calm by rule (§7.3). The band
          carries a region label, not a heading: its title is the door
          lockup's own label, and the decided §5 heading sequence
          (pinned by the page test) gains no member from a utility
          band. */}
      <Section spacing="md" aria-label="Under attack?">
        <Container width="standard">
          <Reveal>
            <div className={styles.emergencyGrid}>
              <EmergencyCta to={ROUTES.UNDER_ATTACK} fromRoute={ROUTES.HOME} />
              <p className={`t-body t-measure ${styles.emergencyBody}`}>{EMERGENCY_BAND.body}</p>
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* 11 — CLOSING CTA BAND (§7.9) */}
      <Section spacing="lg" surface="secondary" aria-labelledby="home-closing-heading">
        <Container width="standard">
          <Reveal>
            <div className={styles.closingInner}>
              <h2 id="home-closing-heading" className="t-title2">
                {FINAL_CTA.heading}
              </h2>
              <p className={`t-body-lg ${styles.closingLine}`}>{CLOSING_BAND.line}</p>
              <Button as={Link} href={ROUTES.CONTACT} variant="primary" size="large">
                {CLOSING_BAND.cta}
              </Button>
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
