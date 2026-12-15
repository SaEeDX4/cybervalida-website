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
import { HOW_WE_BUILD_META } from "../../pages/HowWeBuildPage.content.js";
import { ROUTES } from "../../routes/paths.js";

export const HOW_WE_BUILD_HEAD = Object.freeze({ ...HOW_WE_BUILD_META, path: ROUTES.HOW_WE_BUILD });
