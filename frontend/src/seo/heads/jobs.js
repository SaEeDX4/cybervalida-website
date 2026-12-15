/**
 * Per-page head modules (PERF-07, 2026-12-15). Until now every page
 * imported its head from the single seo/routeHeads.js table, which
 * statically imports EVERY page's content module — so the bundler
 * placed all routes' content data in one shared chunk (26.2 KiB gz)
 * that every route had to download after the entry executed, at the
 * tail of the first-paint critical path. Each page now imports only
 * its own head from here; seo/routeHeads.js assembles the full table
 * from these same modules for the document server and the tests, so
 * the values still have exactly one source.
 */
import { jobDetailDescription, jobDetailTitle } from "../../pages/JobDetailPage.content.js";
import { applyTitle } from "../../pages/ApplyPage.content.js";
import { isJobClosed, isJobOpen } from "../../features/jobs/utils/formatJob.js";
import { jobRoute } from "../../routes/paths.js";
import { ROBOTS } from "../head.js";

/** Job Detail while the Job loads (client only; unchanged from C2). */
export const JOB_LOADING_HEAD = Object.freeze({ title: "Careers at Valida" });

/** Job Detail when the Jobs API failed or answered malformed data — not a 404 (Doc 16 section 259). */
export const JOB_ERROR_HEAD = Object.freeze({ title: "Careers at Valida", robots: ROBOTS.NOINDEX_FOLLOW });

/**
 * Job Detail for a public Job.
 *   OPEN    indexable, self-canonical; JobPosting when its inputs exist
 *           (Doc 16 sections 124-136; withheld today, see src/seo/jobPosting.js).
 *   CLOSED  visible at its stable URL, "noindex, follow", no JobPosting
 *           (sections 121-123, 140).
 */
export function jobDetailHead(job) {
  const base = {
    title: jobDetailTitle(job.title),
    description: jobDetailDescription(job.title),
    path: jobRoute(job.slug),
  };
  if (isJobOpen(job)) return { ...base, jobPosting: job };
  if (isJobClosed(job)) return { ...base, robots: ROBOTS.NOINDEX_FOLLOW };
  return { ...base, robots: ROBOTS.NOINDEX_FOLLOW };
}

/** Apply: always "noindex, follow" (Doc 16 section 79, SEO-017) and never JobPosting (section 125). */
export const APPLY_PENDING_HEAD = Object.freeze({ title: "Apply | Valida", robots: ROBOTS.NOINDEX_FOLLOW });

export function applyHead(job) {
  return { title: applyTitle(job.title), robots: ROBOTS.NOINDEX_FOLLOW };
}
