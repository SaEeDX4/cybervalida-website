import { Link } from 'react-router';
import Container from '../components/layout/Container/Container.jsx';
import Section from '../components/layout/Section/Section.jsx';
import Button from '../components/ui/Button/Button.jsx';
import TextLink from '../components/ui/TextLink/TextLink.jsx';
import PageMeta from '../components/seo/PageMeta.jsx';
import MFacts from '../components/content/MFacts/MFacts.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import { ABOUT_HEAD } from '../seo/heads/about.js';
import { ROUTES } from '../routes/paths.js';
import {
  ABOUT_HERO,
  ABOUT_SECTIONS,
  ABOUT_PRINCIPLES,
  ABOUT_RND,
  ABOUT_CAREERS,
  ABOUT_RECORD,
  ABOUT_RECORD_NOTE,
} from './AboutPage.content.js';
import styles from './AboutPage.module.css';

/**
 * About — 18_IMPLEMENTATION_ROADMAP.md section 64, Doc 05 sections 60-73.
 * Phase 4 Step 8 rebuild on the v2 foundation, per the gate-passed
 * Phase 3 prototype (Phase 1 §5).
 *
 * Composition: hero → M-Facts strip (the page's spine: entity · code ·
 * registration · founder, the facts Legal publishes, summarised here) →
 * The company (editorial split + the verified fact record + its closing
 * note) → Technology direction → Engineering (with the four operating
 * principles as cards) → R&D direction → Careers band. About's secondary
 * routes are Services and How We Build (Phase 1 §5).
 *
 * Motion: P4 Evidence Rise on the below-fold bands (Reveal). P11 Ledger
 * Count does not run on this page: the only figures are the registered
 * facts, and facts do not count up — the registration year least of all
 * (Phase 2 §7.6.2: the strip's motion is none; P11 applies only where a
 * figure genuinely counts). The facts therefore render at their final
 * values immediately, which is P11's own end-state (§8.4).
 *
 * CLAIM CONTROL (02_BRAND_TRUTH_AND_CLAIMS.md)
 * No founding story, office location, headcount, customer, partner,
 * milestone, award, certification, testimonial, global presence or
 * delivered-project result appears here — none is supported by the
 * canonical deck. The fact record carries Legal section 173's verified
 * facts plus the registered address the site already publishes (footer
 * entity line; Privacy Notice) — nothing is asserted here first.
 *
 * The page carries no photography of people, offices, labs or server
 * rooms, and no decorative graphic is needed to understand any section
 * (Doc 05 section 73).
 */
export default function AboutPage() {
  return (
    <>
      <PageMeta {...ABOUT_HEAD} />

      {/* 1 — PAGE HERO */}
      <section className={styles.hero} aria-labelledby="about-hero-heading">
        <Container width="standard">
          <p className={`t-label ${styles.eyebrow}`}>{ABOUT_HERO.eyebrow}</p>
          <h1 id="about-hero-heading" className={`t-title1 ${styles.heroHeading}`}>
            {ABOUT_HERO.heading}
          </h1>
          <p className={`t-body-lg ${styles.heroBody}`}>{ABOUT_HERO.body}</p>
        </Container>
      </section>

      {/* 2 — M-FACTS STRIP: the page's spine (Phase 1 §5) */}
      <div className={styles.factsWrap}>
        <Container width="standard">
          <MFacts />
        </Container>
      </div>

      {/* 3–5 — COMPANY / TECHNOLOGY DIRECTION / ENGINEERING */}
      <Container width="standard">
        {ABOUT_SECTIONS.map((section) => (
          <section
            key={section.id}
            aria-labelledby={`about-${section.id}-heading`}
            className={styles.editorial}
          >
            <Reveal>
              <div className={styles.editorialGrid}>
                <div className={styles.editorialLead}>
                  <p className={`t-label ${styles.eyebrow}`}>{section.eyebrow}</p>
                  <h2 id={`about-${section.id}-heading`} className={`t-title2 ${styles.editorialHeading}`}>
                    {section.heading}
                  </h2>
                </div>
                <div className={styles.editorialBody}>
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph} className={`t-body-lg ${styles.editorialParagraph}`}>
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>

              {/* The verified fact record rides in the Company band. */}
              {section.id === 'company' ? (
                <>
                  <table className={styles.record}>
                    <tbody>
                      {ABOUT_RECORD.map((row) => (
                        <tr key={row.term}>
                          <th scope="row" className="t-body-sm">{row.term}</th>
                          <td className={row.mono ? `t-mono-v2 ${styles.recordValue}` : styles.recordValue}>
                            {row.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className={`t-body-sm ${styles.recordNote}`}>
                    {ABOUT_RECORD_NOTE.lead}{' '}
                    <TextLink as={Link} to={ROUTES.HOW_WE_BUILD}>
                      {ABOUT_RECORD_NOTE.linkLabel}
                    </TextLink>
                    {ABOUT_RECORD_NOTE.tail}
                  </p>
                </>
              ) : null}

              {/* The operating principles are the Engineering band's cards. */}
              {section.id === 'engineering' ? (
                <ul className={styles.principles}>
                  {ABOUT_PRINCIPLES.map((principle) => (
                    <li key={principle.title} className={styles.principle}>
                      <h3 className={`t-title3 ${styles.principleTitle}`}>{principle.title}</h3>
                      <p className={`t-body-sm ${styles.principleBody}`}>{principle.body}</p>
                    </li>
                  ))}
                </ul>
              ) : null}
            </Reveal>
          </section>
        ))}
      </Container>

      {/* 6 — R&D DIRECTION */}
      <Section spacing="lg" surface="secondary" aria-labelledby="about-rnd-heading">
        <Container width="standard">
          <Reveal>
            <div className={styles.editorialGrid}>
              <div className={styles.editorialLead}>
                <p className={`t-label ${styles.eyebrow}`}>{ABOUT_RND.eyebrow}</p>
                <h2 id="about-rnd-heading" className="t-title2">
                  {ABOUT_RND.heading}
                </h2>
              </div>
              <div className={styles.editorialBody}>
                <p className={`t-body-lg ${styles.editorialParagraph}`}>{ABOUT_RND.body}</p>
                <p>
                  <Button as={Link} href={ROUTES.SERVICES} variant="ghost" className={styles.rndCta}>
                    {ABOUT_RND.cta} →
                  </Button>
                </p>
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* 7 — CAREERS BAND */}
      <Section spacing="lg" aria-labelledby="about-careers-heading">
        <Container width="standard">
          <Reveal>
            <div className={styles.careers}>
              <h2 id="about-careers-heading" className="t-title2">
                {ABOUT_CAREERS.heading}
              </h2>
              <p className={`t-body-lg ${styles.careersBody}`}>{ABOUT_CAREERS.body}</p>
              <div className={styles.careersActions}>
                <Button as={Link} href={ROUTES.CAREERS} variant="secondary" size="large">
                  {ABOUT_CAREERS.cta}
                </Button>
                <Button as={Link} href={ROUTES.HOW_WE_BUILD} variant="ghost" size="large">
                  {ABOUT_CAREERS.howWeBuildCta} →
                </Button>
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
