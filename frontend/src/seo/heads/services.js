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
import { SERVICES_META, serviceDescription, serviceTitle } from "../../pages/ServicesPage.content.js";
import { ROUTES, serviceRoute } from "../../routes/paths.js";

export const SERVICES_HEAD = Object.freeze({ ...SERVICES_META, path: ROUTES.SERVICES });

/**
 * Service Detail heads (Proposal 1). The seven areas are fixed content, not
 * API data, so each is indexable and self-canonical like a static route; an
 * unknown slug is not a service and gets no head here — the document server
 * answers it with NOT_FOUND_HEAD, and the page renders the 404 state.
 */
export function serviceDetailHead(service) {
  return Object.freeze({
    title: serviceTitle(service),
    description: serviceDescription(service),
    path: serviceRoute(service.slug),
  });
}
