import mongoose from 'mongoose';
import { Enquiry } from '../../models/Enquiry.js';
import { REQUIRED_INDEXES, diffIndexes } from '../../db/indexes.js';
import { DatabaseUnavailableError, runBounded } from '../jobs/job.repository.js';
import {
  UnacknowledgedWriteError,
  applicationWriteConcern,
  classifyWriteFailure,
} from '../applications/application.repository.js';

/**
 * Enquiry persistence — Phase 4 Step 3, mirroring the Application
 * repository's discipline (validated saves only, majority write concern,
 * conditional claim/record for the notification attempt, fail-closed
 * index verification). One notification channel ('internal') instead of
 * two; no resume storage, so no storage-key surface exists here.
 */

/** The fields a replay answer may be built from — everything the record of the submission itself needs. */
export const ENQUIRY_REPLAY_PROJECTION = Object.freeze({
  _id: 1,
  enquirer: 1,
  topic: 1,
  message: 1,
  replyRoute: 1,
  phone: 1,
  submittedAt: 1,
  idempotency: 1,
  notifications: 1,
  retention: 1,
});

/** The unique indexes an Enquiry cannot be accepted without (db/indexes.js). */
export const UNIQUE_ENQUIRY_INDEXES = Object.freeze(
  REQUIRED_INDEXES.filter((entry) => entry.collection === 'enquiries' && entry.options?.unique === true),
);

/** Raised when the unique Enquiry indexes are not in place: enquiries are refused (fail closed). */
export class EnquiryIndexesMissingError extends Error {
  constructor() {
    super('The required unique Enquiry indexes are not in place.');
    this.name = 'EnquiryIndexesMissingError';
    this.reason = 'ENQUIRY_INDEXES_MISSING';
  }
}

export function createEnquiryRepository({ model = Enquiry, timeoutMs = 5_000 } = {}) {
  let indexesVerified = false;

  /* Claim ownership, as in the Application repository (B6 r3): only the
   * repository instance whose conditional claim was acknowledged may
   * record that attempt's outcome, and a document serves one claim. */
  const heldClaims = new WeakMap();
  const claimedThrough = new WeakSet();

  /** A validated save of an existing Enquiry, conditional on `where`. Mirrors application.repository. */
  async function conditionalSave(document, where) {
    if (model.db?.readyState !== 1) throw new DatabaseUnavailableError('disconnected');
    let matched;
    const onSaved = (_document, numAffected) => {
      matched = numAffected;
    };
    document.$once('save', onSaved);
    document.$where = where;
    const saving = document.save({ writeConcern: applicationWriteConcern(timeoutMs) });
    const settled = saving.then(
      () => {
        if (!(typeof matched === 'number' && matched >= 1)) throw new UnacknowledgedWriteError();
        return true;
      },
      (error) => {
        if (error instanceof mongoose.Error.DocumentNotFoundError) return false;
        throw error;
      },
    );
    settled.catch(() => {}).finally(() => {
      document.$where = null;
      document.removeListener('save', onSaved);
    });
    let timer;
    const expired = new Promise((_resolve, reject) => {
      timer = setTimeout(() => reject(new DatabaseUnavailableError('timeout')), timeoutMs);
    });
    try {
      return await Promise.race([settled, expired]);
    } catch (error) {
      if (error instanceof DatabaseUnavailableError || error instanceof mongoose.Error.ValidationError) throw error;
      throw new DatabaseUnavailableError('write_failed');
    } finally {
      clearTimeout(timer);
    }
  }

  return Object.freeze({
    /**
     * The Enquiry created with this idempotency-key hash, if any.
     * `majority: true` reads with read concern "majority": a replay — a
     * success claim — is answered only from a majority-confirmed record.
     */
    findByKeyHash(keyHash, { majority = false } = {}) {
      if (typeof keyHash !== 'string') return Promise.reject(new TypeError('keyHash must be a string'));
      return runBounded(
        model,
        () => {
          const query = model.findOne({ 'idempotency.keyHash': { $eq: keyHash } }, ENQUIRY_REPLAY_PROJECTION).maxTimeMS(timeoutMs);
          if (majority) query.readConcern('majority');
          return query.lean();
        },
        timeoutMs,
      );
    },

    /** Fail closed until the unique key-hash index is verified in place. */
    async assertUniqueIndexes() {
      if (indexesVerified) return;
      const indexes = await runBounded(
        model,
        async () => {
          try {
            return await model.collection.listIndexes().toArray();
          } catch (error) {
            if (error?.code === 26 || error?.codeName === 'NamespaceNotFound') return [];
            throw error;
          }
        },
        timeoutMs,
      );
      const { missing, incompatible } = diffIndexes(UNIQUE_ENQUIRY_INDEXES, { enquiries: indexes });
      if (missing.length > 0 || incompatible.length > 0) throw new EnquiryIndexesMissingError();
      indexesVerified = true;
    },

    /**
     * Persists a new Enquiry through the validated save.
     * @returns {Promise<{ kind: 'CREATED' } | { kind: string, reason: string, settled?: Promise<string> | null, error?: unknown }>}
     */
    async insert(document) {
      if (model.db?.readyState !== 1) return { kind: 'NOT_PERSISTED', reason: 'DISCONNECTED' };
      let insertResult;
      const onSaved = (_document, result) => {
        insertResult = result;
      };
      document.$once('save', onSaved);
      const saving = document
        .save({ writeConcern: applicationWriteConcern(timeoutMs) })
        .then(() => {
          if (insertResult?.acknowledged !== true) throw new UnacknowledgedWriteError();
          return 'CREATED';
        })
        .finally(() => document.removeListener('save', onSaved));
      const settled = saving.then(
        () => 'CREATED',
        (error) => classifyWriteFailure(error).kind,
      );
      let timer;
      const expired = new Promise((resolve) => {
        timer = setTimeout(() => resolve('TIMEOUT'), timeoutMs);
      });
      try {
        const result = await Promise.race([saving, expired]);
        if (result === 'TIMEOUT') return { kind: 'AMBIGUOUS', reason: 'TIMEOUT', settled };
        return { kind: 'CREATED' };
      } catch (error) {
        const classified = classifyWriteFailure(error);
        if (classified.kind === 'AMBIGUOUS') return { ...classified, settled: null, error };
        if (classified.kind === 'INVALID') return { ...classified, error };
        return classified;
      } finally {
        clearTimeout(timer);
      }
    },

    /** A fresh, updatable copy of one Enquiry (for recording notification state). */
    loadForUpdate(id) {
      return runBounded(model, () => model.findOne({ _id: { $eq: id } }).maxTimeMS(timeoutMs), timeoutMs);
    },

    /**
     * Claims the next attempt of the internal channel. Conditional on the
     * state read: a mismatch is LOST and nothing is sent. On CLAIMED the
     * channel is PENDING with lastErrorCode ATTEMPT_IN_PROGRESS — an
     * interrupted attempt stays visible as exactly that (uncertain), and
     * is never re-sent automatically.
     *
     * @returns {Promise<'CLAIMED' | 'LOST'>}
     */
    async claimNotificationAttempt(document, { now }) {
      if (claimedThrough.has(document)) return 'LOST';
      const state = document.notifications?.internal;
      if (!state || !['PENDING', 'FAILED'].includes(state.status)) return 'LOST';
      claimedThrough.add(document);

      const where = {
        'notifications.internal.status': state.status,
        'notifications.internal.attemptCount': state.attemptCount,
        'notifications.internal.lastErrorCode': state.lastErrorCode ?? null,
      };
      state.status = 'PENDING';
      state.attemptCount = state.attemptCount + 1;
      state.lastAttemptAt = now;
      state.lastErrorCode = 'ATTEMPT_IN_PROGRESS';
      state.lastStatusCode = null;
      const attempt = state.attemptCount;

      if (!(await conditionalSave(document, where))) return 'LOST';
      heldClaims.set(document, Object.freeze({ attempt, claimedAt: now }));
      return 'CLAIMED';
    },

    /**
     * Records the claimed attempt's outcome. Authorized only by the held
     * claim; anything else is LOST and nothing is written.
     *
     * @returns {Promise<'RECORDED' | 'LOST'>}
     */
    async recordNotificationOutcome(document, outcome) {
      const claim = heldClaims.get(document);
      if (!claim) return 'LOST';
      heldClaims.delete(document);

      const state = document.notifications.internal;
      const where = {
        'notifications.internal.attemptCount': claim.attempt,
        'notifications.internal.lastErrorCode': 'ATTEMPT_IN_PROGRESS',
      };
      state.attemptCount = claim.attempt;
      state.lastAttemptAt = claim.claimedAt;
      if (outcome.status === 'SENT') {
        state.status = 'SENT';
        state.sentAt = outcome.sentAt;
        state.lastErrorCode = null;
        state.lastStatusCode = null;
      } else {
        state.status = 'FAILED';
        state.lastErrorCode = outcome.errorCode;
        state.lastStatusCode = outcome.statusCode ?? null;
      }
      return (await conditionalSave(document, where)) ? 'RECORDED' : 'LOST';
    },

    /** The notification retry scan: notification state only — no enquirer data. */
    findNotificationCandidates({ limit, filter }) {
      if (!filter || !Array.isArray(filter.$or) || Object.keys(filter).length !== 1) {
        return Promise.reject(new TypeError('findNotificationCandidates: filter must be a single $or of channel clauses'));
      }
      return runBounded(
        model,
        () =>
          model
            .find(filter, { _id: 1, submittedAt: 1, notifications: 1 })
            .sort({ submittedAt: 1, _id: 1 })
            .limit(limit)
            .maxTimeMS(timeoutMs)
            .lean(),
        timeoutMs,
      );
    },

    /** Counts of every internal-channel state, for the retry report. */
    async summarizeNotificationStates({ maxAttempts }) {
      const rows = await runBounded(
        model,
        () =>
          model
            .aggregate([
              { $group: { _id: { status: '$notifications.internal.status', code: '$notifications.internal.lastErrorCode' }, count: { $sum: 1 } } },
            ])
            .option({ maxTimeMS: timeoutMs }),
        timeoutMs,
      );
      const exhausted = await runBounded(
        model,
        () =>
          model
            .countDocuments({
              'notifications.internal.status': { $in: ['PENDING', 'FAILED'] },
              'notifications.internal.attemptCount': { $gte: maxAttempts },
            })
            .maxTimeMS(timeoutMs),
        timeoutMs,
      );
      return {
        internal: {
          states: rows
            .map((row) => ({ status: row._id?.status ?? null, code: row._id?.code ?? null, count: row.count }))
            .sort((a, b) => `${a.status}/${a.code}`.localeCompare(`${b.status}/${b.code}`)),
          exhausted,
        },
      };
    },

    /**
     * Retention purge support (enquiry.retention.js): the ids of records
     * whose retainUntil has passed, oldest expiry first, bounded.
     * Ids only — the purge never reads content to decide a deletion.
     */
    findExpiredIds({ now, limit }) {
      return runBounded(
        model,
        () =>
          model
            .find({ 'retention.retainUntil': { $lte: now } }, { _id: 1 })
            .sort({ 'retention.retainUntil': 1, _id: 1 })
            .limit(limit)
            .maxTimeMS(timeoutMs)
            .lean(),
        timeoutMs,
      );
    },

    /**
     * Deletes exactly the given ids, re-checking retainUntil in the delete
     * filter itself: a record whose retention was extended between the
     * scan and the delete is not deleted. Returns the deleted count.
     */
    async deleteExpiredByIds(ids, { now }) {
      if (!Array.isArray(ids) || ids.length === 0) return 0;
      const result = await runBounded(
        model,
        () => model.deleteMany({ _id: { $in: ids }, 'retention.retainUntil': { $lte: now } }),
        timeoutMs,
      );
      return result?.deletedCount ?? 0;
    },
  });
}
