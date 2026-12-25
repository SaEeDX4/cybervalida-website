import { Link } from 'react-router';
import Container from '../components/layout/Container/Container.jsx';
import Section from '../components/layout/Section/Section.jsx';
import Button from '../components/ui/Button/Button.jsx';
import TextLink from '../components/ui/TextLink/TextLink.jsx';
import Surface from '../components/ui/Surface/Surface.jsx';
import ScrollWitness from '../components/motion/ScrollWitness.jsx';
import PageMeta from '../components/seo/PageMeta.jsx';
import { UNDER_ATTACK_HEAD } from '../seo/heads/incident.js';
import { ROUTES } from '../routes/paths.js';
import { ENQUIRIES_EMAIL } from './ContactPage.content.js';
import { DISCLOSURE_EMAIL } from './DisclosurePage.content.js';
import IncidentEnquiryForm from './IncidentEnquiryForm.jsx';
import {
  ACTION,
  CLOSING,
  GUIDANCE,
  HERO,
  INCIDENT_FORM_ID,
  RESPONSE_STATEMENT,
} from './IncidentPage.content.js';
import styles from './IncidentPage.module.css';
import eyebrowStyles from '../components/ui/Eyebrow/eyebrow.module.css';

/**
 * The incident route — "Under attack?" (Phase 4 Step 6).
 *
 * Gate artefact GA-1 §6.3 as approved at the Phase 4 gate (owner
 * approval 2026-12-14): Version A of the response statement WITH the
 * OQ-2 fallback clause, the published first-hour guidance, the contact
 * action block, the incident form, and the closing line cut where the
 * pack instructs while OQ-10 is open. Claim discipline is absolute
 * (pack §7): no staffed hours, no response-time promise, no 24/7, no
 * phone number, no team description, no past incident or outcome is
 * stated anywhere on this page — the page test pins the absences as
 * well as the text.
 *
 * The page is the destination of the emergency door (header, Home
 * foot, Services index): the door and its route ship in the same
 * landing item, never separately.
 */

/* The disclosure address renders with the D-5 sanctioned break after
   the "@" — the parts derive from the pinned constant. */
const [DISCLOSURE_LOCAL, DISCLOSURE_DOMAIN] = DISCLOSURE_EMAIL.split('@');

/** The mailto fallback: the published address with the incident subject the page asks for, set by construction. */
const INCIDENT_MAILTO = `mailto:${ENQUIRIES_EMAIL}?subject=Incident`;

function GuidanceSteps({ items, numbered = true }) {
  return (
    <ol className={`${styles.steps} ${numbered ? '' : styles.stepsPlain}`.trim()}>
      {items.map((step) => (
        <li key={step.lead} className={`t-body ${styles.step}`}>
          <strong className={styles.stepLead}>{step.lead}</strong> {step.rest}
        </li>
      ))}
    </ol>
  );
}

export default function IncidentPage() {
  return (
    <>
      <PageMeta {...UNDER_ATTACK_HEAD} />

      {/* P3 Scroll Witness (§8.3): the guidance runs long, so the
          reading-progress line is wired here as on Disclosure. */}
      <ScrollWitness />

      {/* PAGE HEAD: the question, the route, and what it does not promise */}
      <section className={styles.hero} aria-labelledby="incident-heading">
        <Container width="standard">
          <div className={styles.heroInner}>
            <p className={`t-label ${eyebrowStyles.eyebrow}`}>{HERO.eyebrow}</p>
            <h1 id="incident-heading" className={`t-h1 ${styles.heroHeading}`}>
              {HERO.heading}
            </h1>
            <span className={styles.heroRule} aria-hidden="true" />
            <p className={`t-body-lg ${styles.heroBody}`}>{HERO.standfirst}</p>
            <div className={styles.statementPanel}>
              <p className={`t-body-lg ${styles.statement}`}>{RESPONSE_STATEMENT}</p>
            </div>
          </div>
        </Container>
      </section>

      {/* FIRST-HOUR GUIDANCE — published whether or not the reader contacts us */}
      <Section spacing="lg" surface="secondary" aria-labelledby="incident-guidance-heading">
        <Container width="standard">
          <div className={styles.sectionHead}>
            <p className={`t-label ${eyebrowStyles.eyebrow}`}>First hour</p>
            <h2 id="incident-guidance-heading" className={`t-h2 ${styles.sectionHeading}`}>
              {GUIDANCE.heading}
            </h2>
          </div>
          <p className={`t-body-lg ${styles.summary}`}>{GUIDANCE.intro}</p>

          <h3 className={`t-h3 ${styles.listHeading}`}>{GUIDANCE.doHeading}</h3>
          <GuidanceSteps items={GUIDANCE.steps} />

          <h3 className={`t-h3 ${styles.listHeading}`}>{GUIDANCE.doNotHeading}</h3>
          {/* The do-nots are a set of prohibitions, not a sequence:
              the pack numbers only the do steps ("work through these
              in order"), so this list renders unnumbered. */}
          <GuidanceSteps items={GUIDANCE.doNot} numbered={false} />

          <p className={`t-body ${styles.note}`}>{GUIDANCE.note}</p>
        </Container>
      </Section>

      {/* CONTACT ACTION — one form, marked as an incident from the first field */}
      <Section spacing="lg" aria-labelledby="incident-action-heading">
        <Container width="standard">
          <div className={styles.sectionHead}>
            <p className={`t-label ${eyebrowStyles.eyebrow}`}>Contact</p>
            <h2 id="incident-action-heading" className={`t-h2 ${styles.sectionHeading}`}>
              {ACTION.heading}
            </h2>
          </div>
          <p className={`t-body-lg ${styles.summary}`}>{ACTION.body}</p>
          <p className={styles.actionCta}>
            <Button href={`#${INCIDENT_FORM_ID}`} size="large">
              {ACTION.cta}
            </Button>
          </p>
          <p className={`t-body ${styles.paragraph}`}>
            {ACTION.emailLead}{' '}
            <TextLink href={INCIDENT_MAILTO}>{ENQUIRIES_EMAIL}</TextLink>{' '}
            {ACTION.emailSuffix}
          </p>
          <p className={`t-body ${styles.paragraph}`}>
            {ACTION.disclosureLead}{' '}
            <TextLink href={`mailto:${DISCLOSURE_EMAIL}`}>
              {DISCLOSURE_LOCAL}@<wbr />
              {DISCLOSURE_DOMAIN}
            </TextLink>
            {ACTION.disclosureSuffix}{' '}
            <TextLink as={Link} to={ROUTES.DISCLOSURE}>
              {ACTION.disclosureLinkLabel}
            </TextLink>
            .
          </p>
        </Container>
      </Section>

      {/* THE FORM */}
      <Section spacing="lg" surface="secondary" aria-label={ACTION.cta}>
        <Container width="standard">
          <Surface className={styles.formCard}>
            <section id={INCIDENT_FORM_ID} className={styles.formSection}>
              <IncidentEnquiryForm />
            </section>
          </Surface>
        </Container>
      </Section>

      {/* CLOSING */}
      <Section spacing="lg" aria-labelledby="incident-closing-heading">
        <Container width="standard">
          <h2 id="incident-closing-heading" className="visually-hidden">
            What happens next
          </h2>
          <p className={`t-body-lg ${styles.closing}`}>{CLOSING}</p>
        </Container>
      </Section>
    </>
  );
}
