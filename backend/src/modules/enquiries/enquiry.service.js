import { createHash } from 'node:crypto';
import { normalizeEmail } from '../../models/Application.js';
import { Enquiry, ENQUIRY_RETENTION_MS, ENQUIRY_RETENTION_POLICY_VERSION } from '../../models/Enquiry.js';
import { hashIdempotencyKey } from '../applications/application.service.js';

/**
 * Enquiry construction — the allowlist builder, mirroring buildApplication.
 *
 * The document is assembled field by field from the VALIDATED value, so a
 * caller cannot set status, notification state or retention terms, and no
 * key outside the form's own fields can reach the schema (which would
 * refuse it anyway: strict 'throw').
 */

export { hashIdempotencyKey };

const sha256Hex = (value) => createHash('sha256').update(value, 'utf8').digest('hex');

/** Stable text form: Unicode NFC, trimmed, internal whitespace runs collapsed. */
const canonicalText = (value) =>
  typeof value === 'string' ? value.normalize('NFC').trim().replace(/\s+/g, ' ') : null;

/**
 * Fingerprints the canonical logical submission — the validated fields
 * only. The same Idempotency-Key replayed with different content produces
 * a different fingerprint and is a conflict, not a silent replay. Only
 * the hash is stored.
 */
export function buildEnquiryFingerprint({ name, email, company = null, topic, message, incident = null, replyRoute, phone = null }) {
  const canonical = JSON.stringify({
    name: (canonicalText(name) ?? '').toLowerCase(),
    email: normalizeEmail(email ?? ''),
    company: canonicalText(company) || null,
    topic: String(topic ?? ''),
    // Newlines are meaningful in the message: only line endings are
    // unified and the surrounding whitespace trimmed.
    message: typeof message === 'string' ? message.normalize('NFC').replace(/\r\n?/g, '\n').trim() || null : null,
    // The incident block (Step 6): the narrative field keeps the
    // message's newline rule; the two short fields take the stable
    // text form. A general enquiry's block is null.
    incident: incident
      ? {
          noticed:
            typeof incident.noticed === 'string'
              ? incident.noticed.normalize('NFC').replace(/\r\n?/g, '\n').trim() || null
              : null,
          started: canonicalText(incident.started) || null,
          systemsAffected: canonicalText(incident.systemsAffected) || null,
        }
      : null,
    replyRoute: String(replyRoute ?? ''),
    phone: canonicalText(phone) || null,
  });
  return sha256Hex(`enquiry-fingerprint:${canonical}`);
}

/**
 * Builds the Enquiry document for one validated submission.
 *
 * Retention is stamped here, from the policy constant — submittedAt plus
 * exactly one year — so the purge job's rule and the Privacy Notice's
 * sentence describe the same mechanism (owner decision D7).
 *
 * @param {{ value: object, idempotencyKey: string, submittedAt: Date }} input
 */
export function buildEnquiry({ value, idempotencyKey, submittedAt }) {
  return new Enquiry({
    enquirer: {
      name: value.name,
      email: value.email,
      emailNormalized: normalizeEmail(value.email),
      company: value.company ?? null,
    },
    topic: value.topic,
    message: value.message ?? null,
    incident: value.incident ?? null,
    replyRoute: value.replyRoute,
    phone: value.replyRoute === 'phone' ? value.phone : null,
    submittedAt,
    idempotency: {
      keyHash: hashIdempotencyKey(idempotencyKey),
      requestFingerprintHash: buildEnquiryFingerprint(value),
    },
    notifications: { internal: { status: 'PENDING', attemptCount: 0, lastAttemptAt: null, sentAt: null, lastErrorCode: null, lastStatusCode: null } },
    retention: {
      policyVersion: ENQUIRY_RETENTION_POLICY_VERSION,
      retainUntil: new Date(submittedAt.getTime() + ENQUIRY_RETENTION_MS),
    },
  });
}
