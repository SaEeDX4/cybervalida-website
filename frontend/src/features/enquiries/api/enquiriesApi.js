import { apiRequest, ApiError, API_ERROR_TYPE } from '../../../services/api/apiClient.js';
import { createIdempotencyKey } from '../../applications/api/applicationsApi.js';

/**
 * Enquiries API module — Phase 4 Step 3.
 *
 * POST /api/v1/enquiries, JSON. The idempotency-key generator is the
 * Applications module's own (one generator for one key contract).
 */

export { createIdempotencyKey };

/**
 * Submits one enquiry. The caller supplies the values and the
 * Idempotency-Key: the key lifecycle is a submission-flow decision (a
 * retry of the same logical submission reuses the key), not a
 * transport detail.
 *
 * The body carries exactly the form's fields. Company is sent only
 * when given; phone only on the phone route — the server stores
 * exactly what the route uses (data minimisation, plan §7.2). The
 * honeypot field rides along under its form name, as a browser would
 * send it.
 */
export async function submitEnquiry(values, { idempotencyKey, signal } = {}) {
  // Step 6: the incident shape (topic "Incident") carries its three
  // incident fields INSTEAD of a message, and never a company — the
  // two shapes never mix, and the server refuses a body that carries
  // both (enquiry.validation.js). The general shape is unchanged.
  const isIncident = values.topic === 'Incident';
  const body = {
    name: values.name,
    email: values.email,
    topic: values.topic,
    replyRoute: values.replyRoute,
    website: values.website ?? '',
  };
  if (isIncident) {
    body.noticed = values.noticed;
    body.started = values.started;
    body.systemsAffected = values.systemsAffected;
  } else {
    body.message = values.message;
    if (typeof values.company === 'string' && values.company.trim() !== '') body.company = values.company;
  }
  if (values.replyRoute === 'phone') body.phone = values.phone;

  const result = await apiRequest('/api/v1/enquiries', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
    signal,
  });

  /*
   * The canonical success contract is checked before this resolves —
   * the Applications rule, unchanged: a bare `{ success: true }` must
   * never reach the success panel. Status RECEIVED plus a real
   * submittedAt, or it is a malformed response, not a success.
   */
  if (!isValidEnquiryResult(result.data)) {
    throw new ApiError({
      type: API_ERROR_TYPE.MALFORMED,
      message: 'The server response could not be read.',
      requestId: result.requestId ?? null,
    });
  }
  return result;
}

/** Minimum canonical enquirer-facing success payload. */
export function isValidEnquiryResult(data) {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return false;
  if (data.status !== 'RECEIVED') return false;
  if (typeof data.submittedAt !== 'string' || Number.isNaN(Date.parse(data.submittedAt))) return false;
  return true;
}
