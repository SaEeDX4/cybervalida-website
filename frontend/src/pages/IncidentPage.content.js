/**
 * Incident route ("Under attack?") — Phase 4 Step 6.
 *
 * The copy is gate artefact GA-1 (PHASE4-GA1-INCIDENT-RESPONSE-PACK.md
 * §6.3) as approved at the Phase 4 gate (owner approval 2026-12-14):
 * VERSION A of the response statement, with the OQ-2 FALLBACK clause —
 * OQ-2 is unanswered, so the "we read them first" clause does NOT ship
 * and the statement opens with the fallback sentence. The closing
 * line's final clause ("what it will cost before any work begins") is
 * OQ-10's and does NOT ship; the line ends at "what it depends on", as
 * the pack instructs. No staffed hours, no response-time promise or
 * target, no 24/7 claim, no phone number, no team description, no past
 * incident, client or outcome appears anywhere on this page — the
 * pack's §7 refused-claims list is the pin the page test enforces.
 *
 * The first-hour guidance is the pack's §6.3 text verbatim (adapted
 * there from CISA #StopRansomware and the NCSC small-business response
 * guide); each step's bold lead and its continuation are stored apart
 * only so the lead can be set in bold — the rendered text is the
 * pack's, word for word.
 *
 * Typesetting (WD-COPY RULING-2026-12-14-CR-F-024, register COPY-14):
 * the pack text ships in the site's house typesetting — curly
 * apostrophes and quotation marks for the pack's straight ones. That
 * single glyph class is the only normalisation: wording, punctuation
 * and sentence order are the pack's, as approved (Saeed, 2026-12-14
 * 10:07 MST), and the page test's pins compare against this same
 * normalised deck.
 */

export const INCIDENT_META = {
  title: 'Under attack? | Valida',
  description:
    'If you believe your systems are compromised, the first steps to take now, and the direct route to Valida about an incident.',
};

/** The form section's fragment id — the action block's button target. */
export const INCIDENT_FORM_ID = 'report-incident';

export const HERO = {
  eyebrow: 'Incident response',
  heading: 'Under attack?',
  standfirst:
    'If you believe your systems are compromised — ransomware, a hijacked mailbox, a breach you are still discovering — this page is the route to us about an incident, and the steps below are worth taking now, before anyone replies. They protect you whether or not you contact us.',
};

/**
 * The response statement — GA-1 §6.3 Version A with the OQ-2 fallback
 * opening (see the header comment). This is the page's honesty core:
 * what this route is, and what it does not promise.
 */
export const RESPONSE_STATEMENT =
  'Messages from this page reach the team that handles our security work. This is not a monitored 24/7 line, and we do not promise a reply within a set time. If your incident is unfolding now, take the steps below first; if a crime is in progress, contact the police, and if you have cyber insurance, call your insurer\u2019s incident line early — many policies expect prompt notice.';

export const GUIDANCE = {
  heading: 'First, in the first hour',
  intro: 'You do not need to understand the attack to limit it. Work through these in order.',
  doHeading: 'Do these now',
  steps: [
    {
      lead: 'Disconnect affected machines from the network.',
      rest: 'Unplug the network cable and turn off Wi-Fi. Leave the machines switched on — switching off destroys evidence held in memory. Only if a machine cannot be disconnected at all is switching it off the better choice.',
    },
    {
      lead: 'If many machines are affected, disconnect the network itself',
      rest: '— at the switch or router — rather than chasing machines one by one.',
    },
    {
      lead: 'Stop using the affected systems.',
      rest: 'Do not try to clean, fix or reinstall anything yet. Well-meant repairs destroy the evidence that shows how the attacker got in.',
    },
    {
      lead: 'Write down what you noticed, and when.',
      rest: 'Times, messages, what changed. Photograph any ransom note or error message with your phone instead of clicking on it — and keep a note of everything you do from here on.',
    },
    {
      lead: 'Talk by phone or in person, not on the affected systems.',
      rest: 'Assume email and chat on them may be visible to the attacker.',
    },
    {
      lead: 'Protect your backups.',
      rest: 'Unplug any backup drive that is connected. Do not start a restore yet — restoring the wrong point can bring the attacker back with it.',
    },
    {
      lead: 'From a device you trust, secure your accounts.',
      rest: 'Change the passwords of affected accounts — email first, then administrator and finance accounts. Sign out all other sessions, turn on multi-factor authentication where it is off, and check for mailbox forwarding rules you did not create.',
    },
    {
      lead: 'If money has moved, or been asked for unusually, call your bank now.',
      rest: 'Payment fraud moves faster than any investigation.',
    },
    {
      lead: 'Tell us what happened',
      rest: 'using the action below: what you noticed, when it started, which systems are affected, and a phone number we can reach you on.',
    },
  ],
  doNotHeading: 'Do not',
  doNot: [
    {
      lead: 'Do not pay a ransom, and do not contact the attacker.',
      rest: 'Take advice first — from your insurer, from law enforcement, or from us. Payment is a decision; make it with the facts.',
    },
    {
      lead: 'Do not delete anything',
      rest: '— files, logs, or the ransom note. They are evidence.',
    },
    {
      lead: 'Do not reconnect a machine \u201Cto check\u201D.',
      rest: 'A machine rejoins the network when it is known to be clean, not before.',
    },
    {
      lead: 'Do not keep it quiet inside your organisation.',
      rest: 'The colleagues who can help — and the people whose data may be involved — need to know now, not later.',
    },
  ],
  note: 'If personal data may be involved, you may have a legal duty to notify your data-protection authority within a fixed window — in the European Union, generally 72 hours where the legal test is met. Take legal advice early; the clock may already be running.',
};

/** The contact action block (GA-1 §6.3) at the foot of the guidance. */
export const ACTION = {
  heading: 'Tell us about the incident',
  body: 'One form, marked as an incident from the first field. Tell us what you noticed, when it started, and which systems are affected — and a phone number, because in an incident we work by phone.',
  cta: 'Report an incident',
  emailLead: 'Prefer email? Write to',
  emailSuffix: 'and put \u201CIncident\u201D in the subject line.',
  disclosureLead: 'Found a vulnerability in our systems instead? That is a different route:',
  disclosureSuffix: ', via our',
  disclosureLinkLabel: 'Disclosure page',
};

/** The incident form's own deck — the shared form language (Phase 2 §7.7), in this route's terms. */
export const FORM = {
  heading: 'Report an incident',
  lede: 'Fields marked * are required. Nothing here asks for passwords, keys or access — never send those, in this form or by email.',
  noticed: {
    label: 'What have you noticed?',
    helper: 'The signs that something is wrong — messages, changed files, accounts behaving strangely — in whatever words you have for them.',
  },
  started: { label: 'When did it start?', helper: 'A time, a day, or your best estimate.' },
  systems: { label: 'Which systems are affected?' },
  name: { label: 'Your name' },
  email: { label: 'Work email' },
  phone: { label: 'Phone number', helper: 'A number we can reach you on. In an incident we work by phone.' },
  honeypot: { label: 'Leave this field empty' },
  submit: 'Send report',
  submitting: 'Sending…',
  submittingStatus: 'Sending your report.',
  privacy: {
    body: 'How an enquiry is handled is set out in our',
    linkLabel: 'Privacy Notice',
  },
  validationSummary: {
    heading: 'There is a problem with your report',
    body: 'Check the following fields and try again:',
  },
  failure: {
    heading: 'Your report could not be sent',
    body: 'A server problem — not a problem with what you wrote. Everything you typed is still here. Try again, or write to',
    cta: 'Try Again',
  },
  rateLimited: 'Too many reports were sent in a short period. Please wait a few minutes and try again.',
};

export const SUCCESS = {
  heading: 'Your report has been sent.',
  body: 'Messages from this page reach the team that handles our security work. This is not a monitored 24/7 line, and we do not promise a reply within a set time.',
  followUp: 'Need to add something? Write to',
  followUpSuffix: 'and put \u201CIncident\u201D in the subject line.',
};

/** GA-1 §6.3 closing line, ending where the pack instructs while OQ-10 is open. */
export const CLOSING =
  'However this reached us, the steps above were the right first move. What happens next is a conversation, not a checkout: we will tell you plainly what we can do, what it depends on.';
