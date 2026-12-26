/**
 * Contact — Phase 4 Step 3 (the enquiry form's page).
 *
 * The page's routes, in the order a visitor can have them:
 *   General Enquiries — the client route: the enquiry form (primary),
 *     with the published enquiries mailbox beside it permanently as
 *     the alternative for anyone who would rather write their own
 *     message (Phase 1 §4.1: neither alone is defensible).
 *   Recruitment — the careers mailbox, kept visibly separate so public
 *     mail no longer arrives addressed as if it were an application.
 *   Company Address — the registered address, exactly as approved (A-4).
 *
 * ADDRESS (COPY-10): the published enquiries address is
 * enquiries@cybervalida.com. It supersedes the F1-era info@ publication:
 * form submissions and this page's mailto both name the one address
 * the D7 route delivers (hr@ + shervin@ behind the alias / fallback).
 *
 * M-EXPECT FACTS (owner decision D1, copy register COPY-05/06/07):
 *   Who  — the Valida security team, and nothing more specific.
 *   When — "we reply within two business days", string-exact; the
 *          internal one-business-day target appears nowhere.
 *   Next — the first step of an engagement, as process fact. No
 *          reference numbers, no SLAs, nothing invented.
 */

export const CONTACT_META = {
  title: 'Contact | Valida',
  description: 'Contact Valida MB by email, and find the company address in Lithuania.',
};

/** The fragment id of the General Enquiries section — the header CTA's target. */
export const GENERAL_ENQUIRIES_ID = 'general-enquiries';

/** The enquiry form's own id — the skip link's target. */
export const ENQUIRY_FORM_ID = 'enquiry';

/** The hero eyebrow (CVX-016): the page's own name, as the nav label
 * and this file's meta title already carry it — the one-word page-name
 * pattern the Services hero eyebrow ("Services") sets. */
export const CONTACT_EYEBROW = 'Contact';

export const CONTACT_HEADING = 'Tell us about your system.';

export const CONTACT_STANDFIRST =
  "Questions about Valida's services — or anything else that is not about a role or an application — belong here. Say what it is about, which system or question it concerns, and how to reply to you. The form below is the structured route; our email address is published beside it, permanently, for anyone who would rather write their own message.";

export const ENQUIRIES_EMAIL = 'enquiries@cybervalida.com';
export const CAREERS_EMAIL = 'careers@cybervalida.com';

/**
 * The Contact emergency block (Phase 4 Step 6 addendum, GA-1 §6.5):
 * placed above the general enquiry form so a visitor with a live
 * incident is redirected to the incident route instead of the
 * two-business-day queue. Heading, both paragraphs and the action
 * text are the pack's §6.5 text verbatim. The action is a door
 * mounting: it carries the door's measurement mark (BR-5), counted
 * as emergency_door_click from this page — the Services band's
 * precedent (Step 6 record §3). Typesetting per WD-COPY
 * RULING-2026-12-14-CR-F-024 (COPY-14): the §6.5 text carries no
 * straight apostrophes or quotation marks, so nothing is
 * normalised — it ships character for character.
 */
export const INCIDENT_BLOCK = {
  heading: 'Facing an incident now?',
  body: 'Do not use the form below for a live incident — it is our general enquiries route, and its promise is a reply within two business days.',
  route:
    'For a suspected breach, ransomware or a compromised mailbox, use the incident route: the first steps to take now, and the direct way to reach us about an incident.',
  cta: 'Under attack? Get help now',
};

export const FORM = {
  heading: 'Send an enquiry',
  lede: 'Fields marked * are required. Nothing here asks for passwords, keys or access — never send those, in this form or by email.',
  name: { label: 'Your name' },
  email: { label: 'Work email' },
  company: { label: 'Company', optionalText: 'Optional' },
  topic: { label: 'What do you need help with?', placeholder: 'Choose the closest fit' },
  message: {
    label: 'Tell us about your system',
    helper: 'The systems involved, their size, and any deadline you are working to — whatever context helps us understand the question.',
  },
  replyRoute: { legend: 'How should we reply?', email: 'Email', phone: 'Phone' },
  phone: { label: 'Phone' },
  honeypot: { label: 'Leave this field empty' },
  submit: 'Send enquiry',
  submitting: 'Sending…',
  submittingStatus: 'Sending your enquiry.',
  privacy: {
    body: 'How an enquiry is handled is set out in our',
    linkLabel: 'Privacy Notice',
  },
  validationSummary: {
    heading: 'There is a problem with your enquiry',
    body: 'Check the following fields and try again:',
  },
  failure: {
    heading: 'Your enquiry could not be sent',
    body: 'A server problem — not a problem with what you wrote. Everything you typed is still here. Try again, or write to',
    cta: 'Try Again',
  },
  rateLimited: 'Too many enquiries were sent in a short period. Please wait a few minutes and try again.',
};

export const SUCCESS = {
  heading: 'Your enquiry has been sent.',
  body: 'Thank you. Your message will be read in full, and any reply will go to the email address or phone number you gave us. If it becomes work, it begins with a conversation about your system — and every engagement is held to our published standard,',
  standardLinkLabel: 'How We Build',
  followUp: 'Need to add something? Write to',
  followUpSuffix: '— the published address reaches the same place as this form.',
};

/** The decided D1 facts (see the header comment). Rendered by M-Expect. */
export const EXPECT = {
  heading: 'What happens next',
  who: 'the Valida security team',
  when: 'we reply within two business days.',
  next: 'Your message is read in full, and any reply goes to the email address or phone number you give us. If it becomes work, it begins with a conversation about your system — and every engagement is held to our published standard, How We Build.',
};

export const MAILTO_CARD = {
  heading: 'Prefer to write your own email?',
  body: 'The form is the structured route. If you would rather write your own message, our general enquiries address is published here permanently:',
};

export const RECRUITMENT = {
  heading: 'Recruitment',
  intro: 'Recruitment has its own mailbox, so applications never mix with client enquiries:',
  careersPrompt: 'Published roles, and the application form for each one, are on the',
  careersLinkLabel: 'Careers page',
};

export const COMPANY_ADDRESS_HEADING = 'Company address';

export const COMPANY_ADDRESS_LINES = Object.freeze([
  'Valida MB',
  'Arkos g. 1',
  'Avižienių sen.',
  'LT-14180 Klevinės k.',
  'Lithuania',
]);

export const DISCLOSURE = {
  heading: 'Found a vulnerability?',
  body: 'Security reports do not belong in the enquiry form. Our disclosure page sets out the route, the scope, and what you can expect from us when you report.',
  linkLabel: 'Read the disclosure policy',
};
