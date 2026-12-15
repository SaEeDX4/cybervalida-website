import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router';
import PublicLayout from '../layouts/PublicLayout.jsx';
import ApplyLayout from '../layouts/ApplyLayout.jsx';
import RouteChangeHandler from './RouteChangeHandler.jsx';
import AnalyticsBeacon from '../features/analytics/AnalyticsBeacon.jsx';
import VitalsReporter from '../features/analytics/VitalsReporter.jsx';
import { ROUTES } from './paths.js';
import {
  loadAdminApp,
  loadAboutPage,
  loadApplyPage,
  loadCareersPage,
  loadContactPage,
  loadDisclosurePage,
  loadHomePage,
  loadHowWeBuildPage,
  loadIncidentPage,
  loadJobDetailPage,
  loadLegalPage,
  loadNotFoundPage,
  loadPrivacyPage,
  loadProductDetailPage,
  loadProductsPage,
  loadServiceDetailPage,
  loadServicesPage,
} from './routeChunks.js';

/*
 * E2 — the Recruitment Admin is a separate, lazily loaded application under
 * /admin (OD-2026-11-21-01). Public visitors never download it; its code is
 * fetched only when an /admin URL is opened.
 */
const AdminApp = lazy(loadAdminApp);
export const ADMIN_ROUTE = '/admin/*';

/*
 * Proposal 1 (P-17) — the Services pages are the first public routes added
 * since the single-bundle decision below, and they follow the route-
 * splitting rule that decision anticipated: NEW public pages are lazy-
 * loaded, so a visitor who never opens the client path never downloads it.
 * The fallback is the same status pattern the Admin route uses. (The six
 * original public routes stayed eager under that decision at the time;
 * Phase 4 Step 1 brought them onto the same rule — see the Phase 4 note
 * at the lazy declarations below.)
 */
const ServicesPage = lazy(loadServicesPage);
const ServiceDetailPage = lazy(loadServiceDetailPage);

/*
 * Proposal 4 (roadmap item B1) — the Products pages follow the same P-17
 * rule: lazy-loaded, so a visitor who never opens the products path never
 * downloads it.
 */
const ProductsPage = lazy(loadProductsPage);
const ProductDetailPage = lazy(loadProductDetailPage);

/*
 * Proposal 5 (roadmap item C2) — the "How we build" page follows the same
 * P-17 rule: lazy-loaded, so a visitor who never opens the standard never
 * downloads it.
 */
const HowWeBuildPage = lazy(loadHowWeBuildPage);

/*
 * Proposal 6 (roadmap item C1) — the Disclosure page follows the same
 * P-17 rule: lazy-loaded, so a visitor who never opens the disclosure
 * route never downloads it.
 */
const DisclosurePage = lazy(loadDisclosurePage);

/*
 * Phase 4 Step 6 (GA-1) — the incident route follows the same P-17
 * rule: lazy-loaded, so a visitor who never opens it never downloads
 * it. The emergency door and this route ship in the same landing item.
 */
const IncidentPage = lazy(loadIncidentPage);

/*
 * Phase 4 Step 1 (PERF-07 build half) — the original public routes join
 * the same rule. A6's single-bundle decision (see the note in the
 * AppRoutes comment) was taken when the whole application was one small
 * bundle; the Phase 2 system budgets PER ROUTE (220 KiB gz entry, §5),
 * which is only measurable — and only honest — when routes ship as
 * chunks. Every public page is therefore lazy-loaded through the same
 * lazyPage() boundary, and the budget script reports both bases
 * (raw + gzip) per route.
 *
 * PERF-07 (2026-12-15): the lazy factories are the shared loaders in
 * ./routeChunks.js, and main.jsx pre-issues the initial route's loader
 * before the first render, so the initial chunk downloads in parallel
 * with the shell mount instead of starting after it. The split itself
 * is unchanged — same chunks, same boundaries, earlier start.
 */
const HomePage = lazy(loadHomePage);
const AboutPage = lazy(loadAboutPage);
const CareersPage = lazy(loadCareersPage);
const JobDetailPage = lazy(loadJobDetailPage);
const ApplyPage = lazy(loadApplyPage);
const PrivacyPage = lazy(loadPrivacyPage);
const LegalPage = lazy(loadLegalPage);
const ContactPage = lazy(loadContactPage);
const NotFoundPage = lazy(loadNotFoundPage);

function lazyPage(Page, { holdFooter = false } = {}) {
  return (
    <Suspense
      fallback={
        /* The fallback carries the data-content-pending marker ONLY on the
           routes whose page asserts that same marker itself when its chunk
           lands (Job Detail, Apply — the two pages with a data-pending
           loading state). On those routes the layouts' F4 rule then holds
           the footer unpainted from the shell's first commit, instead of
           painting it, hiding it when the chunk lands, and returning it
           when the data arrives: a visible->hidden->visible double flip
           the C5-14 motion observation reads as a repeated visibility
           cascade (18 frames against a 6-level nesting bound). Every other
           route is single-stage — the chunk lands and the content renders,
           nothing ever asserts pending, the footer never flips — so its
           fallback must NOT hold the footer: the shell's landmarks are
           present from the first render (the AppRouter landmark test pins
           exactly that), and a hold there would remove contentinfo from
           the accessibility tree for the whole chunk load for no benefit. */
        <div
          className="route-loading"
          {...(holdFooter ? { 'data-content-pending': '' } : {})}
        >
          <p role="status">Loading page…</p>
        </div>
      }
    >
      <Page />
    </Suspense>
  );
}

/**
 * Application routes — Doc 08 sections 15-16, Doc 04 section 6.
 *
 * Two shells, matching the Doc 08 route hierarchy:
 *
 *   PublicLayout — Home, About, Services, Service Detail, Products,
 *                  Product Detail, Careers, Job Detail, Privacy, Legal,
 *                  Contact, 404
 *   ApplyLayout  — Apply only
 *
 * Apply gets its own simplified shell (Doc 08 section 23) so a candidate
 * completing an application is not offered the marketing navigation. Every
 * other route shares PublicLayout, so that shell is still defined once.
 *
 * The catch-all renders NotFoundPage inside PublicLayout, which is what makes
 * an unknown URL a branded, navigable experience rather than a blank screen
 * (Doc 04 section 43). React Router ranks routes by specificity, so
 * /careers/:jobSlug/apply resolves to the ApplyLayout route and never falls
 * through to the catch-all.
 *
 * BrowserRouter is used rather than a hash router so the canonical URL style
 * in Doc 04 section 47 is real. Doc 04 sections 44-45 require direct entry and
 * refresh to resolve correctly; in development Vite already serves the SPA
 * fallback, and production hosting fallback is finalised in Release C
 * (Doc 18 section 58).
 *
 * The original routes were NOT lazy-loaded under A6: it measured the
 * real production build against the Doc 16 budgets (the whole
 * application was 105.4 KiB of compressed JS against a PERF-009 budget
 * of 220 KiB) and deliberately kept a single bundle. Phase 4 Step 1
 * supersedes that posture (PERF-07 build half): the v2 budgets are per
 * route, so every public route now ships as its own chunk through the
 * lazyPage() boundary below — see the Phase 4 note at the lazy
 * declarations.
 *
 * `basename` is intentionally omitted: the site is served from the domain
 * root, which is the canonical URL style.
 */
export function AppRoutes() {
  /*
   * P8 Route Veil (Phase 2 §8.3, Phase 4 Step 2): the Routes render a
   * DISPLAYED location that lags the real one by exactly one view
   * transition. On navigation, when the View Transitions API exists and
   * reduced motion is off, the displayed location swaps inside
   * startViewTransition so the browser crossfades the main content
   * (base.css: the main pair runs 240ms, old fades, new fades + rises
   * 8px; the root pair is silenced so header/footer never flash).
   * Otherwise the swap is instant — the API does not self-gate on
   * reduced motion, so the gate is here in code, and the §11.5 pin in
   * qualityGuards names it. The beacons keep reading the REAL location
   * above this lag, unchanged. The route-change handler is handed the
   * DISPLAYED location below: its scroll and focus act on the displayed
   * DOM, and following the real location focused the outgoing page's
   * <main> a commit before the swap unmounted it (Step 2 fix — the
   * ApplyLayout boundary failures; see RouteChangeHandler).
   */
  const location = useLocation();
  const [displayLocation, setDisplayLocation] = useState(location);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      setDisplayLocation(location);
      return;
    }
    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof document.startViewTransition === 'function' && !reduced) {
      document.startViewTransition(() => {
        flushSync(() => setDisplayLocation(location));
      });
    } else {
      setDisplayLocation(location);
    }
  }, [location]);

  return (
    <>
      {/*
        ONE route-change handler for the whole application, mounted above both
        layouts rather than inside each.

        The handler skips its first render so it never steals focus on initial
        page load. When it lived inside each layout, navigating between layouts
        (Job Detail -> Apply, Apply -> Careers) unmounted one instance and
        mounted a fresh one — which treated the navigation as a first render and
        did nothing. The clicked link then unmounted with the old layout and
        focus fell to <body>. A single instance keeps its first-render guard
        across layout switches, so every navigation is handled the same way.
      */}
      <RouteChangeHandler location={displayLocation} />
      {/*
        D3 — the measurement beacon, mounted beside the route-change handler
        for the same reason: one instance above both layouts, so every
        navigation is counted the same way. It renders nothing; what it
        sends, and what it never sends, is stated in the measurement
        feature's own module comments.
      */}
      <AnalyticsBeacon />
      {/* Phase 4 Step 0.3 — the Web-Vitals reporter, mounted with the
          beacon for the same reason: one instance above both layouts. */}
      <VitalsReporter />
      <Routes location={displayLocation}>
      <Route element={<PublicLayout />}>
        <Route path={ROUTES.HOME} element={lazyPage(HomePage)} />
        <Route path={ROUTES.ABOUT} element={lazyPage(AboutPage)} />
        <Route path={ROUTES.SERVICES} element={lazyPage(ServicesPage)} />
        <Route path={ROUTES.SERVICE_DETAIL} element={lazyPage(ServiceDetailPage)} />
        <Route path={ROUTES.PRODUCTS} element={lazyPage(ProductsPage)} />
        <Route path={ROUTES.PRODUCT_DETAIL} element={lazyPage(ProductDetailPage)} />
        <Route path={ROUTES.HOW_WE_BUILD} element={lazyPage(HowWeBuildPage)} />
        <Route path={ROUTES.DISCLOSURE} element={lazyPage(DisclosurePage)} />
        <Route path={ROUTES.UNDER_ATTACK} element={lazyPage(IncidentPage)} />
        <Route path={ROUTES.CAREERS} element={lazyPage(CareersPage)} />
        <Route path={ROUTES.JOB_DETAIL} element={lazyPage(JobDetailPage, { holdFooter: true })} />
        <Route path={ROUTES.PRIVACY} element={lazyPage(PrivacyPage)} />
        <Route path={ROUTES.LEGAL} element={lazyPage(LegalPage)} />
        <Route path={ROUTES.CONTACT} element={lazyPage(ContactPage)} />
        <Route path={ROUTES.NOT_FOUND} element={lazyPage(NotFoundPage)} />
      </Route>

      <Route element={<ApplyLayout />}>
        <Route path={ROUTES.APPLY} element={lazyPage(ApplyPage, { holdFooter: true })} />
      </Route>

      <Route
        path={ADMIN_ROUTE}
        element={
          <Suspense fallback={<p role="status">Loading Valida Admin…</p>}>
            <AdminApp />
          </Suspense>
        }
      />
      </Routes>
    </>
  );
}

/**
 * Router host. Separated from AppRoutes so tests can mount the same route
 * table inside a MemoryRouter at any starting URL.
 */
export default function AppRouter() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
