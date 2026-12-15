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
import { PRODUCTS_META, productDescription, productTitle } from "../../pages/ProductsPage.content.js";
import { ROUTES, productRoute } from "../../routes/paths.js";

export const PRODUCTS_HEAD = Object.freeze({ ...PRODUCTS_META, path: ROUTES.PRODUCTS });

/**
 * Product Detail heads (Proposal 4). The products are fixed content, like
 * the services, so each listed product is indexable and self-canonical; an
 * unknown slug gets no head here — the document server answers it with
 * NOT_FOUND_HEAD, and the page renders the 404 state.
 */
export function productDetailHead(product) {
  return Object.freeze({
    title: productTitle(product),
    description: productDescription(product),
    path: productRoute(product.slug),
  });
}
