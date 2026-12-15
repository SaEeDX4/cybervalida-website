import { CAPABILITIES } from './HomePage.content.js';

/**
 * Services copy — Proposal 1 of the UI/UX review (P-01), approved by the
 * owner 2026-12-02. This is the client path the Home capability list always
 * pointed at: /services and one page per canonical capability area.
 *
 * CLAIM CONTROL (02_BRAND_TRUTH_AND_CLAIMS.md) applies to this new copy
 * exactly as it does to the canonical decks:
 *
 *   - The seven areas, their titles and their lead descriptions are the
 *     canonical CAPABILITIES of HomePage.content.js (Doc 06 sections 24-30),
 *     imported — never retyped — so the two can never drift apart. Those
 *     entries describe technical direction, and the service pages keep that
 *     framing: they state what an area covers and what an engagement in it
 *     is structured to produce.
 *   - The scope, deliverables and engagement text below is written only
 *     from concepts the canonical decks already state (Home Doc 06
 *     sections 18-42; About sections 61-74): architecture, data flow, trust
 *     boundaries, least privilege, configuration, resilience, operational
 *     visibility, prioritisation by risk, evidence over assumption.
 *   - No client, customer, case study, metric, certification, award,
 *     testimonial, team size, timeline, price or outcome is stated or
 *     implied anywhere in this module. Nothing is phrased as delivered
 *     work or as a result anyone can expect.
 *
 * Phase 4 Step 4 (2026-12-14): each area's `buyer` layer — who this is
 * for, the typical starting point, the first deliverable — is the D6
 * pack (PHASE4-GA2-SERVICE-PACK.md §3) transcribed verbatim as approved
 * at the Phase 4 gate (Saeed, 2026-12-14 10:07 MST), under the pack's
 * own claim discipline and its flagged dependencies DEP-1…DEP-4, which
 * stand as recorded there. The only normalisation is typographic: the
 * site's curly apostrophe for the pack's straight one — wording,
 * punctuation and sentence order are the pack's, verified by a
 * normalising diff at the step's acceptance.
 */

export const SERVICES_META = {
  title: 'Services | Valida',
  description:
    'Valida’s services across its seven focus areas: security engineering, secure software, application security, identity and access security, cloud and infrastructure security, vulnerability management, and security R&D.',
};

export const SERVICES_INDEX = {
  eyebrow: 'Services',
  // The index states the same canonical heading and introduction as the
  // Home capability section (Doc 06 sections 22-23): one statement of the
  // offer, in one wording, wherever it appears.
  heading: CAPABILITIES.heading,
  intro: CAPABILITIES.intro,
  itemCta: 'View service',
  // Phase 4 Step 4 (Phase 3 gate-passed prototype, phase3-pages/
  // services.html): the hero carries the primary action and the route
  // into the standard; the areas band is labelled for self-selection
  // (Phase 1 §5 — a buyer picks the right area in under a minute).
  heroPrimaryCta: 'Talk to us',
  heroSecondaryCta: 'Read the standard',
  bandLabel: 'The seven areas',
  bandHeading: 'Choose the area your system needs.',
};

export const SERVICES_CTA = {
  eyebrow: 'GENERAL ENQUIRIES',
  heading: 'Tell us about your system.',
  body: 'General enquiries are handled through the Contact page, which sets out what to write and where it goes.',
  cta: 'Talk to us',
};

/**
 * Phase 4 Step 4 closing bands (§7.9). The eyebrow is the v2 sentence-
 * case label; the line is SERVICES_CTA's canonical body above; the
 * headings are the Phase 3 prototypes' composed headlines, carried as
 * composed copy (they are the programme's own composition, marked as
 * such in the copy register — not canonical deck copy, and "Tell us
 * about your system." headlines Contact only, per the Phase 4 plan).
 */
export const SERVICES_CLOSING = {
  eyebrow: 'General enquiries',
  heading: 'Every engagement starts with a system.',
};

export const SERVICE_DETAIL_CLOSING = {
  eyebrow: 'General enquiries',
  heading: 'It starts with your architecture.',
};

/** Service detail hero + engagement copy (Phase 3 prototype anatomy). */
export const SERVICE_DETAIL = {
  eyebrow: 'Services',
  allServicesCta: 'All services',
  // The clause-level link from the Engagement section into the standard
  // (Phase 1 §3.4.3) — the detail template's link of record into
  // How We Build, counted as a `how_we_build_referral` from
  // 'service-link' (Step 0 allowlist).
  standardLinkLabel: 'Read How We Build, the standard behind this work',
};

/**
 * The buyer layer's three labels (GA-2's own, PHASE4-GA2-SERVICE-PACK
 * §3): who this is for / the typical starting point / the first
 * deliverable. The per-service text lives on each service's `buyer`
 * field below, transcribed verbatim from the approved pack.
 */
export const BUYER_LABELS = {
  who: 'Who this is for',
  startingPoint: 'The typical starting point',
  firstDeliverable: 'The first deliverable',
};

/**
 * The incident band at the foot of the index (Phase 4 Step 6, GA-1
 * §6.4 Placement 1 — the pack's recommendation, approved at the gate):
 * a band, not an eighth service card, so the seven-service taxonomy
 * stays intact and incident response reads as the urgent entry point
 * into the same disciplines. Heading, body and action text are the
 * pack's §6.4 text verbatim. The action link carries the door's
 * measurement mark (BR-5): it is a door mounting, counted as
 * emergency_door_click from this page. Typesetting per WD-COPY
 * RULING-2026-12-14-CR-F-024 (COPY-14): house curly glyphs for the
 * pack's straight ones — the single normalisation, disclosed in full
 * in IncidentPage.content.js.
 */
export const INCIDENT_BAND = {
  heading: 'Incident response',
  body: 'For the day something is already wrong: a suspected breach, ransomware, a compromised mailbox. Containment first, then recovery, then the changes that stop it happening again.',
  cta: 'Under attack? Start here',
};

/**
 * Per-area service content, keyed by the canonical capability title.
 *
 * `scope` — what the area covers. `deliverables` — the work products an
 * engagement in the area is structured to produce, introduced on the page
 * by DELIVERABLES_INTRO so the framing is explicit. `engagement` — the
 * shape of the work: how it is scoped and how it proceeds.
 */
const SERVICE_DETAILS = {
  'Security Engineering': {
    slug: 'security-engineering',
    icon: 'shieldCheck',
    buyer: {
      who: 'Teams designing a system, or changing one, while the decisions that will determine its risk are still open.',
      startingPoint:
        'A system is being designed, built or significantly changed, and the decisions that determine the risk it carries — how its components trust one another, where its boundaries sit, which controls it needs — have not yet been examined as a whole. The engagement begins with the architecture and data flow of the system in scope, not with a checklist applied at the end. It is scoped to a defined system, or to a defined question about one.',
      firstDeliverable:
        'The threat model: a documented model of the system — its data flows, its trust boundaries, and what each boundary has to withstand. It is the artefact the rest of the engagement is checked against. The security architecture decisions are documented with the reasoning behind each one; the technical control recommendations are prioritised by the risk they reduce; and review findings are stated against defined expectations, so each one can be checked rather than taken on trust.',
    },
    scope: [
      'Security Engineering covers the architecture of a system and the technical controls within it: how its components trust one another, where its boundaries sit, and which engineering decisions determine the risk the system carries.',
      'The work considers architecture, data flow and controls together, because strong digital systems are not created by adding security at the end.',
    ],
    deliverables: [
      'A threat model of the system, its data flows and its trust boundaries',
      'Security architecture decisions, documented with the reasoning behind each one',
      'Technical control recommendations, prioritised by the risk they reduce',
      'Review findings stated against defined expectations, so each one can be checked',
    ],
    engagement:
      'An engagement begins with the architecture and data flow of the system in scope, not with a checklist applied at the end. It is scoped to a defined system or a defined question, and it adds the architecture a real requirement needs — not layers of complexity introduced only to look sophisticated.',
  },
  'Secure Software': {
    slug: 'secure-software',
    icon: 'lock',
    buyer: {
      who: 'Teams building software that handles data they are responsible for, where security has been inspected in afterwards — or not at all.',
      startingPoint:
        'Software exists, or is being built, and the open question is whether it holds the rules the system depends on: how it handles data, where it enforces those rules, and how it behaves when something fails. The engagement is scoped to a defined codebase or system and proceeds from its architecture and data flow — from the software as it stands, not as it was assumed to be.',
      firstDeliverable:
        'The review findings: design and code review findings, each tied to the expectation it does not meet and shown against the code as it stands, rather than assumed. A finding stated that precisely can be fixed, and the fix can be checked. The software’s trust boundaries are documented for the data it handles, the development practices are documented so they can be repeated rather than applied once, and a decision record gives the reason for each meaningful security decision.',
    },
    scope: [
      'Secure Software covers how software is designed and built: maintainable code, clear trust boundaries and defensive development practices, with security built into the development lifecycle rather than inspected in afterwards.',
      'The focus is the software itself — how it handles data, enforces rules in the right place and handles failure clearly — so that it remains understandable, testable and safe to change as it grows.',
    ],
    deliverables: [
      'Design and code review findings, each tied to the expectation it does not meet',
      'The software’s trust boundaries, documented for the data it handles',
      'Development practices documented so they can be repeated, not only applied once',
      'A decision record giving the reason for each meaningful security decision',
    ],
    engagement:
      'The work is scoped to a defined codebase or system and proceeds from its architecture and data flow. Findings are evidence-oriented: each one is shown against the code as it stands, rather than assumed.',
  },
  'Application Security': {
    slug: 'application-security',
    icon: 'scanLine',
    buyer: {
      who: 'Teams responsible for an application — in production, or approaching release — whose behaviour at its boundaries decides what users and other systems can actually do.',
      startingPoint:
        'An application is live, or about to be, and its assumptions have never been tested where they are actually exposed: who is asking, what they may do, and what happens to the data they send. The engagement is scoped to a defined application and its interfaces. It follows the data: how requests arrive, how they are authorised, and where the answers go.',
      firstDeliverable:
        'The assessment: the application examined at its user, data and API boundaries — what it actually does at the points where it meets users, data and other systems. From it come the findings for each identified weakness, prioritised by risk, and remediation guidance stated so that each fix can be verified once made. The corrected areas are then re-assessed against the original findings, so a fix is a checked fact, not an expectation.',
    },
    scope: [
      'Application Security covers the risks that emerge where applications, users, data, APIs and infrastructure meet — the points where a system’s assumptions about who is asking, and what they may do, are tested.',
      'It examines how an application authenticates and authorises requests, how it treats the data it is given, and how it behaves at its boundaries with other systems.',
    ],
    deliverables: [
      'An assessment of the application at its user, data and API boundaries',
      'Findings for each identified weakness, prioritised by risk',
      'Remediation guidance stated so that each fix can be verified once made',
      'A re-assessment of the corrected areas against the original findings',
    ],
    engagement:
      'An engagement is scoped to a defined application and its interfaces. The work follows the data: how requests arrive, how they are authorised, and where the answers go.',
  },
  'Identity & Access Security': {
    slug: 'identity-access-security',
    icon: 'key',
    buyer: {
      who: 'Organisations whose access has been granted account by account and role by role, and no longer matches what anyone intended.',
      startingPoint:
        'Access exists wherever it was ever granted: accounts, roles, services and the connections between them, each added for a reason nobody has since reviewed as a whole. The engagement begins from those real access paths and tests each one against the principle of least privilege — because access that is not needed is access that should not exist.',
      firstDeliverable:
        'The review of authentication and authorization as implemented — not as intended. It establishes how access actually works today: who or what is asking, how that is established, and what the answer allows. On that evidence the engagement builds the access model, stating who can reach what and why; the findings where privilege exceeds need, prioritised by risk; and access-control recommendations stated against the system’s actual use.',
    },
    scope: [
      'Identity & Access Security covers authentication, authorization and access control: who or what is asking, how that is established, and what the answer allows.',
      'It treats identity as a core security boundary and least privilege as the default position: access that is not needed is access that should not exist.',
    ],
    deliverables: [
      'A review of authentication and authorization as implemented, not as intended',
      'An access model stating who can reach what, and why',
      'Findings where privilege exceeds need, prioritised by risk',
      'Access-control recommendations stated against the system’s actual use',
    ],
    engagement:
      'The work begins from the system’s real access paths — accounts, roles, services and the connections between them — and tests each one against the principle of least privilege.',
  },
  'Cloud & Infrastructure Security': {
    slug: 'cloud-infrastructure-security',
    icon: 'cloud',
    buyer: {
      who: 'Teams running systems on infrastructure — cloud or their own — whose configuration was decided as the system was built and has not been examined since.',
      startingPoint:
        'An environment is in production, and the decisions that determine whether the platform underneath an application narrows its risk or widens it — how it is configured, who can reach it, what can be seen when something goes wrong — were made along the way and never checked as a whole. The engagement is scoped to a defined environment or platform, and proceeds from how the infrastructure is actually configured and reached.',
      firstDeliverable:
        'The configuration review: the environment’s configuration examined against the system’s own requirements — what this system needs its platform to do, not a generic standard applied from outside. Each finding is checked against that evidence. The account of the infrastructure’s access paths and boundaries, the resilience findings — where failure is anticipated, and where it is not — and the recommendations prioritised by risk, with the reasoning recorded, all stand on it.',
    },
    scope: [
      'Cloud & Infrastructure Security covers the infrastructure a system runs on: configuration, access, resilience, operational visibility and system boundaries.',
      'It examines the decisions that determine whether the platform underneath an application narrows its risk or widens it — how it is configured, who can reach it, and what can be seen when something goes wrong.',
    ],
    deliverables: [
      'A configuration review made against the system’s own requirements',
      'An account of the infrastructure’s access paths and boundaries',
      'Resilience findings: where failure is anticipated, and where it is not',
      'Recommendations prioritised by risk, with the reasoning recorded',
    ],
    engagement:
      'An engagement is scoped to a defined environment or platform. It proceeds from how the infrastructure is actually configured and reached, and checks each finding against that evidence.',
  },
  'Vulnerability Management': {
    slug: 'vulnerability-management',
    icon: 'bug',
    buyer: {
      who: 'Teams who know — or suspect — they carry more weaknesses than they can address at once, and who have no defensible order for addressing them.',
      startingPoint:
        'Weaknesses are known in fragments: scan results, advisories, findings left over from other work. They have not been understood in the context of the system they sit in, so everything looks equally urgent and nothing is addressed first. The engagement starts from the systems in scope and the weaknesses that matter most within them. Prioritisation is evidence-oriented: a weakness is ranked by what it exposes in this system, not by its score in isolation.',
      firstDeliverable:
        'The prioritised record: the identified weaknesses, each with its context in the system, and the reasoning behind the order in which they should be addressed. It turns a list into a sequence — the remediation sequence ordered by risk — and it stays the reference the work is done against: each corrected weakness is re-assessed against the original findings.',
    },
    scope: [
      'Vulnerability Management covers the disciplined identification, understanding, prioritisation and reduction of technical weaknesses across a system.',
      'It is a continuing discipline rather than a single pass: weaknesses are understood in the context of the system they sit in, so the order in which they are addressed follows risk rather than noise.',
    ],
    deliverables: [
      'A prioritised record of identified weaknesses, each with its context in the system',
      'The reasoning behind the order in which weaknesses should be addressed',
      'A remediation sequence ordered by risk',
      'A re-assessment of corrected weaknesses against the original findings',
    ],
    engagement:
      'The work starts from the systems in scope and the weaknesses that matter most within them. Prioritisation is evidence-oriented: a weakness is ranked by what it exposes in this system, not by its score in isolation.',
  },
  'Security R&D': {
    slug: 'security-rd',
    icon: 'radar',
    buyer: {
      who: 'Teams facing a security question that received practice does not answer for their system: whether a technique works, whether a tool holds up, whether an approach deserves to be adopted.',
      startingPoint:
        'A defined question. The work begins when something has to be judged on evidence rather than on claims, in the system it will actually serve. Research is framed as that question, with the expectations it will be judged against defined before the work starts — so its outcome can be judged on evidence when it lands.',
      firstDeliverable:
        'The research findings: what was tested, and what it showed, documented with the evidence they rest on. Not every line of enquiry leads somewhere, and the record says so when it does not — the record is the product. Where the work produces prototype tooling that evaluates the question in practice, or evaluations of techniques and tools against the defined expectations, they stand on the findings; the engagement closes with a recommendation on whether an approach should be adopted, and on what evidence.',
    },
    scope: [
      'Security R&D covers research and experimentation directed at better ways to build, evaluate and improve security-focused technology.',
      'As Valida’s technical platform develops, research, experimentation, security tooling and system improvement form part of its continuing engineering work.',
    ],
    deliverables: [
      'Research findings, documented with the evidence they rest on',
      'Prototype tooling that evaluates a security question in practice',
      'Evaluations of techniques and tools against defined expectations',
      'A recommendation on whether an approach should be adopted, and on what evidence',
    ],
    engagement:
      'Research work is framed as a defined question with defined expectations, so its outcome can be judged on evidence. Not every line of enquiry leads somewhere; the record of what was tested, and what it showed, is the product.',
  },
};

export const DELIVERABLES_HEADING = 'What an engagement produces';
export const DELIVERABLES_INTRO =
  'An engagement in this area is scoped before it begins, and is structured to produce:';
export const SCOPE_HEADING = 'What it covers';
export const ENGAGEMENT_HEADING = 'How an engagement is shaped';
export const MORE_SERVICES_HEADING = 'Other services';

/**
 * The seven services, in canonical order. Title and lead are the canonical
 * capability strings themselves; the detail fields are joined by title, so
 * a capability without service content — or service content without a
 * capability — fails loudly here rather than silently on the page.
 */
export const SERVICES = CAPABILITIES.items.map((item) => {
  const detail = SERVICE_DETAILS[item.title];
  if (!detail) throw new Error(`No service content for capability "${item.title}"`);
  return Object.freeze({ title: item.title, lead: item.body, ...detail });
});

export const SERVICE_BY_SLUG = Object.freeze(
  Object.fromEntries(SERVICES.map((service) => [service.slug, service])),
);

/** The service for a canonical capability title (the Home list's join key). */
export const SERVICE_BY_TITLE = Object.freeze(
  Object.fromEntries(SERVICES.map((service) => [service.title, service])),
);

/** Page title for a service detail page, in the site’s title pattern. */
export function serviceTitle(service) {
  return `${service.title} | Valida`;
}

/** Meta description for a service detail page: the canonical lead, attributed. */
export function serviceDescription(service) {
  return `${service.title} at Valida: ${service.lead}`;
}
