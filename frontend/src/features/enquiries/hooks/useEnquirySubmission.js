import { useCallback, useRef, useState } from 'react';
import { API_ERROR_TYPE } from '../../../services/api/apiClient.js';
import { getEnquiriesService } from '../api/enquiriesService.js';
import { createIdempotencyKey } from '../api/enquiriesApi.js';

/** Mutually exclusive submission outcomes. */
export const ENQUIRY_SUBMIT_STATUS = {
  IDLE: 'idle',
  SUBMITTING: 'submitting',
  SUCCESS: 'success',
  FIELD_ERRORS: 'fieldErrors',
  RATE_LIMITED: 'rateLimited',
  FAILED: 'failed',
};

/**
 * The forms' own field keys — the only paths a server error may attach
 * to. Step 6 adds the incident form's three fields; the server's
 * incident field names are the form's own.
 */
const DIRECT_FIELDS = new Set([
  'name',
  'email',
  'company',
  'topic',
  'message',
  'replyRoute',
  'phone',
  'noticed',
  'started',
  'systemsAffected',
]);

/**
 * Maps the server's field errors onto the form's keys (the Applications
 * mapper's rule): the server's message is a fixed string from the same
 * message deck the client uses, so it is rendered as-is; an unknown
 * path maps to nothing, and if every path is unmappable the caller
 * treats it as a plain failure, so the summary never claims a
 * highlight that does not exist.
 */
export function mapEnquiryServerErrors(fieldErrors) {
  const mapped = {};
  for (const entry of Array.isArray(fieldErrors) ? fieldErrors : []) {
    if (entry && typeof entry.field === 'string' && DIRECT_FIELDS.has(entry.field)) {
      mapped[entry.field] =
        typeof entry.message === 'string' && entry.message.trim() ? entry.message : 'This field needs to be corrected.';
    }
  }
  return mapped;
}

/**
 * Owns one logical enquiry submission.
 *
 * SUCCESS DISCIPLINE — as for Applications: SUCCESS is set in exactly
 * one place, after the service resolves. No timeout, rejection or
 * malformed response can reach it.
 *
 * IDEMPOTENCY LIFECYCLE — one logical submission, one key, held in a
 * ref; a retry after an uncertain failure reuses it (the server then
 * replays instead of duplicating); editing the form or succeeding
 * ends the logical submission.
 */
export default function useEnquirySubmission() {
  const [status, setStatus] = useState(ENQUIRY_SUBMIT_STATUS.IDLE);
  const [fieldErrors, setFieldErrors] = useState({});
  const idempotencyKeyRef = useRef(null);
  const inFlightRef = useRef(false);

  const beginNewLogicalSubmission = useCallback(() => {
    idempotencyKeyRef.current = null;
  }, []);

  const clearFieldError = useCallback((key) => {
    setFieldErrors((previous) => {
      if (!Object.hasOwn(previous, key)) return previous;
      const { [key]: _cleared, ...rest } = previous;
      return rest;
    });
  }, []);

  const submit = useCallback(async (values) => {
    if (inFlightRef.current) return { ignored: true };
    inFlightRef.current = true;

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = createIdempotencyKey();
    }

    setStatus(ENQUIRY_SUBMIT_STATUS.SUBMITTING);
    setFieldErrors({});

    try {
      const service = getEnquiriesService();
      await service.submitEnquiry(values, { idempotencyKey: idempotencyKeyRef.current });

      // The ONLY path to success.
      idempotencyKeyRef.current = null;
      setStatus(ENQUIRY_SUBMIT_STATUS.SUCCESS);
      return { success: true };
    } catch (error) {
      const code = error?.code ?? null;
      const httpStatus = error?.status ?? null;

      if (code === 'IDEMPOTENCY_KEY_REUSED') {
        // The key conflicted; a genuinely new submission needs a new
        // key. Entered data is untouched — only the key is invalidated.
        idempotencyKeyRef.current = null;
        setStatus(ENQUIRY_SUBMIT_STATUS.FAILED);
      } else if (code === 'RATE_LIMITED' || httpStatus === 429) {
        setStatus(ENQUIRY_SUBMIT_STATUS.RATE_LIMITED);
      } else if (Array.isArray(error?.fieldErrors) && error.fieldErrors.length > 0) {
        const mapped = mapEnquiryServerErrors(error.fieldErrors);
        if (Object.keys(mapped).length === 0) {
          setStatus(ENQUIRY_SUBMIT_STATUS.FAILED);
        } else {
          setFieldErrors(mapped);
          setStatus(ENQUIRY_SUBMIT_STATUS.FIELD_ERRORS);
        }
      } else if (error?.type === API_ERROR_TYPE.NETWORK) {
        setStatus(ENQUIRY_SUBMIT_STATUS.FAILED);
      } else {
        setStatus(ENQUIRY_SUBMIT_STATUS.FAILED);
      }
      return { success: false, error };
    } finally {
      inFlightRef.current = false;
    }
  }, []);

  return {
    status,
    fieldErrors,
    submit,
    beginNewLogicalSubmission,
    clearFieldError,
    isSubmitting: status === ENQUIRY_SUBMIT_STATUS.SUBMITTING,
  };
}
