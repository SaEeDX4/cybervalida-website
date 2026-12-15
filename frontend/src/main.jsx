import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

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
// Grotesk 400/500 are deferred until after the first render (below). The
// one preloaded face is Space Grotesk 600: it sets the hero headline, the
// largest above-the-fold text, and preloading it keeps the display swap
// out of the LCP window. The preload is declared STATICALLY in the built
// index.html by the valida-font-preload Vite plugin (Fix Pass 1,
// PERF-04): a runtime-injected preload starts only after this bundle
// executes, which spent most of its value before it began.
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

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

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
