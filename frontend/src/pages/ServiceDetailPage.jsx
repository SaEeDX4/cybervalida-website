import { Link, useParams } from 'react-router';
import Container from '../components/layout/Container/Container.jsx';
import Section from '../components/layout/Section/Section.jsx';
import Button from '../components/ui/Button/Button.jsx';
import Icon from '../components/ui/Icon/Icon.jsx';
import HeroSplit from '../components/heroes/HeroSplit.jsx';
import StandardDocument from '../components/content/StandardDocument/StandardDocument.jsx';
import MExpect from '../components/content/MExpect/MExpect.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import ScrollWitness from '../components/motion/ScrollWitness.jsx';
import PageMeta from '../components/seo/PageMeta.jsx';
import { serviceDetailHead } from '../seo/heads/services.js';
import { CONTACT_GENERAL_ENQUIRIES_PATH, ROUTES, serviceRoute } from '../routes/paths.js';
import NotFoundPage from './NotFoundPage.jsx';
import { HERO_DOCUMENT } from './HomePage.content.js';
import { EXPECT } from './ContactPage.content.js';
import {
  BUYER_LABELS,
  DELIVERABLES_HEADING,
  DELIVERABLES_INTRO,
  ENGAGEMENT_HEADING,
  MORE_SERVICES_HEADING,
  SCOPE_HEADING,
  SERVICES,
  SERVICE_BY_SLUG,
  SERVICE_DETAIL,
  SERVICE_DETAIL_CLOSING,
  SERVICES_CTA,
} from './ServicesPage.content.js';
import styles from './ServiceDetailPage.module.css';

/**
 * Service Detail — Phase 4 Step 4 (Evolve), one page per canonical
 * capability area, on the Phase 3 gate-passed prototype
 * (phase3-pages/service-detail.html).
 *
 * The template's anatomy: hero (T-Hero-Split, the composed standard
 * in the media slot per §1.3 of the Phase 4 plan) → the BUYER LAYER →
 * Scope → Deliverables → Engagement → closing CTA band → the other
 * areas. The buyer layer (Phase 1 §5: who this is for, the typical
 * starting point, the first deliverable) is the D6 pack's text
 * verbatim as approved at the Phase 4 gate (PHASE4-GA2-SERVICE-PACK
 * §3; approval recorded 2026-12-14) — it qualifies fit before the
 * doctrine, which is the journey defect Phase 1 exists to fix.
 *
 * The Engagement section carries the clause-level link into How We
 * Build (Phase 1 §3.4.3), counted as a `how_we_build_referral` from
 * 'service-link'. The closing band (§7.9) carries the compressed
 * M-Expect line with the decided D1 facts.
 *
 * A-17: the hero document's title is an <h2> and its clauses <h3>s,
 * so the outline descends h1 → h2 → h3 through the document with no
 * skipped level — discharged here for Services and Service detail.
 * Motion: P3 Scroll Witness (the long-form reading template) + P4
 * Evidence Rise on the below-fold bands, each with its §8.4
 * reduced-motion end-state.
 *
 * The areas are fixed content, so an unknown slug is simply a page
 * that does not exist: the page renders the application's own 404
 * state, and the document server answers the same URL with a real
 * 404 and the NOT_FOUND head (server/renderDocument.js).
 */
export default function ServiceDetailPage() {
  const { serviceSlug } = useParams();
  const service = SERVICE_BY_SLUG[serviceSlug];

  if (!service) return <NotFoundPage />;

  const others = SERVICES.filter((candidate) => candidate.slug !== service.slug);

  const buyerBlocks = [
    { label: BUYER_LABELS.who, text: service.buyer.who },
    { label: BUYER_LABELS.startingPoint, text: service.buyer.startingPoint },
    { label: BUYER_LABELS.firstDeliverable, text: service.buyer.firstDeliverable },
  ];

  return (
    <>
      <PageMeta {...serviceDetailHead(service)} />
      <ScrollWitness />

      {/* 1 — THE AREA (T-Hero-Split + the composed standard) */}
      <section className={styles.hero} aria-label="Introduction">
        <Container width="standard">
          <HeroSplit
            eyebrow={SERVICE_DETAIL.eyebrow}
            title={service.title}
            lead={service.lead}
            media={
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
            <Button as={Link} href={CONTACT_GENERAL_ENQUIRIES_PATH} variant="primary" size="large">
              {SERVICES_CTA.cta}
            </Button>
            <Button as={Link} href={ROUTES.SERVICES} variant="ghost" size="large">
              {SERVICE_DETAIL.allServicesCta} <span aria-hidden="true">→</span>
            </Button>
          </HeroSplit>
        </Container>
      </section>

      {/* 2 — THE BUYER LAYER (GA-2, verbatim as approved) */}
      <Section spacing="md" surface="secondary">
        <Container width="standard">
          <Reveal>
            <div className={styles.buyerGrid}>
              {buyerBlocks.map((block) => (
                <div key={block.label} className={styles.buyerBlock}>
                  <h2 className={`t-headline ${styles.buyerLabel}`}>{block.label}</h2>
                  <p className={`t-body ${styles.buyerText}`}>{block.text}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* 3 — SCOPE */}
      <Section spacing="md" aria-labelledby="service-scope-heading">
        <Container width="standard">
          <Reveal>
            <div className={styles.split}>
              <h2 id="service-scope-heading" className={`t-title2 ${styles.splitHeading}`}>
                {SCOPE_HEADING}
              </h2>
              <div className={styles.splitBody}>
                {service.scope.map((paragraph) => (
                  <p key={paragraph} className={`t-body-lg ${styles.paragraph}`}>
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* 4 — DELIVERABLES */}
      <Section spacing="md" surface="secondary" aria-labelledby="service-deliverables-heading">
        <Container width="standard">
          <Reveal>
            <div className={styles.split}>
              <div>
                <h2 id="service-deliverables-heading" className={`t-title2 ${styles.splitHeading}`}>
                  {DELIVERABLES_HEADING}
                </h2>
                <p className={`t-body ${styles.splitIntro}`}>{DELIVERABLES_INTRO}</p>
              </div>
              <ul className={styles.deliverables}>
                {service.deliverables.map((item) => (
                  <li key={item} className={styles.deliverable}>
                    <Icon name="check" size="md" className={styles.deliverableIcon} />
                    <span className="t-body">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* 5 — ENGAGEMENT SHAPE (+ the standard link, Phase 1 §3.4.3) */}
      <Section spacing="md" aria-labelledby="service-engagement-heading">
        <Container width="standard">
          <Reveal>
            <div className={styles.split}>
              <h2 id="service-engagement-heading" className={`t-title2 ${styles.splitHeading}`}>
                {ENGAGEMENT_HEADING}
              </h2>
              <div className={styles.splitBody}>
                <p className={`t-body-lg ${styles.paragraph}`}>{service.engagement}</p>
                <div>
                  <Button
                    as={Link}
                    href={ROUTES.HOW_WE_BUILD}
                    variant="ghost"
                    className={styles.engagementCta}
                    data-measure-event="how_we_build_referral"
                    data-measure-route="service-link"
                  >
                    {SERVICE_DETAIL.standardLinkLabel} <span aria-hidden="true">→</span>
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* 6 — CLOSING CTA BAND (§7.9, composed headline + compressed M-Expect) */}
      <Section spacing="lg" surface="secondary" aria-labelledby="service-closing-heading">
        <Container width="standard">
          <Reveal>
            <div className={styles.closingInner}>
              <p className={`t-label ${styles.closingLabel}`}>{SERVICE_DETAIL_CLOSING.eyebrow}</p>
              <h2 id="service-closing-heading" className="t-title2">
                {SERVICE_DETAIL_CLOSING.heading}
              </h2>
              <p className={`t-body-lg ${styles.closingLine}`}>{SERVICES_CTA.body}</p>
              <MExpect
                compressed
                who={EXPECT.who}
                when={EXPECT.when}
                next={EXPECT.next}
                className={styles.closingExpect}
              />
              <Button as={Link} href={CONTACT_GENERAL_ENQUIRIES_PATH} variant="primary" size="large">
                {SERVICES_CTA.cta}
              </Button>
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* 7 — THE OTHER AREAS */}
      <Section spacing="md" aria-labelledby="service-more-heading">
        <Container width="standard">
          <Reveal>
            <h2 id="service-more-heading" className={`t-title2 ${styles.moreHeading}`}>
              {MORE_SERVICES_HEADING}
            </h2>
            <ul className={styles.moreList}>
              {others.map((other) => (
                <li key={other.slug} className={styles.moreItem}>
                  <Link
                    className={styles.moreLink}
                    to={serviceRoute(other.slug)}
                    data-measure-event="service_cta_click"
                    data-measure-route={serviceRoute(other.slug)}
                  >
                    {other.title} <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className={styles.allServices}>
              <Button
                as={Link}
                href={ROUTES.SERVICES}
                variant="ghost"
                className={styles.allServicesCta}
              >
                {SERVICE_DETAIL.allServicesCta} <span aria-hidden="true">→</span>
              </Button>
            </p>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
