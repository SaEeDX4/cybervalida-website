import { Link } from 'react-router';
import Container from '../components/layout/Container/Container.jsx';
import Section from '../components/layout/Section/Section.jsx';
import Button from '../components/ui/Button/Button.jsx';
import TextLink from '../components/ui/TextLink/TextLink.jsx';
import Icon from '../components/ui/Icon/Icon.jsx';
import HeroSplit from '../components/heroes/HeroSplit.jsx';
import StandardDocument from '../components/content/StandardDocument/StandardDocument.jsx';
import MExpect from '../components/content/MExpect/MExpect.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import PageMeta from '../components/seo/PageMeta.jsx';
import { SERVICES_HEAD } from '../seo/heads/services.js';
import { CONTACT_GENERAL_ENQUIRIES_PATH, ROUTES, serviceRoute } from '../routes/paths.js';
import { HERO_DOCUMENT } from './HomePage.content.js';
import { EXPECT } from './ContactPage.content.js';
import {
  INCIDENT_BAND,
  SERVICES,
  SERVICES_CLOSING,
  SERVICES_CTA,
  SERVICES_INDEX,
} from './ServicesPage.content.js';
import styles from './ServicesPage.module.css';

/**
 * Services index — Phase 4 Step 4 (Evolve), on the Phase 3 gate-passed
 * prototype (phase3-pages/services.html).
 *
 * De-duplicated against Home (Phase 1 §3.3): Home's services band is
 * the featured-rows summary; this page is the full index — the same
 * canonical heading and introduction (one statement of the offer, in
 * one wording, wherever it appears), the hero document per §1.3 of
 * the Phase 4 plan (the composed standard, at most once on the page),
 * and the seven areas as §7.5 service cards so a buyer can self-select
 * in under a minute (Phase 1 §5): one plain-English sentence per
 * service — the canonical lead — before any depth. The S-3 full-width
 * closing row is the seventh card's anatomy at the multi-column
 * breakpoints. The closing band (§7.9) carries the compressed
 * M-Expect line with the decided D1 facts, as the detail pages do.
 *
 * A-17: the hero document's title is an <h2> and its clauses <h3>s
 * (the StandardDocument component's own anatomy), so the outline
 * descends h1 → h2 → h3 through the document with no skipped level.
 *
 * Claim control is documented in the content module: no client,
 * metric, certification or outcome is stated or implied.
 */
export default function ServicesPage() {
  return (
    <>
      <PageMeta {...SERVICES_HEAD} />

      {/* 1 — STATEMENT (T-Hero-Split + the composed standard) */}
      <section className={styles.hero} aria-label="Introduction">
        <Container width="standard">
          <HeroSplit
            eyebrow={SERVICES_INDEX.eyebrow}
            title={SERVICES_INDEX.heading}
            lead={SERVICES_INDEX.intro}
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
              {SERVICES_INDEX.heroPrimaryCta}
            </Button>
            <Button as={Link} href={ROUTES.HOW_WE_BUILD} variant="ghost" size="large" className={styles.heroSecondary}>
              {SERVICES_INDEX.heroSecondaryCta} <span aria-hidden="true">→</span>
            </Button>
          </HeroSplit>
        </Container>
      </section>

      {/* 2 — THE SEVEN AREAS (§7.5 service cards) */}
      <Section spacing="md" aria-labelledby="services-areas-heading">
        <Container width="standard">
          <Reveal>
            <p className={`t-label ${styles.bandLabel}`}>{SERVICES_INDEX.bandLabel}</p>
            <h2 id="services-areas-heading" className={`t-title2 ${styles.bandHeading}`}>
              {SERVICES_INDEX.bandHeading}
            </h2>
            <ul className={styles.cards}>
              {SERVICES.map((service) => (
                <li key={service.slug} className={styles.cardItem}>
                  <article className={styles.card}>
                    <div className={styles.tile}>
                      <Icon name={service.icon} size="lg" />
                    </div>
                    <h3 className={`t-headline ${styles.cardTitle}`}>{service.title}</h3>
                    <p className={`t-body-sm ${styles.cardBody}`}>{service.lead}</p>
                    <Link
                      className={styles.cardLink}
                      to={serviceRoute(service.slug)}
                      data-measure-event="service_cta_click"
                      data-measure-route={serviceRoute(service.slug)}
                    >
                      {SERVICES_INDEX.itemCta} <span aria-hidden="true" className={styles.cardArrow}>→</span>
                    </Link>
                  </article>
                </li>
              ))}
            </ul>
          </Reveal>
        </Container>
      </Section>

      {/* 3 — CLOSING CTA BAND (§7.9, composed headline) */}
      <Section spacing="lg" surface="secondary" aria-labelledby="services-closing-heading">
        <Container width="standard">
          <Reveal>
            <div className={styles.closingInner}>
              <p className={`t-label ${styles.closingLabel}`}>{SERVICES_CLOSING.eyebrow}</p>
              <h2 id="services-closing-heading" className="t-title2">
                {SERVICES_CLOSING.heading}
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

      {/* 4 — INCIDENT BAND (Step 6, GA-1 §6.4 Placement 1): a band at
          the foot of the index, not an eighth service card. Its action
          carries the door's measurement mark (BR-5). */}
      <Section spacing="lg" aria-labelledby="services-incident-heading">
        <Container width="standard">
          <div className={styles.cta}>
            <h2 id="services-incident-heading" className={`t-h2 ${styles.ctaHeading}`}>
              {INCIDENT_BAND.heading}
            </h2>
            <p className={`t-body-lg ${styles.ctaBody}`}>{INCIDENT_BAND.body}</p>
            <p>
              <TextLink
                as={Link}
                to={ROUTES.UNDER_ATTACK}
                className={styles.bandLink}
                data-measure-event="emergency_door_click"
                data-measure-route={ROUTES.SERVICES}
              >
                {INCIDENT_BAND.cta}
              </TextLink>
            </p>
          </div>
        </Container>
      </Section>
    </>
  );
}
