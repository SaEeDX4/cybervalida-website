import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';

// Self-hosted fonts (Doc 16 section 256 — self-hosting preferred; both
// families are SIL OFL-1.1). Only the weights required by Doc 03 section 24
// and Doc 08 section 44 are loaded.
// Latin subset only: the default entry points bundle cyrillic, greek and
// vietnamese as well, which shipped ~1.3 MB of unused fonts. Doc 03 section 94
// requires subsetting and the minimum necessary weights.
//
// Phase 4 Step 1 (PERF-04 build half, Phase 2 §6): the first load carries
// only what first paint needs — Inter 400/500/600 (all body text) and
// Space Grotesk 600 (the display face at its working weight). Space
// Grotesk 400/500 are deferred until after the first render (below). All
// two faces are preloaded — Inter 400 and Space Grotesk 600, the faces
// that set the LCP element on every measured route — which keeps the
// font swap out of the LCP window (PERF-07, 2026-12-15: the deployed
// measurement showed the unpreloaded Inter faces starting only at
// React's first render and ending at ~2.3–2.6 s, with LCP in their
// wake on every route; preloading all four first-load faces was
// measured and rejected — the extra preloads contend with the entry
// bundle and delay the render they were meant to speed up, and
// Inter 500/600 set no LCP element). The preloads are declared
// STATICALLY in the built index.html by the valida-font-preload Vite
// plugin (Fix Pass 1, PERF-04): a runtime-injected preload starts only
// after this bundle executes, which spent most of its value before it
// began.
import '@fontsource/space-grotesk/latin-600.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';

// Global stylesheets, in cascade order (Doc 08 sections 8 and 13).
import './styles/tokens.css';
import './styles/base.css';
import './styles/typography.css';
import './styles/utilities.css';

import App from './app/App.jsx';
import { preloadInitialRouteChunk } from './routes/routeChunks.js';
/*
 * Controlled A5 development fixtures.
 *
 * Three conditions must all hold: import.meta.env.DEV, the dev server's mode
 * (import.meta.env.MODE === 'development') AND an explicit
 * VITE_ENABLE_A5_FIXTURES opt-in. This is the ONLY place fixtures can be
 * installed — no error handler, no request failure and no query string can
 * reach it on its own.
 *
 * WHY MODE AS WELL AS DEV (C1)
 * Vite derives DEV from NODE_ENV. `vite build` with NODE_ENV=development in the
 * environment produced a development-mode bundle with DEV true, and with the
 * flag set that "production" build shipped and ran the fixtures — even with
 * the API down. `vite build` is always mode 'production' unless --mode says
 * otherwise, so the MODE check keeps the production build fixture-free.
 *
 * WHY THE CONDITION IS WRITTEN INLINE RATHER THAN CALLED
 * Vite statically replaces import.meta.env.MODE (and DEV) with literals when
 * building, so this becomes `if (... && 'production' === 'development' && ...)`
 * and the bundler eliminates the whole branch, dropping the dynamic import and
 * the fixture chunk from the bundle entirely. Calling a helper here would hide the constant behind a function
 * boundary, defeat that analysis, and ship the fixture code.
 *
 * WHY INSTALLATION IS AWAITED BEFORE RENDER
 * The dynamic import resolves asynchronously. Rendering immediately after it
 * was started created a race: React could mount, a page effect could run, and
 * the REAL service could be called before the overrides were installed —
 * making controlled browser QA non-deterministic. Awaiting the installer means
 * the first render already sees the fixture services.
 */
async function bootstrap() {
  if (import.meta.env.DEV && import.meta.env.MODE === 'development' && import.meta.env.VITE_ENABLE_A5_FIXTURES === 'true') {
    const { default: installDevFixtures } = await import('./dev/installDevFixtures.js');
    installDevFixtures();
  }

  // PERF-07 (2026-12-15): start the initial route's chunk fetch NOW,
  // before the first render, so it downloads in parallel with the
  // shell mount; React.lazy resolves from the same loader when the
  // route renders (see routes/routeChunks.js). Production only in
  // effect — in dev the modules are served unbundled and the call is
  // a no-op cost — and it can never throw (the helper guards itself).
  if (typeof window !== 'undefined') preloadInitialRouteChunk(window.location.pathname);

  const container = document.getElementById('root');
  const tree = (
    <StrictMode>
      <App />
    </StrictMode>
  );
  /*
   * PERF-07 §6 — hydration of the prerendered Home document. When the
   * document server prerendered '/' (frontend/server/renderDocument.js),
   * the root element carries the marker and Home's real markup: hydrate
   * THAT tree — the identical AppRoutes tree the server rendered — so
   * the painted content becomes interactive in place instead of being
   * discarded and re-rendered. The pre-issued chunk fetch above is
   * what lets the lazy Home boundary resolve for hydration. Every
   * other document (and a prerender marker with no content, which the
   * server never emits) takes the ordinary client render. If this
   * bundle never runs at all, the prerendered markup simply remains
   * readable static content — the page degrades to a document, not
   * to a blank shell.
   */
  if (container?.dataset.validaPrerendered === 'home' && container.childNodes.length > 0) {
    hydrateRoot(container, tree);
  } else {
    createRoot(container).render(tree);
  }

  // Deferred faces (PERF-04 build half): Space Grotesk 400/500 serve
  // sub-display settings only; loading them after the first render keeps
  // their bytes out of the first-load budget without changing any
  // rendered result — the font-display swap window has already closed
  // on the preloaded 600 by the time they arrive.
  const loadDeferredFaces = () => {
    import('@fontsource/space-grotesk/latin-400.css');
    import('@fontsource/space-grotesk/latin-500.css');
  };
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    window.requestIdleCallback(loadDeferredFaces, { timeout: 2000 });
  } else {
    setTimeout(loadDeferredFaces, 0);
  }
}

bootstrap();
