/**
 * Home copy — canonical Document 06 sections 11-53, held as constants so
 * this file can be diffed directly against the deck during content QA.
 *
 * Phase 4 Step 2 (Direction B) exception, recorded: the HERO block and
 * HERO_DOCUMENT carry the Phase 3 prototype's copy verbatim
 * (phase3-home/direction-B.html) — the decided direction's own words,
 * which supersede the deck's hero lines (s13/s15–s17) on this page.
 * Everything below the hero remains canonical deck copy, unparaphrased
 * (Master Prompt claim control, 02_BRAND_TRUTH_AND_CLAIMS.md).
 */

export const HOME_META = {
  // Doc 06 section 11
  title: 'Valida | Cybersecurity & Secure Technology',
  // Doc 06 section 12 — the search description (<meta name="description">).
  description:
    'Valida is a Lithuanian technology company focused on cybersecurity, secure technology, security engineering, and modern digital systems.',
  // The social-sharing description (og:description only): Doc 06 section 12
  // with "a Lithuanian technology company" -> "a technology company", nothing
  // else changed. OD-2026-11-09-03 limits this copy amendment to social
  // sharing; the search description above and the page copy are unchanged.
  socialDescription:
    'Valida is a technology company focused on cybersecurity, secure technology, security engineering, and modern digital systems.',
};

export const HERO = {
  // Phase 4 Step 2 (Direction B, "The Standard, Composed"): the hero copy
  // is the Phase 3 prototype's, verbatim (phase3-home/direction-B.html) —
  // the decided direction's own words, screened and passed in Phase 3.
  // The v2 sentence-case label replaces the deck's caps eyebrow (§2.3).
  eyebrow: 'Cybersecurity · Secure technology',
  // The canonical H1 (Doc 06 s14), set as two lines.
  headingLines: ['Secure systems.', 'Deliberate engineering.'],
  body: 'Valida is a cybersecurity company — security engineering, secure software and security-first engineering for systems that have to be trusted, built with precision and long-term maintainability in mind.',
  primaryCta: 'Talk to us',
  secondaryCta: 'Explore our services',
  // The hero note (prototype, verbatim): the strong segment renders in
  // silver semibold, per the prototype's treatment.
  noteLead: 'No claims in this hero that the next page cannot prove.',
  noteStrong: 'The proof is a real document',
  noteTail: '— our published engineering standard.',
};

/**
 * The hero's proof object: the standard composed as a document
 * (Direction B; StandardDocument component). Copy is the prototype's,
 * verbatim — the document's clauses describe the standard itself, in
 * its own grammar (Phase 3, direction-B.html).
 */
export const HERO_DOCUMENT = {
  title: 'The standard behind every engagement.',
  clauses: [
    {
      title: 'Published clauses',
      text: 'The standard is public — its clauses, not a summary of them.',
    },
    {
      title: 'Gates, in numbers',
      text: 'Work passes defined gates before it ships; the thresholds are written down.',
    },
    {
      title: 'Evidence over adjectives',
      text: 'Claims point at artefacts you can check, not at language you have to trust.',
    },
    {
      title: 'The Limits clause',
      text: 'What the standard does not cover, stated in the same document.',
    },
  ],
  limitsLine: 'Its limits are part of the document — not fine print.',
  captionLead: 'From',
  captionEmphasis: 'How We Build',
  captionTail: ", Valida's published engineering standard.",
};

export const POSITIONING = {
  eyebrow: 'OUR DIRECTION', // s18
  label: 'Our direction', // v2 sentence-case (§2.3) — the built label
  heading: 'Security belongs in the architecture.', // s19
  body: 'Strong digital systems are not created by adding security at the end. Valida is built around a security-first approach that considers architecture, software, access, infrastructure, and operational resilience as connected parts of the same system.', // s20
};

export const CAPABILITIES = {
  eyebrow: 'FOCUS AREAS', // s21
  heading: 'Engineering with security in the system.', // s22
  intro:
    'Our technology direction spans the disciplines that shape secure and resilient digital products — from application architecture and identity to infrastructure, vulnerability management, and security research.', // s23
  // s24-s30. These describe technical direction, not delivered commercial work.
  items: [
    {
      title: 'Security Engineering',
      body: 'Security-aware architecture, technical controls, and engineering decisions designed to reduce avoidable risk across modern systems.',
    },
    {
      title: 'Secure Software',
      body: 'Software designed with maintainability, clear trust boundaries, defensive development practices, and security built into the development lifecycle.',
    },
    {
      title: 'Application Security',
      body: 'A focus on the risks that emerge where applications, users, data, APIs, and infrastructure meet.',
    },
    {
      title: 'Identity & Access Security',
      body: 'Authentication, authorization, least privilege, and access-control thinking that treats identity as a core security boundary.',
    },
    {
      title: 'Cloud & Infrastructure Security',
      body: 'Security-minded infrastructure decisions with attention to configuration, access, resilience, operational visibility, and system boundaries.',
    },
    {
      title: 'Vulnerability Management',
      body: 'A disciplined approach to identifying, understanding, prioritizing, and reducing technical weaknesses.',
    },
    {
      title: 'Security R&D',
      body: 'Exploring better ways to build, evaluate, and improve security-focused technology as Valida’s technical platform develops.',
    },
  ],
};

export const PHILOSOPHY = {
  eyebrow: 'ENGINEERING PHILOSOPHY', // s31
  label: 'Engineering philosophy', // v2 sentence-case (§2.3)
  heading: 'Build for the system you need to trust.', // s32
  body: 'Security, usability, performance, and maintainability should reinforce one another. Our engineering philosophy favors clear architecture, controlled complexity, meaningful safeguards, and systems that can evolve without losing their integrity.', // s33
  principles: [
    {
      title: 'Security by Design',
      body: 'Security decisions begin with architecture and data flow rather than being treated as a final checklist.',
    }, // s34
    {
      title: 'Controlled Complexity',
      body: 'Add the architecture a real requirement needs — not layers of complexity introduced only to look sophisticated.',
    }, // s35
    {
      title: 'Maintainable Systems',
      body: 'Technology should remain understandable, testable, extensible, and safe to change as the organization grows.',
    }, // s36
  ],
};

export const OPERATING = {
  eyebrow: 'HOW WE THINK', // s37
  heading: 'Precision over noise.', // s38
  // s39-s42
  principles: [
    { title: 'Intentional', body: 'Every meaningful technical decision should have a reason.' },
    {
      title: 'Evidence-Oriented',
      body: 'Systems should be tested and verified rather than assumed to work.',
    },
    { title: 'Security-Minded', body: 'Security is part of normal engineering responsibility.' },
    {
      title: 'Built to Evolve',
      body: 'Start with what is needed now while preserving a coherent path forward.',
    },
  ],
};

export const CAREERS_FEATURE = {
  eyebrow: 'CAREERS', // s43
  label: 'Careers', // v2 sentence-case (§2.3)
  heading: 'Build secure technology with intention.', // s44
  body: 'Valida is building its technology and security capabilities step by step. Explore current opportunities to contribute to the systems, engineering, and security work behind that growth.', // s45
  /*
   * TRUTH CONTROL — A4/A5 BOUNDARY
   *
   * Doc 06 section 46 gives "View Open Roles" as the Careers CTA. That wording
   * asserts that open roles exist. No Job record exists until Milestone B3, and
   * A4 is explicitly forbidden from displaying, fetching or implying one.
   *
   * "Explore Careers" is also canonical (Doc 06 section 47 and Doc 05 section
   * 55, the no-open-roles CTA) and is truthful in the current state. It is
   * navigation to /careers, not a claim that a role is published.
   *
   * A5 restores "View Open Roles" once the Careers page can actually report
   * whether roles exist.
   */
  cta: 'Explore Careers',
};

/**
 * The services band (Phase 4 Step 2): four of the seven canonical
 * capabilities, featured as whole-row links in the prototype's order —
 * the full seven live on the Services index (Phase 1 §5). Bodies are
 * CAPABILITIES' own, verbatim; only the selection lives here.
 */
export const SERVICES_BAND = {
  label: 'Services',
  featuredTitles: [
    'Security Engineering',
    'Application Security',
    'Cloud & Infrastructure Security',
    'Vulnerability Management',
  ],
  viewAllLabel: 'View all seven services',
};

/**
 * The DMARC worked example (Phase 4 Step 2; M-Worked-example, §7.6.3) —
 * the company's own staged rollout. Every statement is a checkable
 * fact: the stage-1 record was read from live DNS (dig @8.8.8.8,
 * 2026-12-14) and is quoted verbatim as the stage's artefact; stages 2
 * and 3 are labelled with their status so no future state is presented
 * as live. The gates are the rollout's own published criteria
 * (programme roadmap A3/E5/E6).
 */
export const WORKED_EXAMPLE = {
  label: 'Worked example',
  heading: 'The DMARC rollout, stage by stage.',
  intro:
    "Valida's own domain is a system the standard applies to. The rollout is staged, and every stage is published in DNS, where anyone can check it.",
  stages: [
    {
      label: 'Stage 1 — Monitoring · Live',
      text: 'DMARC has been published in monitoring mode since 7 December 2026. The sender inventory is all-Titan and aligned on SPF and DKIM (selector titan1); aggregate reports go to the reporting address in the record itself.',
      artefact:
        'v=DMARC1; p=none; sp=none; adkim=r; aspf=r; pct=100; rua=mailto:dmarc@cybervalida.com',
    },
    {
      label: 'Stage 2 — Quarantine · Gated',
      text: 'Quarantine begins only when four weeks of aggregate reports show every legitimate source aligned and no unexplained sender. On the current timeline that gate can first be met in early January 2027.',
      artefact: 'Gate: 4 weeks of reports · every legitimate source aligned',
    },
    {
      label: 'Stage 3 — Reject · The destination',
      text: 'The end state: DMARC at reject, with SPF hardened, so mail that fails authentication is refused rather than delivered. It follows the quarantine window, in that order, at the pace the reports justify.',
      artefact: 'p=reject · SPF -all — the destination, not yet published',
    },
  ],
};

/**
 * The closing CTA band (§7.9): centred title-2 + one line + the primary
 * CTA. The heading is canonical (FINAL_CTA.heading, s50); the line
 * states the decided D1 facts — who reads the message (the Valida
 * security team) and the published reply promise (two business days) —
 * and points at the contact page for what happens next.
 */
export const CLOSING_BAND = {
  line: 'Your message is read by the Valida security team, and we reply within two business days. What happens next is set out on the contact page.',
  cta: 'Talk to us',
};

/**
 * The emergency band at the foot of Home (Phase 4 Step 6, GA-1 §6.2):
 * the door lockup (EmergencyCta — "Under attack?" / "Get help now",
 * Phase 2 §7.3) beside this sentence. The sentence is the pack's §6.2
 * text verbatim; its "direct route … about an incident" is the
 * dedicated incident route this step builds (§4 of the pack), which is
 * what makes the sentence true. Typesetting per WD-COPY
 * RULING-2026-12-14-CR-F-024 (COPY-14): house curly glyphs for the
 * pack's straight ones — the single normalisation, disclosed in full
 * in IncidentPage.content.js.
 */
export const EMERGENCY_BAND = {
  body: 'If you think your systems are compromised, start here: the first steps to take now, and the direct route to our security team about an incident.',
};

export const FINAL_CTA = {
  // Kept as the canonical record (s49–s53). Its Home rendering is
  // superseded by the §7.9 closing CTA band (Phase 4 Step 2): the
  // heading still closes the page, but the About/Careers CTA pair is
  // gone (Phase 1 §5) — the band is CLOSING_BAND above.
  eyebrow: 'VALIDA', // s49
  heading: 'Technology built with security in mind.', // s50
  /*
   * TRUTH-CONTROLLED OMISSION.
   *
   * Doc 06 section 51 reads in full:
   *   "Learn more about Valida, explore current opportunities, or use our
   *    published company contact channel when you need to reach us."
   *
   * Valida has no published contact channel in the approved repository state —
   * it is a Phase 2 dependency (Document 14, AWAITING INPUT). Displaying that
   * clause would direct visitors to a channel that does not exist.
   *
   * The trailing clause is therefore removed and the remaining sentence is
   * reproduced verbatim. No replacement wording has been invented, and the
   * clause returns unchanged once the contact mechanism is verified.
   */
  body: 'Learn more about Valida, explore current opportunities.',
  primaryCta: 'About Valida', // s52
  secondaryCta: 'Careers', // s53
};
