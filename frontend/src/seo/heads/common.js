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
import { ROBOTS } from "../head.js";

/** Unknown route, and an unknown / Draft / Archived Job (Doc 16 sections 115-120). */
export const NOT_FOUND_HEAD = Object.freeze({ title: "Page Not Found | Valida", robots: ROBOTS.NOINDEX_FOLLOW });

/**
 * The Recruitment Admin application (E2; Doc 11 s254, Doc 12 s23). Never indexed and
 * never followed; robots directives are not authentication — the API enforces that.
 */
export const ADMIN_HEAD = Object.freeze({ title: "Valida Admin", robots: "noindex, nofollow" });
