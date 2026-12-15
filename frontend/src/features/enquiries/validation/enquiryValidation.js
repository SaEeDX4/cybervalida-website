/**
 * Enquiry form validation — Phase 4 Step 3 (Phase 2 §7.7).
 *
 * The client's half of one contract: the backend re-decides every rule
 * independently (backend/src/modules/enquiries/enquiry.validation.js)
 * with the same fixed messages, so a visitor hears one wording whether
 * the browser or the server found the problem. Messages are fixed
 * strings — a submitted value is never echoed into an error.
 */

/** The topic select's values: the seven canonical service titles (COPY-16) plus the two honest fallbacks. */
export const ENQUIRY_TOPICS = Object.freeze([
  'Security Engineering',
  'Secure Software',
  'Application Security',
  'Identity & Access Security',
  'Cloud & Infrastructure Security',
  'Vulnerability Management',
  'Security R&D',
  'Not sure yet',
  'Something else',
]);

export const ENQUIRY_FIELD_MESSAGES = Object.freeze({
  NAME_REQUIRED: 'Enter your name.',
  NAME_INVALID: 'Enter your name.',
  EMAIL_REQUIRED: 'Enter your email address.',
  EMAIL_INVALID: 'Enter a valid email address.',
  COMPANY_INVALID: 'Enter your company name.',
  TOPIC_REQUIRED: 'Choose the closest fit.',
  MESSAGE_REQUIRED: 'Tell us about your system.',
  MESSAGE_INVALID: 'Tell us about your system.',
  TOO_LONG: 'This field is longer than the allowed limit.',
  REPLY_ROUTE_REQUIRED: 'Choose how we should reply.',
  PHONE_REQUIRED: 'Enter your phone number.',
  PHONE_INVALID: 'Enter a valid phone number.',
});

export const ENQUIRY_LIMITS = Object.freeze({ nameMax: 120, emailMax: 254, companyMax: 120, messageMax: 5000 });

// The server's structural email rule, mirrored exactly (models/
// Application.js isSyntacticallyValidEmail): one "@", a local part of
// at most 64 characters, a dotted domain, no whitespace or controls.
const EMAIL_SHAPE = /^[^\s@]{1,64}@[^\s@.]+(?:\.[^\s@.]+)+$/;

// The server's phone rule (application.validation.js isAcceptablePhone):
// 7-32 characters, digits plus the usual separators, at least 7 digits.
const PHONE_CHARACTERS = /^[0-9+\-(). /]+$/;
export function isAcceptablePhone(value) {
  if (typeof value !== 'string' || value.length < 7 || value.length > 32) return false;
  if (!PHONE_CHARACTERS.test(value)) return false;
  return (value.match(/[0-9]/g) ?? []).length >= 7;
}

const SINGLE_LINE_CONTROL = /[\u0000-\u001f\u007f]/;
const MULTI_LINE_CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

/**
 * Validates ONE field of the form — the unit the blur / re-validate
 * behaviour (§7.7) works in.
 *
 * @returns {string | null} the fixed message, or null when valid
 */
export function validateEnquiryField(name, values) {
  const M = ENQUIRY_FIELD_MESSAGES;
  switch (name) {
    case 'name': {
      const value = values.name.trim();
      if (value === '') return M.NAME_REQUIRED;
      if (SINGLE_LINE_CONTROL.test(value) || value.length < 2) return M.NAME_INVALID;
      if (value.length > ENQUIRY_LIMITS.nameMax) return M.TOO_LONG;
      return null;
    }
    case 'email': {
      const value = values.email.trim();
      if (value === '') return M.EMAIL_REQUIRED;
      if (value.length > ENQUIRY_LIMITS.emailMax || !EMAIL_SHAPE.test(value)) return M.EMAIL_INVALID;
      return null;
    }
    case 'company': {
      const value = values.company.trim();
      if (value === '') return null;
      if (SINGLE_LINE_CONTROL.test(value)) return M.COMPANY_INVALID;
      if (value.length > ENQUIRY_LIMITS.companyMax) return M.TOO_LONG;
      return null;
    }
    case 'topic': {
      if (values.topic === '') return M.TOPIC_REQUIRED;
      if (!ENQUIRY_TOPICS.includes(values.topic)) return M.TOPIC_REQUIRED;
      return null;
    }
    case 'message': {
      const value = values.message.trim();
      if (value === '') return M.MESSAGE_REQUIRED;
      if (MULTI_LINE_CONTROL.test(value)) return M.MESSAGE_INVALID;
      if (value.length > ENQUIRY_LIMITS.messageMax) return M.TOO_LONG;
      return null;
    }
    case 'replyRoute': {
      if (values.replyRoute !== 'email' && values.replyRoute !== 'phone') return M.REPLY_ROUTE_REQUIRED;
      return null;
    }
    case 'phone': {
      if (values.replyRoute !== 'phone') return null;
      const value = values.phone.trim();
      if (value === '') return M.PHONE_REQUIRED;
      if (!isAcceptablePhone(value)) return M.PHONE_INVALID;
      return null;
    }
    default:
      return null;
  }
}

export const ENQUIRY_FIELDS = Object.freeze(['name', 'email', 'company', 'topic', 'message', 'replyRoute', 'phone']);

/** Validates the whole form; returns an errors object keyed by field (empty when valid). */
export function validateEnquiry(values) {
  const errors = {};
  for (const field of ENQUIRY_FIELDS) {
    const message = validateEnquiryField(field, values);
    if (message) errors[field] = message;
  }
  return errors;
}
