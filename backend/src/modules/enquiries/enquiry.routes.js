import { Router } from 'express';
import { enquiryRateLimit } from '../../middleware/rateLimit.js';
import { createEnquiriesController } from './enquiry.controller.js';

/**
 * Enquiry route — Phase 4 Step 3.
 *
 *   POST /api/v1/enquiries
 *
 * Mounted on the API router in app.js, so it inherits the general rate
 * limit; the route adds its own stricter limiter before anything is
 * read. Only POST is routed: a GET on this path stays the canonical
 * API 404.
 */
export function enquiriesRouter({ service, rateLimit }) {
  const router = Router();
  const controller = createEnquiriesController({ service });

  router.post('/', enquiryRateLimit(rateLimit), controller.submitEnquiry);

  return router;
}
