import { enquiryUnavailable, idempotencyKeyReused, validationFailed } from '../../errors/AppError.js';
import { DatabaseUnavailableError } from '../jobs/job.repository.js';
import { safeErrorSummary } from '../../lib/safeError.js';
import { buildEnquiry, buildEnquiryFingerprint, hashIdempotencyKey } from './enquiry.service.js';
import { validateEnquiryBody } from './enquiry.validation.js';
import { EnquiryIndexesMissingError } from './enquiry.repository.js';

/**
 * Enquiry submission — Phase 4 Step 3.
 *
 * The Application submission sequence (Doc 09 section 109), reduced to
 * what an enquiry is — no Job, no file:
 *
 *   1. server-side validation of the body, independent of the client's  422
 *   2. honeypot: a tripped honeypot is answered as an ordinary success
 *      and DROPPED — nothing stored, nothing sent, a fixed log token
 *      only. A bot learns nothing; a person never trips it.
 *   3. EXISTING KEY: an Enquiry already created with this
 *      Idempotency-Key? same fingerprint -> replay                    200 replayed
 *                       different fingerprint                          409
 *      (answered only from a majority-confirmed record, as for
 *      Applications: a replay is a success claim)
 *   4. the unique Enquiry indexes are in place (fail closed)           503
 *   5. persist the Enquiry (validated save, majority write concern)
 *   6. notification step (bounded; never affects acceptance)
 *   7. 201
 *
 * An insert whose outcome cannot be established is resolved by a
 * majority read-back by key hash: found with this fingerprint -> the
 * submission WAS accepted; found with another -> the key belongs to
 * that submission (409); not found -> 503, neither success nor failure
 * claimed.
 *
 * LOGS carry the request id, fixed reason tokens and the internal
 * Enquiry id after persistence. Never the enquirer's name, email, phone,
 * message, the Idempotency-Key or its hash.
 */

/** The public result of an accepted or replayed Enquiry. */
function resultFrom(record, replayed) {
  return { replayed, status: 'RECEIVED', submittedAt: record.submittedAt };
}

const unavailable = (cause, reason) => enquiryUnavailable(cause, { reason });

/**
 * @param {object} deps
 * @param {ReturnType<import('./enquiry.repository.js').createEnquiryRepository>} deps.enquiries
 * @param {ReturnType<import('./enquiry.notifications.js').createEnquiryNotifier>} deps.notifier
 * @param {() => Date} deps.clock
 * @param {object} deps.logger
 */
export function createEnquirySubmissionService({ enquiries, notifier, clock, logger }) {
  /** Majority read-back by key hash; null when no confirmed record exists. */
  async function readConfirmed(keyHash) {
    try {
      return await enquiries.findByKeyHash(keyHash, { majority: true });
    } catch (error) {
      if (error instanceof DatabaseUnavailableError) throw unavailable(error, 'ENQUIRY_DATABASE_UNAVAILABLE');
      throw error;
    }
  }

  async function submit({ body, idempotencyKey, requestId }) {
    const log = (level, fields, message) => logger[level]({ reqId: requestId, event: 'enquiry_submission', ...fields }, message);

    // 1. Validation — decided here, from the raw body.
    const { fieldErrors, honeypotTripped, value } = validateEnquiryBody(body);
    if (fieldErrors.length > 0) {
      log('warn', { outcome: 'VALIDATION_FAILED', fieldCount: fieldErrors.length }, 'enquiry refused: field validation failed');
      throw validationFailed(fieldErrors);
    }

    // 2. Honeypot — answered as success, dropped entirely.
    if (honeypotTripped) {
      log('info', { outcome: 'HONEYPOT_DROPPED' }, 'enquiry dropped: honeypot tripped; nothing stored, nothing sent');
      return { replayed: false, status: 'RECEIVED', submittedAt: clock() };
    }

    const keyHash = hashIdempotencyKey(idempotencyKey);
    const fingerprint = buildEnquiryFingerprint(value);

    // 3. Existing key — replay or conflict, from a confirmed record only.
    const existing = await readConfirmed(keyHash);
    if (existing) {
      if (existing.idempotency?.requestFingerprintHash === fingerprint) {
        log('info', { outcome: 'REPLAYED', enquiryId: String(existing._id) }, 'enquiry replayed from the confirmed record');
        return resultFrom(existing, true);
      }
      log('warn', { outcome: 'KEY_REUSED', enquiryId: String(existing._id) }, 'enquiry refused: idempotency key reused with different content');
      throw idempotencyKeyReused();
    }

    // 4. Indexes — fail closed.
    try {
      await enquiries.assertUniqueIndexes();
    } catch (error) {
      if (error instanceof EnquiryIndexesMissingError) throw unavailable(error, 'ENQUIRY_INDEXES_MISSING');
      if (error instanceof DatabaseUnavailableError) throw unavailable(error, 'ENQUIRY_DATABASE_UNAVAILABLE');
      throw error;
    }

    // 5. Persist.
    const submittedAt = clock();
    const document = buildEnquiry({ value, idempotencyKey, submittedAt });
    const inserted = await enquiries.insert(document);

    let record = null;
    if (inserted.kind === 'CREATED') {
      record = document;
    } else if (inserted.kind === 'DUPLICATE_KEY_HASH' || inserted.kind === 'AMBIGUOUS') {
      // A concurrent request with this key won, or the outcome is
      // unproven: the majority read-back decides what is true.
      const confirmed = await readConfirmed(keyHash);
      if (confirmed) {
        if (confirmed.idempotency?.requestFingerprintHash !== fingerprint) {
          log('warn', { outcome: 'KEY_REUSED', enquiryId: String(confirmed._id) }, 'enquiry refused: idempotency key reused with different content');
          throw idempotencyKeyReused();
        }
        log('info', { outcome: 'REPLAYED', enquiryId: String(confirmed._id) }, 'enquiry resolved to the confirmed record after an uncertain insert');
        return resultFrom(confirmed, true);
      }
      log('error', { outcome: 'UNCONFIRMED', insertKind: inserted.kind, error: inserted.error ? safeErrorSummary(inserted.error) : undefined }, 'enquiry persistence could not be confirmed');
      throw unavailable(inserted.error, 'ENQUIRY_PERSISTENCE_UNCONFIRMED');
    } else if (inserted.kind === 'INVALID') {
      // Our own validated document failed the schema: a server-side
      // defect, never the visitor's fault.
      log('error', { outcome: 'INVALID_DOCUMENT', error: inserted.error ? safeErrorSummary(inserted.error) : undefined }, 'enquiry document failed validation at save');
      throw unavailable(inserted.error, 'ENQUIRY_DOCUMENT_INVALID');
    } else {
      // NOT_PERSISTED / DUPLICATE_OTHER — nothing was stored for this request.
      log('error', { outcome: 'NOT_PERSISTED', insertKind: inserted.kind }, 'enquiry was not persisted');
      throw unavailable(inserted.error, 'ENQUIRY_NOT_PERSISTED');
    }

    // 6. Notification — bounded, and never affects acceptance.
    try {
      await notifier.notifyAccepted(record, { requestId });
    } catch {
      // The notifier never throws by contract; this guard keeps even a
      // contract breach from changing the answer the visitor is owed.
      log('error', { outcome: 'NOTIFICATION_STEP_FAILED', enquiryId: String(record._id) }, 'enquiry notification step failed unexpectedly; acceptance stands');
    }

    log('info', { outcome: 'ACCEPTED', enquiryId: String(record._id) }, 'enquiry accepted');
    return resultFrom(record, false);
  }

  return Object.freeze({ submit });
}
