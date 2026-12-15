import { idempotencyKeyRequired, invalidIdempotencyKey } from '../../errors/AppError.js';
import { validateIdempotencyKeyHeader } from './enquiry.validation.js';

/**
 * POST /api/v1/enquiries — Phase 4 Step 3.
 *
 * HTTP only: the Idempotency-Key header and the response envelope. Every
 * business decision is the submission service's. The header is validated
 * BEFORE the body is read (the controller runs after express.json in
 * app.js, but no body field is touched before the header check, and a
 * refusal carries closeConnection so an unread remainder is never
 * processed as another request).
 */

/** The success envelope — the Application envelope's shape. Nothing internal, nothing the enquirer sent. */
export function enquiryResultEnvelope(result, requestId) {
  return {
    success: true,
    data: {
      status: result.status,
      submittedAt: new Date(result.submittedAt).toISOString(),
    },
    meta: { requestId, replayed: result.replayed === true },
  };
}

export function createEnquiriesController({ service }) {
  async function submitEnquiry(req, res, next) {
    const key = validateIdempotencyKeyHeader(req.headers['idempotency-key']);
    if (!key.ok) {
      next(key.problem === 'MISSING' ? idempotencyKeyRequired({ closeConnection: true }) : invalidIdempotencyKey({ closeConnection: true }));
      return;
    }

    let result;
    try {
      result = await service.submit({ body: req.body, idempotencyKey: key.key, requestId: req.id });
    } catch (error) {
      next(error);
      return;
    }
    res.status(result.replayed ? 200 : 201).json(enquiryResultEnvelope(result, req.id));
  }

  return { submitEnquiry };
}
