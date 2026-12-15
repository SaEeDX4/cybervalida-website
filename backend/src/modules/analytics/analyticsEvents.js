/**
 * The measurement allowlist — roadmap item D3 (Option B: first-party,
 * cookie-less, aggregate-at-write; design in the D3 audit & options paper).
 *
 * This module is the whole contract between the site's beacon and the API,
 * stated once, on the server side, where it cannot be widened by a client:
 *
 *   - the event names in ANALYTICS_EVENTS, no others;
 *   - for each event, exactly the routes that event may carry;
 *   - a payload of exactly two string fields, `event` and `route`.
 *
 * The original three events (pageview, the mailto click, the outbound
 * product click) are unchanged — the UI/UX upgrade programme's Step 0
 * extension (Phase 1 §4.5) adds the journey's conversion points and the
 * Web-Vitals ratings alongside them, inside the same shape: a service CTA
 * click carries its service page, an enquiry start/submit carries the
 * Contact page, the emergency door carries the page it was clicked from,
 * a How We Build referral carries its placement (nav / home-band /
 * service-link), and a vital carries its page, form factor and rating
 * bucket in the route field. No event gains a third field, so the payload
 * still has no room for a value finer than a bucket, a timestamp finer
 * than the day, or anything about the visitor.
 *
 * Anything outside this shape is dropped by the endpoint — not stored, not
 * counted, not answered with an error that would teach a prober the rules.
 * The route shapes mirror the public route table (frontend routes/paths.js):
 * the static routes by name, and the three slug routes by shape. A slug is
 * validated by SHAPE only (lowercase, hyphenated, bounded) — the counter
 * never looks a slug up, so a well-shaped slug for a page that does not
 * exist can be counted but never mistaken for stored visitor data: a route
 * is a public fact about the site, not a fact about the visitor.
 *
 * What is deliberately NOT here: no field for a visitor address, a user
 * agent, a referrer, a timestamp finer than the day, or any identifier.
 * The payload cannot carry them because the shape has no room for them.
 */

export const ANALYTICS_EVENTS = Object.freeze([
  'pageview',
  'enquiry_mailto_click',
  'product_outbound_click',
  // Phase 4 Step 0 extension (Phase 1 §4.5) — the journey's conversion
  // points, added before the first redesigned page so the baseline
  // precedes the change. The three names above are never renamed or
  // reset: analytics continuity is a programme rule.
  'service_cta_click',
  'product_cta_click',
  'enquiry_start',
  'enquiry_submit',
  'emergency_door_click',
  'how_we_build_referral',
  'vitals_lcp',
  'vitals_inp',
  'vitals_cls',
]);

/** The pageview routes stated exactly — the public static route table. */
export const STATIC_PAGEVIEW_ROUTES = Object.freeze([
  '/',
  '/about',
  '/services',
  '/products',
  '/careers',
  '/contact',
  '/privacy',
  '/legal',
  '/how-we-build',
  '/disclosure',
  '/under-attack',
]);

/**
 * The one page the enquiry step (funnel step 1.4) can happen on: the mailto
 * link lives in the Contact page's General Enquiries section, so the event
 * carries that page as its route.
 */
export const ENQUIRY_MAILTO_ROUTE = '/contact';

/**
 * The product click-through step (funnel step 2.3) carries its TARGET, never
 * a full external URL: the detail page's outbound links are exactly
 * eagergo.com (twice) and eagergo.com/privacy (once), a set the Products
 * page's own tests pin.
 */
export const PRODUCT_OUTBOUND_ROUTES = Object.freeze(['eagergo.com', 'eagergo.com/privacy']);

const MAX_ROUTE_LENGTH = 128;

/** A public slug: lowercase words joined by single hyphens, bounded. */
const SLUG_PATTERN = '[a-z0-9]+(?:-[a-z0-9]+)*';
const SLUG_ROUTE_PATTERNS = Object.freeze([
  new RegExp(`^/services/${SLUG_PATTERN}$`),
  new RegExp(`^/products/${SLUG_PATTERN}$`),
  new RegExp(`^/careers/${SLUG_PATTERN}$`),
  new RegExp(`^/careers/${SLUG_PATTERN}/apply$`),
]);

/** True when `route` is a page the beacon may report a view of. */
export function isPageviewRoute(route) {
  if (typeof route !== 'string' || route.length === 0 || route.length > MAX_ROUTE_LENGTH) return false;
  if (STATIC_PAGEVIEW_ROUTES.includes(route)) return true;
  return SLUG_ROUTE_PATTERNS.some((pattern) => pattern.test(route));
}

const ROUTE_VALIDATORS = Object.freeze({
  pageview: isPageviewRoute,
  enquiry_mailto_click: (route) => route === ENQUIRY_MAILTO_ROUTE,
  product_outbound_click: (route) => PRODUCT_OUTBOUND_ROUTES.includes(route),
  // A service CTA click happens on that service's detail page (its closing
  // band) — the route is the service page itself, slug-shaped as the
  // pageview validator checks, restricted to the services tree.
  service_cta_click: (route) =>
    typeof route === 'string' && new RegExp(`^/services/${SLUG_PATTERN}$`).test(route),
  // An internal Products click: the index or one product detail page.
  product_cta_click: (route) =>
    route === '/products' ||
    (typeof route === 'string' && new RegExp(`^/products/${SLUG_PATTERN}$`).test(route)),
  // The enquiry form lives on Contact; both funnel events carry that page.
  enquiry_start: (route) => route === ENQUIRY_MAILTO_ROUTE,
  enquiry_submit: (route) => route === ENQUIRY_MAILTO_ROUTE,
  // The emergency door is global chrome: the route is the page the visitor
  // clicked it from — any page a pageview may carry.
  emergency_door_click: isPageviewRoute,
  // A referral to the standard, counted by placement rather than by page:
  // the primary nav, the Home standard band, or a service page's clause
  // link. Exactly these three sources exist (Phase 1 §3.4).
  how_we_build_referral: (route) => HOW_WE_BUILD_REFERRAL_SOURCES.includes(route),
  // Web Vitals: the route carries the page, the form factor and the
  // rating bucket — "<page>|<mobile|desktop>|<good|needs-improvement|poor>".
  // Buckets, never raw timings: the aggregate histogram is the field
  // evidence (PERF-03), and a raw timing series is more than the design
  // needs or the privacy posture allows.
  vitals_lcp: isVitalsRoute,
  vitals_inp: isVitalsRoute,
  vitals_cls: isVitalsRoute,
});

/** The three placements a How We Build referral can come from. */
export const HOW_WE_BUILD_REFERRAL_SOURCES = Object.freeze(['nav', 'home-band', 'service-link']);

/** The form factors a vital is reported for, kept separate by design. */
export const VITALS_FORM_FACTORS = Object.freeze(['mobile', 'desktop']);

/** The web-vitals rating buckets (web.dev thresholds, applied client-side). */
export const VITALS_RATINGS = Object.freeze(['good', 'needs-improvement', 'poor']);

/** True when `route` is a well-formed vitals route for a public page. */
export function isVitalsRoute(route) {
  if (typeof route !== 'string' || route.length === 0 || route.length > MAX_ROUTE_LENGTH) return false;
  const parts = route.split('|');
  if (parts.length !== 3) return false;
  const [page, formFactor, rating] = parts;
  return isPageviewRoute(page) && VITALS_FORM_FACTORS.includes(formFactor) && VITALS_RATINGS.includes(rating);
}

/**
 * Validates one decoded beacon payload. Returns the { event, route } pair
 * to count, or null when the payload is outside the allowlist and must be
 * dropped. Strict about shape: a non-object, an array, a missing field, an
 * extra field, a non-string value or an unknown event/route all drop.
 */
export function validateAnalyticsPayload(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const keys = Object.keys(value);
  if (keys.length !== 2 || !Object.hasOwn(value, 'event') || !Object.hasOwn(value, 'route')) return null;
  const { event, route } = value;
  if (typeof event !== 'string' || typeof route !== 'string') return null;
  const validateRoute = ROUTE_VALIDATORS[event];
  if (!validateRoute || !validateRoute(route)) return null;
  return { event, route };
}
