import { SERVICES } from '../pages/ServicesPage.content.js';
import { PRODUCTS } from '../pages/ProductsPage.content.js';
import { ROUTES, productRoute, serviceRoute } from '../routes/paths.js';
import { HOME_HEAD } from './heads/home.js';
import { ABOUT_HEAD } from './heads/about.js';
import { SERVICES_HEAD, serviceDetailHead } from './heads/services.js';
import { PRODUCTS_HEAD, productDetailHead } from './heads/products.js';
import { HOW_WE_BUILD_HEAD } from './heads/howWeBuild.js';
import { DISCLOSURE_HEAD } from './heads/disclosure.js';
import { UNDER_ATTACK_HEAD } from './heads/incident.js';
import { CAREERS_HEAD } from './heads/careers.js';
import { PRIVACY_HEAD } from './heads/privacy.js';
import { LEGAL_HEAD } from './heads/legal.js';
import { CONTACT_HEAD } from './heads/contact.js';

export { NOT_FOUND_HEAD, ADMIN_HEAD } from './heads/common.js';
export { JOB_LOADING_HEAD, JOB_ERROR_HEAD, jobDetailHead, APPLY_PENDING_HEAD, applyHead } from './heads/jobs.js';
export { serviceDetailHead, productDetailHead };

/**
 * What each public route — in each of its states — says about itself in the
 * <head> (C4). The pages render these through PageMeta; the document server
 * renders the same objects into the initial HTML. One table, so the two can
 * only agree.
 *
 * Every title and description is the Document 06 copy already used since
 * A4/A5 (the *.content.js modules); nothing new is written here.
 *
 * Title patterns: Document 06 (sections 11, 54, 77, 94, 109, 155, 170, 179) is
 * the single authority for every page title. The different title strings of
 * Document 16 sections 85-86 are superseded by owner decision OD-2026-11-09-01
 * (docs/review/OWNER_DECISION_2026-11-09-01_C4_RECRUITMENT_ORIGIN_TITLES_SOCIAL.md);
 * the other Document 16 SEO requirements still apply.
 *
 * PERF-07 (2026-12-15): the individual heads live in ./heads/, one module
 * per page, and this table is assembled from them. Pages import their own
 * head from ./heads/ directly, so a lazy page no longer pulls every other
 * route's content data into its load through this module (the bundler had
 * placed all of it in one shared chunk on the first-paint critical path).
 * This module remains the full-table source for the document server and
 * the tests; the values are the same objects either way.
 */

/** The indexable static routes (Doc 16 section 78; Contact: owner approval A-4, 2026-11-24; Services: Proposal 1, owner approval 2026-12-02; Products: Proposal 4, owner approval 2026-12-06; How We Build: Proposal 5, roadmap item C2, 2026-12-06; Disclosure: Proposal 6, roadmap item C1, 2026-12-06; Under Attack: Phase 4 Step 6, GA-1 gate approval 2026-12-14). */
export const STATIC_HEADS = Object.freeze({
  HOME: HOME_HEAD,
  ABOUT: ABOUT_HEAD,
  SERVICES: SERVICES_HEAD,
  PRODUCTS: PRODUCTS_HEAD,
  HOW_WE_BUILD: HOW_WE_BUILD_HEAD,
  DISCLOSURE: DISCLOSURE_HEAD,
  UNDER_ATTACK: UNDER_ATTACK_HEAD,
  CAREERS: CAREERS_HEAD,
  PRIVACY: PRIVACY_HEAD,
  LEGAL: LEGAL_HEAD,
  CONTACT: CONTACT_HEAD,
});

export const STATIC_HEAD_BY_PATH = Object.freeze({
  [ROUTES.HOME]: STATIC_HEADS.HOME,
  [ROUTES.ABOUT]: STATIC_HEADS.ABOUT,
  [ROUTES.SERVICES]: STATIC_HEADS.SERVICES,
  [ROUTES.PRODUCTS]: STATIC_HEADS.PRODUCTS,
  [ROUTES.HOW_WE_BUILD]: STATIC_HEADS.HOW_WE_BUILD,
  [ROUTES.DISCLOSURE]: STATIC_HEADS.DISCLOSURE,
  [ROUTES.UNDER_ATTACK]: STATIC_HEADS.UNDER_ATTACK,
  [ROUTES.CAREERS]: STATIC_HEADS.CAREERS,
  [ROUTES.PRIVACY]: STATIC_HEADS.PRIVACY,
  [ROUTES.LEGAL]: STATIC_HEADS.LEGAL,
  [ROUTES.CONTACT]: STATIC_HEADS.CONTACT,
});

export const SERVICE_HEAD_BY_PATH = Object.freeze(
  Object.fromEntries(SERVICES.map((service) => [serviceRoute(service.slug), serviceDetailHead(service)])),
);

export const PRODUCT_HEAD_BY_PATH = Object.freeze(
  Object.fromEntries(PRODUCTS.map((product) => [productRoute(product.slug), productDetailHead(product)])),
);
