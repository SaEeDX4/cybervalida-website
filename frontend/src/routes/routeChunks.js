import { ROUTES } from './paths.js';

/*
 * Route chunk loaders (PERF-07, 2026-12-15).
 *
 * Every public page ships as its own chunk through React.lazy (the
 * P-17 rule; see AppRouter.jsx). Until now the chunk fetch for the
 * INITIAL route could not start until the entry bundle had downloaded,
 * executed, mounted the shell and matched the route — the lazy factory
 * is only invoked at that first render. On the throttled profile that
 * serialized the whole page-chunk sub-graph behind the shell render:
 * the deployed PERF-07 measurement's critical path ran entry → shell →
 * chunks → page paint, with the chunks starting ~0.5 s after the entry
 * finished and the hero painting only when the last of them landed.
 *
 * The loaders below are the single definition of each route's dynamic
 * import: AppRouter passes them to lazy(), and main.jsx pre-issues the
 * initial route's loader before the first render (preloadInitialRouteChunk),
 * so the initial chunk and its dependency chunks download in parallel
 * with the shell's mount instead of after it. A dynamic import is
 * fetched once per module — when lazy() later invokes the same loader,
 * the module is already there. Nothing about what ships per route
 * changes: the same chunks, the same split, only the start time moves.
 * A visitor who navigates elsewhere afterwards is unaffected; a chunk
 * pre-issued for the initial URL is exactly the chunk that URL's route
 * would have fetched at render.
 */
export const loadAdminApp = () => import('../admin/AdminApp.jsx');
export const loadServicesPage = () => import('../pages/ServicesPage.jsx');
export const loadServiceDetailPage = () => import('../pages/ServiceDetailPage.jsx');
export const loadProductsPage = () => import('../pages/ProductsPage.jsx');
export const loadProductDetailPage = () => import('../pages/ProductDetailPage.jsx');
export const loadHowWeBuildPage = () => import('../pages/HowWeBuildPage.jsx');
export const loadDisclosurePage = () => import('../pages/DisclosurePage.jsx');
export const loadIncidentPage = () => import('../pages/IncidentPage.jsx');
export const loadHomePage = () => import('../pages/HomePage.jsx');
export const loadAboutPage = () => import('../pages/AboutPage.jsx');
export const loadCareersPage = () => import('../pages/CareersPage.jsx');
export const loadJobDetailPage = () => import('../pages/JobDetailPage.jsx');
export const loadApplyPage = () => import('../pages/ApplyPage.jsx');
export const loadPrivacyPage = () => import('../pages/PrivacyPage.jsx');
export const loadLegalPage = () => import('../pages/LegalPage.jsx');
export const loadContactPage = () => import('../pages/ContactPage.jsx');
export const loadNotFoundPage = () => import('../pages/NotFoundPage.jsx');

const STATIC_LOADERS = new Map([
  [ROUTES.HOME, loadHomePage],
  [ROUTES.ABOUT, loadAboutPage],
  [ROUTES.SERVICES, loadServicesPage],
  [ROUTES.PRODUCTS, loadProductsPage],
  [ROUTES.HOW_WE_BUILD, loadHowWeBuildPage],
  [ROUTES.DISCLOSURE, loadDisclosurePage],
  [ROUTES.UNDER_ATTACK, loadIncidentPage],
  [ROUTES.CAREERS, loadCareersPage],
  [ROUTES.PRIVACY, loadPrivacyPage],
  [ROUTES.LEGAL, loadLegalPage],
  [ROUTES.CONTACT, loadContactPage],
]);

/**
 * The chunk loader for a URL pathname, mirroring the route table in
 * AppRouter.jsx (React Router ranks by specificity the same way:
 * static paths first, then the parameterised patterns, then the
 * catch-all). Returns the NotFound loader for anything unmatched —
 * that is the chunk the catch-all route renders.
 */
export function routeChunkLoader(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const staticLoader = STATIC_LOADERS.get(path);
  if (staticLoader) return staticLoader;
  if (path === '/admin' || path.startsWith('/admin/')) return loadAdminApp;
  if (/^\/careers\/[^/]+\/apply$/.test(path)) return loadApplyPage;
  if (/^\/careers\/[^/]+$/.test(path)) return loadJobDetailPage;
  if (/^\/services\/[^/]+$/.test(path)) return loadServiceDetailPage;
  if (/^\/products\/[^/]+$/.test(path)) return loadProductDetailPage;
  return loadNotFoundPage;
}

/**
 * Pre-issue the initial route's chunk fetch. Called once by main.jsx
 * before the first render. Never throws and never blocks: a failed
 * pre-issue leaves lazy() to fetch at render exactly as before (its
 * own later import() call is a separate call), so the guard only ever
 * swallows the duplicate reference held here.
 */
export function preloadInitialRouteChunk(pathname) {
  try {
    const pending = routeChunkLoader(pathname)();
    if (pending && typeof pending.catch === 'function') pending.catch(() => {});
  } catch {
    /* the pre-issue is an optimisation only — bootstrap must not feel it */
  }
}
