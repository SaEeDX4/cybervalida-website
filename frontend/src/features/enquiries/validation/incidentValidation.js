import { validateEnquiryField } from './enquiryValidation.js';

/**
 * Phase 4 Step 6 — the incident route's field validation.
 *
 * The incident form is the Step 3 form system (Phase 2 §7.7) carrying
 * the GA-1 §4 shape: the three incident fields first, then the
 * standard name / work email / phone. The topic is fixed to
 * "Incident" and the reply route is fixed to phone — neither is a
 * control on this form, so both are composed into the value set here
 * and the shared validators decide the standard fields exactly as the
 * general form does.
 *
 * The incident fields' limits and fixed messages mirror the server's
 * (`enquiry.validation.js`, INCIDENT_FIELD_MESSAGES / limits): the
 * server re-decides everything independently, and both sides must
 * agree so a field never passes here and fails there (or the reverse)
 * on a limit either side states.
 */

export const INCIDENT_TOPIC = 'Incident';

export const INCIDENT_FIELD_MESSAGES = Object.freeze({
  NOTICED_REQUIRED: 'Tell us what you have noticed.',
  NOTICED_INVALID: 'Tell us what you have noticed.',
  STARTED_REQUIRED: 'Tell us when it started.',
  STARTED_INVALID: 'Tell us when it started.',
  SYSTEMS_REQUIRED: 'Tell us which systems are affected.',
  SYSTEMS_INVALID: 'Tell us which systems are affected.',
});

export const INCIDENT_LIMITS = Object.freeze({
  noticedMax: 5_000,
  startedMax: 120,
  systemsAffectedMax: 500,
});

const DISALLOWED_CONTROLS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;
const DISALLOWED_CONTROLS_SINGLE_LINE = /[\u0000-\u001F\u007F]/;

function validateIncidentField(field, values) {
  switch (field) {
    case 'noticed': {
      const noticed = typeof values.noticed === 'string' ? values.noticed.trim() : '';
      if (!noticed) return INCIDENT_FIELD_MESSAGES.NOTICED_REQUIRED;
      if (noticed.length > INCIDENT_LIMITS.noticedMax || DISALLOWED_CONTROLS.test(noticed)) {
        return INCIDENT_FIELD_MESSAGES.NOTICED_INVALID;
      }
      return null;
    }
    case 'started': {
      const started = typeof values.started === 'string' ? values.started.trim() : '';
      if (!started) return INCIDENT_FIELD_MESSAGES.STARTED_REQUIRED;
      if (started.length > INCIDENT_LIMITS.startedMax || DISALLOWED_CONTROLS_SINGLE_LINE.test(started)) {
        return INCIDENT_FIELD_MESSAGES.STARTED_INVALID;
      }
      return null;
    }
    case 'systemsAffected': {
      const systems = typeof values.systemsAffected === 'string' ? values.systemsAffected.trim() : '';
      if (!systems) return INCIDENT_FIELD_MESSAGES.SYSTEMS_REQUIRED;
      if (systems.length > INCIDENT_LIMITS.systemsAffectedMax || DISALLOWED_CONTROLS_SINGLE_LINE.test(systems)) {
        return INCIDENT_FIELD_MESSAGES.SYSTEMS_INVALID;
      }
      return null;
    }
    default:
      return null;
  }
}

/** The value set the shared validators see: the incident fields plus the standard fields, with the fixed topic and reply route composed in. */
function composedValues(values) {
  return { ...values, topic: INCIDENT_TOPIC, replyRoute: 'phone' };
}

/**
 * One field's current error message, or null when it passes. Standard
 * fields delegate to the shared module (with the composed reply
 * route); incident fields are decided above. Fields outside the
 * incident form return null.
 */
export function validateIncidentFieldValue(field, values) {
  const composed = composedValues(values ?? {});
  if (field === 'noticed' || field === 'started' || field === 'systemsAffected') {
    return validateIncidentField(field, composed);
  }
  if (field === 'name' || field === 'email' || field === 'phone') {
    return validateEnquiryField(field, composed);
  }
  return null;
}

/**
 * Validate a whole incident submission; returns an errors object keyed
 * by field (empty when valid), in the form's field order — the shared
 * module's whole-form contract. The shared whole-form validator cannot
 * be reused directly: it also judges topic and message, which are not
 * fields of this shape, so the standard fields are decided one by one
 * through the shared per-field validator instead.
 */
export function validateIncidentValues(values) {
  const composed = composedValues(values ?? {});
  const fieldErrors = {};
  for (const field of ['noticed', 'started', 'systemsAffected']) {
    const message = validateIncidentField(field, composed);
    if (message) fieldErrors[field] = message;
  }
  for (const field of ['name', 'email', 'phone']) {
    const message = validateEnquiryField(field, composed);
    if (message) fieldErrors[field] = message;
  }
  return fieldErrors;
}
