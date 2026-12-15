import {
  ERROR_CODE_CLASSES,
  FAILURE_CLASSES,
  NOTIFICATION_OUTCOMES,
  classifyErrorCode,
} from '../../integrations/notifications/notificationService.js';
import {
  CHANNEL_CATEGORIES,
  NotificationsNotConfiguredError,
  assessChannel,
  backoffMs,
} from '../applications/application.notifications.js';

/**
 * Enquiry notification — Phase 4 Step 3.
 *
 * One channel ('internal'): the branded notification email to the
 * enquiries address (owner decisions D2/D7 of the Phase 4 programme;
 * the address is a fixed constant of the deployment's configuration —
 * config.notifications.enquiryRecipient — never a value from the
 * request).
 *
 * The cycle is the Application notifier's, unchanged in discipline:
 *   CLAIM  a conditional, validated save marks the attempt in progress
 *          BEFORE anything is sent;
 *   SEND   through the Notification Service, bounded, classified;
 *   RECORD the outcome against the claimed attempt — and only by the
 *          claimant. A failed record leaves ATTEMPT_IN_PROGRESS
 *          (UNCERTAIN): the provider may have accepted the message, so
 *          it is never re-sent automatically.
 *
 * The retry POLICY is not re-invented: assessChannel / backoffMs are the
 * Application module's own functions, applied to this channel.
 */

export const ENQUIRY_CHANNEL = 'internal';
export const ENQUIRY_EVENT = 'ENQUIRY_RECEIVED_INTERNAL';

/**
 * @param {object} deps
 * @param {ReturnType<import('./enquiry.repository.js').createEnquiryRepository>} deps.enquiries
 * @param {ReturnType<import('../../integrations/notifications/notificationService.js').createNotificationService>} deps.notifications
 * @param {() => Date} deps.clock
 * @param {object} deps.logger
 */
export function createEnquiryNotifier({ enquiries, notifications, clock, logger }) {
  /**
   * One claim / send / record cycle for one loaded Enquiry document.
   * Never throws.
   *
   * @returns {Promise<{ attempted: false, reason: string } | { attempted: true, outcome: object, recorded: boolean }>}
   */
  async function attempt(document, { requestId, trigger }) {
    const enquiryId = String(document._id);
    const context = { reqId: requestId, enquiryId, trigger };
    if (!notifications.configured) return { attempted: false, reason: 'NOT_CONFIGURED' };

    // 1. Claim.
    let claim;
    try {
      claim = await enquiries.claimNotificationAttempt(document, { now: clock() });
    } catch {
      logger.error({ ...context, event: 'enquiry_notification_claim_failed' }, 'enquiry notification attempt could not be claimed; nothing was sent');
      return { attempted: false, reason: 'CLAIM_FAILED' };
    }
    if (claim !== 'CLAIMED') {
      logger.warn({ ...context, event: 'enquiry_notification_claim_lost' }, 'another process holds this enquiry notification attempt; nothing was sent');
      return { attempted: false, reason: 'CLAIM_LOST' };
    }

    // 2. Send. The input carries the enquiry's own fields: this email is
    // the operational notification the team acts on, and BY DECISION (D7)
    // it carries ALL form fields — the opposite of the recruitment
    // internal email, which carries none (Doc 09 sections 189-190 apply
    // to Applications, not to this owner-decided enquiry route).
    const input = {
      enquiryId,
      submittedAt: document.submittedAt,
      enquirer: {
        name: document.enquirer?.name,
        email: document.enquirer?.email,
        company: document.enquirer?.company ?? null,
      },
      topic: document.topic,
      message: document.message ?? null,
      // The incident block (Step 6) rides along when the record is an
      // incident report; the template renders its three fields in place
      // of the message it replaces.
      incident: document.incident
        ? {
            noticed: document.incident.noticed,
            started: document.incident.started,
            systemsAffected: document.incident.systemsAffected,
          }
        : null,
      replyRoute: document.replyRoute,
      phone: document.phone ?? null,
    };
    let outcome;
    try {
      outcome = await notifications.deliver(ENQUIRY_EVENT, input);
    } catch {
      outcome = null;
    }
    if (!outcome || outcome.status === NOTIFICATION_OUTCOMES.NOT_ATTEMPTED) {
      outcome = { status: NOTIFICATION_OUTCOMES.FAILED, errorCode: 'INTERNAL_ERROR', errorClass: classifyErrorCode('INTERNAL_ERROR') };
    }
    if (outcome.status === NOTIFICATION_OUTCOMES.FAILED && outcome.diagnostic?.enhancedStatus) {
      outcome = { ...outcome, statusCode: outcome.diagnostic.enhancedStatus };
    }

    // 3. Record.
    let recorded = false;
    try {
      recorded = (await enquiries.recordNotificationOutcome(document, outcome)) === 'RECORDED';
    } catch {
      recorded = false;
    }

    const entry = {
      ...context,
      event: 'enquiry_notification_attempted',
      channel: ENQUIRY_CHANNEL,
      notificationEvent: ENQUIRY_EVENT,
      attempt: document.notifications.internal.attemptCount,
      outcome: outcome.status,
      errorCode: outcome.errorCode,
      errorClass: outcome.errorClass,
      ...(outcome.diagnostic ? { diagnostic: outcome.diagnostic } : {}),
      provider: notifications.providerName,
    };
    if (outcome.status === NOTIFICATION_OUTCOMES.SENT) logger.info(entry, 'enquiry notification accepted by the provider (not a delivery confirmation)');
    else logger.warn(entry, 'enquiry notification attempt failed');
    if (!recorded) {
      logger.error(
        { ...context, event: 'enquiry_notification_state_unrecorded', outcome: outcome.status },
        'enquiry notification outcome could not be recorded; the attempt stays ATTEMPT_IN_PROGRESS (uncertain) and is not re-sent automatically',
      );
    }
    return { attempted: true, outcome, recorded };
  }

  return Object.freeze({
    get configured() {
      return notifications.configured;
    },

    /** The FIRST attempt for a just-accepted Enquiry: PENDING, never attempted. */
    async notifyAccepted(document, { requestId } = {}) {
      const state = document.notifications?.internal;
      if (!state || state.status !== 'PENDING' || (state.attemptCount ?? 0) !== 0 || state.lastErrorCode) {
        return { attempted: false, reason: 'NOTHING_DUE' };
      }
      return attempt(document, { requestId, trigger: 'ACCEPTED' });
    },

    /** One retry cycle for a channel the caller found due (see assessChannel). */
    async retry(document, { requestId } = {}) {
      return attempt(document, { requestId, trigger: 'RETRY' });
    },
  });
}

/** Stored codes of one class (the claim marker is matched separately). */
const codesOf = (errorClass) =>
  Object.entries(ERROR_CODE_CLASSES)
    .filter(([code, codeClass]) => codeClass === errorClass && code !== 'ATTEMPT_IN_PROGRESS')
    .map(([code]) => code);

/**
 * The retry scan's MongoDB filter for the single internal channel:
 * EXACTLY the states assessChannel finds DUE at `now` (the Application
 * module's notificationDueFilter, restricted to one channel). assessChannel
 * remains the authority: every scanned row is re-assessed, and re-assessed
 * again after it is loaded for its claim.
 */
export function enquiryDueFilter({ now, policy, includeUncertain = false, includeConfiguration = false, graceMs = policy.staleMs }) {
  const before = (ms) => new Date(now.getTime() - ms);
  const attemptCounts = (from) => Array.from({ length: Math.max(0, policy.maxAttempts - from) }, (_, index) => from + index);
  const belowLimit = { $in: attemptCounts(0) };
  const transientCodes = codesOf(FAILURE_CLASSES.TRANSIENT);
  const classifiedNotUncertain = [...transientCodes, ...codesOf(FAILURE_CLASSES.PERMANENT), ...codesOf(FAILURE_CLASSES.CONFIGURATION)];

  const field = (name) => `notifications.internal.${name}`;
  const status = field('status');
  const code = field('lastErrorCode');
  const attempts = field('attemptCount');
  const lastAttemptAt = field('lastAttemptAt');
  const clauses = [];

  // Never attempted, past the grace period.
  clauses.push({ [status]: 'PENDING', [attempts]: 0, [code]: null, submittedAt: { $lte: before(graceMs) } });

  // Transient, backoff elapsed (or no attempt time recorded).
  for (let count = 0; count < policy.maxAttempts; count += 1) {
    clauses.push({ [status]: 'FAILED', [code]: { $in: transientCodes }, [attempts]: count, [lastAttemptAt]: { $lte: before(backoffMs(count, policy.baseDelayMs)) } });
  }
  clauses.push({ [status]: 'FAILED', [code]: { $in: transientCodes }, [attempts]: belowLimit, [lastAttemptAt]: null });

  if (includeConfiguration) {
    clauses.push({ [status]: 'FAILED', [code]: { $in: codesOf(FAILURE_CLASSES.CONFIGURATION) }, [attempts]: belowLimit });
  }

  if (includeUncertain) {
    clauses.push({ [status]: 'FAILED', [code]: { $nin: [...classifiedNotUncertain, 'ATTEMPT_IN_PROGRESS'] }, [attempts]: belowLimit });
    for (const time of [{ $lte: before(policy.staleMs) }, null]) {
      clauses.push({ [status]: { $in: ['PENDING', 'FAILED'] }, [code]: 'ATTEMPT_IN_PROGRESS', [attempts]: belowLimit, [lastAttemptAt]: time });
    }
    clauses.push({ [status]: 'PENDING', [code]: { $nin: [null, 'ATTEMPT_IN_PROGRESS'] }, [attempts]: belowLimit });
    clauses.push({ [status]: 'PENDING', [code]: null, [attempts]: { $in: attemptCounts(1) } });
  }

  return { $or: clauses };
}

/** Bounds of one retry run (ops:enquiries:notifications:retry). */
export const ENQUIRY_RETRY_LIMITS = Object.freeze({ defaultLimit: 50, maxLimit: 500 });

/**
 * One controlled retry run — the core of
 * `npm run ops:enquiries:notifications:retry`, testable without a process.
 * Mirrors runNotificationRetry for the single channel. Logs and items
 * carry internal Enquiry ids and fixed tokens only — never enquirer data.
 */
export async function runEnquiryNotificationRetry({
  enquiries,
  notifier,
  clock,
  policy,
  send = false,
  limit = ENQUIRY_RETRY_LIMITS.defaultLimit,
  includeUncertain = false,
  includeConfiguration = false,
  requestId = 'ops-enquiries-notifications-retry',
}) {
  if (!Number.isInteger(limit) || limit < 1 || limit > ENQUIRY_RETRY_LIMITS.maxLimit) {
    throw new RangeError(`limit must be an integer from 1 to ${ENQUIRY_RETRY_LIMITS.maxLimit}`);
  }
  if (send && !notifier.configured) throw new NotificationsNotConfiguredError();

  const now = clock();
  const assessment = (state, submittedAt) =>
    assessChannel(state, {
      channel: ENQUIRY_CHANNEL,
      now,
      submittedAt,
      acknowledgementEnabled: true,
      maxAttempts: policy.maxAttempts,
      baseDelayMs: policy.baseDelayMs,
      staleMs: policy.staleMs,
      includeUncertain,
      includeConfiguration,
    });

  const rows = await enquiries.findNotificationCandidates({
    limit,
    filter: enquiryDueFilter({ now, policy, includeUncertain, includeConfiguration }),
  });
  const categories = { internal: {} };
  const results = { SENT: 0, FAILED: 0, CLAIM_LOST: 0, CLAIM_FAILED: 0, NOT_ATTEMPTED: 0, UNRECORDED: 0, NOT_LOADED: 0, NO_LONGER_DUE: 0 };
  const items = [];
  let due = 0;

  for (const row of rows) {
    const { category, due: channelDue } = assessment(row.notifications?.internal, row.submittedAt);
    categories.internal[category] = (categories.internal[category] ?? 0) + 1;
    if (!channelDue) continue;
    due += 1;
    const enquiryId = String(row._id);
    if (!send) {
      items.push({ enquiryId, channels: [ENQUIRY_CHANNEL], action: 'WOULD_SEND' });
      continue;
    }

    let document;
    try {
      document = await enquiries.loadForUpdate(row._id);
    } catch {
      document = null;
    }
    if (!document) {
      results.NOT_LOADED += 1;
      items.push({ enquiryId, channels: [ENQUIRY_CHANNEL], action: 'NOT_LOADED' });
      continue;
    }
    if (!assessment(document.notifications?.internal, document.submittedAt).due) {
      results.NO_LONGER_DUE += 1;
      items.push({ enquiryId, channels: [ENQUIRY_CHANNEL], action: 'NO_LONGER_DUE' });
      continue;
    }
    const outcome = await notifier.retry(document, { requestId });
    if (!outcome.attempted) {
      const key = outcome.reason === 'CLAIM_LOST' || outcome.reason === 'CLAIM_FAILED' ? outcome.reason : 'NOT_ATTEMPTED';
      results[key] += 1;
      items.push({ enquiryId, channels: [ENQUIRY_CHANNEL], action: key });
      continue;
    }
    results[outcome.outcome.status === NOTIFICATION_OUTCOMES.SENT ? 'SENT' : 'FAILED'] += 1;
    if (!outcome.recorded) results.UNRECORDED += 1;
    items.push({
      enquiryId,
      channels: [ENQUIRY_CHANNEL],
      action: outcome.recorded ? 'ATTEMPTED' : 'ATTEMPTED_UNRECORDED',
      outcomes: { internal: outcome.outcome.status === NOTIFICATION_OUTCOMES.SENT ? 'SENT' : `FAILED:${outcome.outcome.errorCode}` },
    });
  }

  return { now, send, scanned: rows.length, limitReached: rows.length === limit, categories, due, results, items };
}

export { CHANNEL_CATEGORIES };
