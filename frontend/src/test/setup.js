import { afterEach } from 'vitest';
import { cleanup, configure } from '@testing-library/react';

/*
 * HARNESS-FIX (Phase 4, 2026-12-14) — the ONE central async-wait budget.
 *
 * Every findBy* / waitFor in the suite inherits this timeout. The library
 * default (1000ms) is a wall-clock budget for lazy route chunks whose
 * transform + render, on the CPU-constrained build VM (1.5-core quota,
 * worker count capped in vitest.config.js), legitimately takes longer
 * under full-suite load — the parallel-load timing-flake class. 10s was
 * the value Steps 1-8 builders converged on piecemeal as per-test
 * `{ timeout: 10000 }` options, and this fix's first iteration set the
 * central budget there; a proof run under load average ~18 (three
 * parallel build streams on the same VM) still saw one chunk arrival
 * exceed 10s, so the central budget is 20s. It lives here only, the local
 * per-test options are removed, and no test file may reintroduce one.
 * This changes how long a wait may take, never what is asserted.
 */
configure({ asyncUtilTimeout: 20_000 });

/**
 * Shared test setup.
 *
 * jsdom does not implement matchMedia. Components that read a media query
 * (usePrefersReducedMotion) need it, so a controllable stub is installed here
 * and defaults to "no preference". Individual tests override it via
 * setReducedMotion() below.
 */
export function setReducedMotion(matches) {
  window.matchMedia = (query) => ({
    matches: query.includes('prefers-reduced-motion') ? matches : false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  });
}

/*
 * C4: the server and pure-SEO suites run in the node environment, where there
 * is no window and nothing to render or clean up.
 */
if (typeof window !== 'undefined') {
  setReducedMotion(false);

  /*
   * jsdom does not implement scrollIntoView (it has no layout), which
   * Contact's A-05 summary landing calls after moving focus. Stub it
   * so unit tests can run the interaction; the landing geometry itself
   * is proven by the browser settle probe, not by jsdom.
   */
  if (typeof Element !== 'undefined' && typeof Element.prototype.scrollIntoView !== 'function') {
    Element.prototype.scrollIntoView = () => {};
  }

  afterEach(() => {
    cleanup();
    setReducedMotion(false);
  });
}
