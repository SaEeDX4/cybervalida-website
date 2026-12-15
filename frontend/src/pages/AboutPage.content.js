/**
 * Canonical About copy — 06_CONTENT_COPY_DECK.md sections 54-76.
 * Verbatim. No company history, office, headcount, customer, partner,
 * milestone, award, certification or testimonial appears here, because none is
 * supported by Document 02 or the canonical deck.
 */

export const ABOUT_META = {
  title: 'About Valida | Security-First Technology', // s54
  description:
    'Learn about Valida’s technology direction, security-first engineering philosophy, and focus on building precise, maintainable digital systems.', // s55
};

export const ABOUT_HERO = {
  // The v2 sentence-case label replaces the deck's caps eyebrow (§2.3),
  // as on Home (Phase 4 Step 2). The deck's wording is unchanged.
  eyebrow: 'About Valida', // s56
  heading: 'Building technology with security at its foundation.', // s57
  body: 'Valida is a Lithuanian technology company focused on cybersecurity, secure technology, and security engineering. We are building the company around disciplined technical work, thoughtful architecture, and a long-term approach to secure digital systems.', // s58
};

export const ABOUT_SECTIONS = [
  {
    id: 'company',
    eyebrow: 'The company', // s59 (v2 sentence-case label, §2.3)
    heading: 'A focused technology company with a security-first direction.', // s60
    // s61 — two canonical paragraphs, kept as separate paragraphs.
    paragraphs: [
      'Valida MB is a Lithuanian technology company whose registered activity context includes computer programming, computer consultancy, and other IT services.',
      'Our direction places cybersecurity and security engineering at the center of how we think about software, infrastructure, and digital systems.',
    ],
  },
  {
    id: 'direction',
    eyebrow: 'Technology direction', // s62 (v2 sentence-case label, §2.3)
    heading: 'Security is a system property.', // s63
    paragraphs: [
      'Modern security is shaped by architecture, implementation, identity, data, infrastructure, operational processes, and the way those elements interact.',
      'Valida’s technology direction is built around understanding those connections and developing systems in which security is part of the engineering process from the beginning.',
    ], // s64
  },
  {
    id: 'engineering',
    eyebrow: 'Engineering', // s65 (v2 sentence-case label, §2.3)
    heading: 'Clear architecture. Real functionality. Verifiable results.', // s66
    paragraphs: [
      'We favor systems that perform real work, store real data when required, enforce rules in the right place, handle failure clearly, and can be tested against defined expectations.',
      'Complexity should be justified by a real need. Quality should not depend on unnecessary complexity.',
    ], // s67
  },
];

/** s68-s71 */
export const ABOUT_PRINCIPLES = [
  {
    title: 'Precision',
    body: 'Clear decisions, consistent systems, and careful implementation matter more than technical theatre.',
  },
  {
    title: 'Resilience',
    body: 'Systems should anticipate failure, protect important data, and remain understandable when something goes wrong.',
  },
  {
    title: 'Continuity',
    body: 'Good foundations should support future development without forcing the product to be rebuilt every time its scope grows.',
  },
  {
    title: 'Verification',
    body: 'Implementation is not the same as proof. Important functionality should be tested before it is treated as complete.',
  },
];

export const ABOUT_RND = {
  eyebrow: 'R&D direction', // s72 (v2 sentence-case label, §2.3)
  heading: 'Keep learning. Keep improving the system.', // s73
  body: 'Security R&D forms part of Valida’s long-term technical direction. As the company grows, research, experimentation, security tooling, and system improvement can become part of its continuing engineering work.', // s74
  // Phase 4 Step 8 route (Phase 1 §5: About's secondary routes are
  // Services / How We Build). A link label, not a claim.
  cta: 'See the services this direction produces',
};

export const ABOUT_CAREERS = {
  heading: 'Interested in the work behind Valida?', // s75
  body: 'Explore current opportunities and see where your experience could contribute to our technology and security direction.', // s76
  cta: 'Explore Careers', // s76
  // Phase 4 Step 8 route (Phase 1 §5), the band's second, quieter action.
  howWeBuildCta: 'Read How We Build',
};

/**
 * The verified fact record (Phase 4 Step 8) — Legal section 173's facts,
 * summarised on About per Phase 1 §5 (P5 originates on Legal), plus the
 * registered address the site already publishes (footer entity line;
 * Privacy Notice). Nothing here is asserted anywhere else first.
 */
export const ABOUT_RECORD = [
  { term: 'Public brand', value: 'Valida' },
  { term: 'Legal entity', value: 'Valida MB' },
  { term: 'Company type', value: 'Lithuanian Mažoji bendrija (MB)' },
  { term: 'Company code', value: '308123132', mono: true },
  { term: 'Registration date', value: '7 September 2026' },
  { term: 'Founder / registered manager', value: 'Shervin Fallahdoust' },
  {
    term: 'Registered address',
    value: 'Arkos g. 1, Avižienių sen., LT-14180 Klevinės k., Lithuania',
  },
];

/**
 * The record's closing note (Phase 3 About prototype, gate-passed;
 * Phase 1 §5). It states the company's publishing discipline — the same
 * discipline Doc 02 imposes — and routes to the published standard.
 */
export const ABOUT_RECORD_NOTE = {
  lead: 'These are the company’s verified facts, stated once and kept current. Valida publishes no history, headcount, client list or certification it cannot point to — what the company claims is what it can show, and the standard its products are held to is published in full in',
  linkLabel: 'How We Build',
  tail: '.',
};
