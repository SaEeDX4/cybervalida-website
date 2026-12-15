import { ENQUIRY_RETENTION_POLICY_VERSION } from '../../models/Enquiry.js';

/**
 * Enquiry retention — Phase 4 Step 3, owner decision D7.
 *
 * The one-year rule as a MECHANISM, not a sentence: every Enquiry is
 * stamped at build time with retention.retainUntil = submittedAt + one
 * year (models/Enquiry.js, invariant-checked at validate), and this
 * purge deletes the records whose instant has passed. The Privacy
 * Notice's retention sentence is true only while this job runs; the
 * step record says so, and the ops command below is how it runs:
 *
 *   npm run ops:enquiries:purge            (dry run: report only)
 *   npm run ops:enquiries:purge -- --apply (delete)
 *
 * Scheduling (a server cron entry running the --apply form) is a
 * deployment step owned by operations; this module is the mechanism and
 * its proof, and claims nothing about a schedule.
 *
 * LOGGING DISCIPLINE: the purge reports COUNTS ONLY — how many records
 * were eligible, how many were deleted, the policy version. Never an
 * id list, never any part of a record's content: a deletion log that
 * kept the data would defeat the deletion.
 */

/** Bounds of one purge run. */
export const PURGE_LIMITS = Object.freeze({ defaultLimit: 500, maxLimit: 5_000 });

/**
 * One purge run — the core of `npm run ops:enquiries:purge`, testable
 * without a process or a database.
 *
 * @param {object} deps
 * @param {ReturnType<import('./enquiry.repository.js').createEnquiryRepository>} deps.enquiries
 * @param {() => Date} deps.clock
 * @param {boolean} [deps.apply] false = dry run: count only, delete nothing
 * @param {number} [deps.limit] bound on records considered in one run
 * @returns {Promise<{ now: Date, apply: boolean, policyVersion: string, eligible: number, deleted: number, limitReached: boolean }>}
 */
export async function runEnquiryPurge({ enquiries, clock, apply = false, limit = PURGE_LIMITS.defaultLimit }) {
  if (!Number.isInteger(limit) || limit < 1 || limit > PURGE_LIMITS.maxLimit) {
    throw new RangeError(`limit must be an integer from 1 to ${PURGE_LIMITS.maxLimit}`);
  }
  const now = clock();

  const expired = await enquiries.findExpiredIds({ now, limit });
  const eligible = expired.length;
  let deleted = 0;
  if (apply && eligible > 0) {
    // The delete re-checks retainUntil in its own filter, so a record
    // whose retention changed after the scan survives.
    deleted = await enquiries.deleteExpiredByIds(
      expired.map((row) => row._id),
      { now },
    );
  }

  return {
    now,
    apply,
    policyVersion: ENQUIRY_RETENTION_POLICY_VERSION,
    eligible,
    deleted,
    limitReached: eligible === limit,
  };
}
