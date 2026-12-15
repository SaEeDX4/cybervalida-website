import { isSyntacticallyValidEmail } from '../../models/Application.js';
import { ENQUIRY_REPLY_ROUTES, ENQUIRY_TOPICS, INCIDENT_TOPIC } from '../../models/Enquiry.js';
import { isAcceptablePhone, validateIdempotencyKeyHeader } from '../applications/application.validation.js';

/**
 * Enquiry validation — Phase 4 Step 3.
 *
 * Server-side validation INDEPENDENT of the client's (Phase 4 plan §7.2):
 * the same rules the form applies, re-decided here from the raw JSON body,
 * so a client that skips its own checks — or is not the form at all — is
 * held to exactly the same contract. Messages are FIXED strings from this
 * module: a submitted value is never echoed into an error (the Application
 * module's discipline, Doc 09 section 22).
 *
 * The body is read through an allowlist: only the form's own fields are
 * looked at, so nothing else a caller sends can reach storage.
 */

export { validateIdempotencyKeyHeader };

/** Fixed field messages — the server's wording, never a submitted value. */
export const ENQUIRY_FIELD_MESSAGES = Object.freeze({
  NAME_REQUIRED: 'Enter your name.',
  NAME_INVALID: 'Enter your name.',
  EMAIL_REQUIRED: 'Enter your email address.',
  EMAIL_INVALID: 'Enter a valid email address.',
  COMPANY_INVALID: 'Enter your company name.',
  TOPIC_REQUIRED: 'Choose the closest fit.',
  TOPIC_INVALID: 'Choose the closest fit.',
  MESSAGE_REQUIRED: 'Tell us about your system.',
  MESSAGE_INVALID: 'Tell us about your system.',
  TOO_LONG: 'This field is longer than the allowed limit.',
  REPLY_ROUTE_REQUIRED: 'Choose how we should reply.',
  REPLY_ROUTE_INVALID: 'Choose how we should reply.',
  PHONE_REQUIRED: 'Enter your phone number.',
  PHONE_INVALID: 'Enter a valid phone number.',
  PHONE_NOT_USED: "A phone number isn't used with an email reply.",
  NOT_ACCEPTED: "This form contains information that isn't accepted.",
  // The incident route's fields (Phase 4 Step 6, GA-1 §4).
  NOTICED_REQUIRED: 'Tell us what you have noticed.',
  NOTICED_INVALID: 'Tell us what you have noticed.',
  STARTED_REQUIRED: 'Tell us when it started.',
  STARTED_INVALID: 'Tell us when it started.',
  SYSTEMS_REQUIRED: 'Tell us which systems are affected.',
  SYSTEMS_INVALID: 'Tell us which systems are affected.',
  INCIDENT_PHONE_ROUTE: 'Incident reports are answered by phone.',
});

const fieldError = (field, code, message) => ({ field, code, message });

// eslint-disable-next-line no-control-regex
const SINGLE_LINE_CONTROL = /[\u0000-\u001f\u007f]/;
// Multi-line text keeps tab, line feed and carriage return; any other
// control character is refused (as in application.validation.js).
// eslint-disable-next-line no-control-regex
const MULTI_LINE_CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

export const ENQUIRY_LIMITS = Object.freeze({
  nameMax: 120,
  emailMax: 254,
  companyMax: 120,
  messageMax: 5000,
  noticedMax: 5000,
  startedMax: 120,
  systemsAffectedMax: 500,
});

/** The only body fields this module reads. */
export const ENQUIRY_BODY_FIELDS = Object.freeze([
  'name',
  'email',
  'company',
  'topic',
  'message',
  'noticed',
  'started',
  'systemsAffected',
  'replyRoute',
  'phone',
  'website',
]);

/**
 * Validates the enquiry body.
 *
 * @param {unknown} body the parsed JSON body (any shape — decided here)
 * @returns {{ fieldErrors: Array<{field: string, code: string, message: string}>,
 *             honeypotTripped: boolean,
 *             value: null | { name: string, email: string, company: string | null,
 *                             topic: string, message: string | null,
 *                             incident: null | { noticed: string, started: string,
 *                                                systemsAffected: string },
 *                             replyRoute: string, phone: string | null } }}
 *   `value` is null whenever fieldErrors is non-empty. A tripped honeypot
 *   is reported separately: it is not an error the caller may learn from.
 */
export function validateEnquiryBody(body) {
  const source = body !== null && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const fieldErrors = [];

  // The honeypot: a field the form renders hidden and a person never
  // fills. Any content at all means the submission is not the form's.
  const honeypotTripped = typeof source.website === 'string' && source.website.trim() !== '';

  const name = typeof source.name === 'string' ? source.name.trim() : '';
  if (name === '') {
    fieldErrors.push(fieldError('name', 'REQUIRED', ENQUIRY_FIELD_MESSAGES.NAME_REQUIRED));
  } else if (SINGLE_LINE_CONTROL.test(name)) {
    fieldErrors.push(fieldError('name', 'INVALID_CHARACTERS', ENQUIRY_FIELD_MESSAGES.NAME_INVALID));
  } else if (name.length < 2) {
    fieldErrors.push(fieldError('name', 'TOO_SHORT', ENQUIRY_FIELD_MESSAGES.NAME_INVALID));
  } else if (name.length > ENQUIRY_LIMITS.nameMax) {
    fieldErrors.push(fieldError('name', 'TOO_LONG', ENQUIRY_FIELD_MESSAGES.TOO_LONG));
  }

  const email = typeof source.email === 'string' ? source.email.trim() : '';
  if (email === '') {
    fieldErrors.push(fieldError('email', 'REQUIRED', ENQUIRY_FIELD_MESSAGES.EMAIL_REQUIRED));
  } else if (email.length > ENQUIRY_LIMITS.emailMax || !isSyntacticallyValidEmail(email)) {
    fieldErrors.push(fieldError('email', 'INVALID_EMAIL', ENQUIRY_FIELD_MESSAGES.EMAIL_INVALID));
  }

  const topic = typeof source.topic === 'string' ? source.topic : '';
  if (topic === '') {
    fieldErrors.push(fieldError('topic', 'REQUIRED', ENQUIRY_FIELD_MESSAGES.TOPIC_REQUIRED));
  } else if (!ENQUIRY_TOPICS.includes(topic)) {
    fieldErrors.push(fieldError('topic', 'INVALID_TOPIC', ENQUIRY_FIELD_MESSAGES.TOPIC_INVALID));
  }
  // The incident route (Step 6, GA-1 §4) is a second submission shape
  // on this endpoint: its own fields, its own refusals. The shape is
  // decided by the topic alone, and the two shapes never mix — a field
  // the submitted shape does not use is refused, not silently kept
  // (the same disabled-field policy as the phone route's below).
  const isIncident = topic === INCIDENT_TOPIC;

  const companyRaw = typeof source.company === 'string' ? source.company.trim() : '';
  let company = null;
  if (isIncident && companyRaw !== '') {
    fieldErrors.push(fieldError('company', 'NOT_ACCEPTED', ENQUIRY_FIELD_MESSAGES.NOT_ACCEPTED));
  } else if (companyRaw !== '') {
    if (SINGLE_LINE_CONTROL.test(companyRaw)) {
      fieldErrors.push(fieldError('company', 'INVALID_CHARACTERS', ENQUIRY_FIELD_MESSAGES.COMPANY_INVALID));
    } else if (companyRaw.length > ENQUIRY_LIMITS.companyMax) {
      fieldErrors.push(fieldError('company', 'TOO_LONG', ENQUIRY_FIELD_MESSAGES.TOO_LONG));
    } else {
      company = companyRaw;
    }
  }

  const messageRaw = typeof source.message === 'string' ? source.message.trim() : '';
  let message = null;
  if (isIncident) {
    if (messageRaw !== '') {
      fieldErrors.push(fieldError('message', 'NOT_ACCEPTED', ENQUIRY_FIELD_MESSAGES.NOT_ACCEPTED));
    }
  } else if (messageRaw === '') {
    fieldErrors.push(fieldError('message', 'REQUIRED', ENQUIRY_FIELD_MESSAGES.MESSAGE_REQUIRED));
  } else if (MULTI_LINE_CONTROL.test(messageRaw)) {
    fieldErrors.push(fieldError('message', 'INVALID_CHARACTERS', ENQUIRY_FIELD_MESSAGES.MESSAGE_INVALID));
  } else if (messageRaw.length > ENQUIRY_LIMITS.messageMax) {
    fieldErrors.push(fieldError('message', 'TOO_LONG', ENQUIRY_FIELD_MESSAGES.TOO_LONG));
  } else {
    message = messageRaw;
  }

  // The incident block: required in full on the incident route, refused
  // in any part on every other topic.
  let incident = null;
  {
    const noticedRaw = typeof source.noticed === 'string' ? source.noticed.trim() : '';
    const startedRaw = typeof source.started === 'string' ? source.started.trim() : '';
    const systemsRaw = typeof source.systemsAffected === 'string' ? source.systemsAffected.trim() : '';
    if (isIncident) {
      let noticed = null;
      if (noticedRaw === '') {
        fieldErrors.push(fieldError('noticed', 'REQUIRED', ENQUIRY_FIELD_MESSAGES.NOTICED_REQUIRED));
      } else if (MULTI_LINE_CONTROL.test(noticedRaw)) {
        fieldErrors.push(fieldError('noticed', 'INVALID_CHARACTERS', ENQUIRY_FIELD_MESSAGES.NOTICED_INVALID));
      } else if (noticedRaw.length > ENQUIRY_LIMITS.noticedMax) {
        fieldErrors.push(fieldError('noticed', 'TOO_LONG', ENQUIRY_FIELD_MESSAGES.TOO_LONG));
      } else {
        noticed = noticedRaw;
      }
      let started = null;
      if (startedRaw === '') {
        fieldErrors.push(fieldError('started', 'REQUIRED', ENQUIRY_FIELD_MESSAGES.STARTED_REQUIRED));
      } else if (SINGLE_LINE_CONTROL.test(startedRaw)) {
        fieldErrors.push(fieldError('started', 'INVALID_CHARACTERS', ENQUIRY_FIELD_MESSAGES.STARTED_INVALID));
      } else if (startedRaw.length > ENQUIRY_LIMITS.startedMax) {
        fieldErrors.push(fieldError('started', 'TOO_LONG', ENQUIRY_FIELD_MESSAGES.TOO_LONG));
      } else {
        started = startedRaw;
      }
      let systemsAffected = null;
      if (systemsRaw === '') {
        fieldErrors.push(fieldError('systemsAffected', 'REQUIRED', ENQUIRY_FIELD_MESSAGES.SYSTEMS_REQUIRED));
      } else if (SINGLE_LINE_CONTROL.test(systemsRaw)) {
        fieldErrors.push(fieldError('systemsAffected', 'INVALID_CHARACTERS', ENQUIRY_FIELD_MESSAGES.SYSTEMS_INVALID));
      } else if (systemsRaw.length > ENQUIRY_LIMITS.systemsAffectedMax) {
        fieldErrors.push(fieldError('systemsAffected', 'TOO_LONG', ENQUIRY_FIELD_MESSAGES.TOO_LONG));
      } else {
        systemsAffected = systemsRaw;
      }
      if (noticed !== null && started !== null && systemsAffected !== null) {
        incident = { noticed, started, systemsAffected };
      }
    } else {
      if (noticedRaw !== '') fieldErrors.push(fieldError('noticed', 'NOT_ACCEPTED', ENQUIRY_FIELD_MESSAGES.NOT_ACCEPTED));
      if (startedRaw !== '') fieldErrors.push(fieldError('started', 'NOT_ACCEPTED', ENQUIRY_FIELD_MESSAGES.NOT_ACCEPTED));
      if (systemsRaw !== '') fieldErrors.push(fieldError('systemsAffected', 'NOT_ACCEPTED', ENQUIRY_FIELD_MESSAGES.NOT_ACCEPTED));
    }
  }

  const replyRoute = typeof source.replyRoute === 'string' ? source.replyRoute : '';
  if (replyRoute === '') {
    fieldErrors.push(fieldError('replyRoute', 'REQUIRED', ENQUIRY_FIELD_MESSAGES.REPLY_ROUTE_REQUIRED));
  } else if (!ENQUIRY_REPLY_ROUTES.includes(replyRoute)) {
    fieldErrors.push(fieldError('replyRoute', 'INVALID_REPLY_ROUTE', ENQUIRY_FIELD_MESSAGES.REPLY_ROUTE_INVALID));
  } else if (isIncident && replyRoute !== 'phone') {
    // BR-4: on the incident route the phone is the working channel, so
    // the reply route is not a choice the report may make.
    fieldErrors.push(fieldError('replyRoute', 'INCIDENT_PHONE_ROUTE', ENQUIRY_FIELD_MESSAGES.INCIDENT_PHONE_ROUTE));
  }

  const phoneRaw = typeof source.phone === 'string' ? source.phone.trim() : '';
  let phone = null;
  if (replyRoute === 'phone') {
    if (phoneRaw === '') {
      fieldErrors.push(fieldError('phone', 'REQUIRED', ENQUIRY_FIELD_MESSAGES.PHONE_REQUIRED));
    } else if (!isAcceptablePhone(phoneRaw)) {
      fieldErrors.push(fieldError('phone', 'INVALID_PHONE', ENQUIRY_FIELD_MESSAGES.PHONE_INVALID));
    } else {
      phone = phoneRaw;
    }
  } else if (replyRoute === 'email' && phoneRaw !== '') {
    // A field the chosen route does not use is refused, not silently kept
    // (the Application module's policy for disabled fields).
    fieldErrors.push(fieldError('phone', 'NOT_ACCEPTED', ENQUIRY_FIELD_MESSAGES.PHONE_NOT_USED));
  }

  if (fieldErrors.length > 0) return { fieldErrors, honeypotTripped, value: null };
  return {
    fieldErrors,
    honeypotTripped,
    value: { name, email, company, topic, message, incident, replyRoute, phone },
  };
}

/**
 * Fingerprint comparison for a replayed key, the Application module's rule:
 * the same key with different content is a conflict, never a silent replay.
 *
 * @returns {boolean} true when the stored fingerprint matches this request's
 */
export function enquiryFingerprintMatches(existing, candidateFingerprintHash) {
  return (
    typeof existing?.idempotency?.requestFingerprintHash === 'string' &&
    existing.idempotency.requestFingerprintHash === candidateFingerprintHash
  );
}
