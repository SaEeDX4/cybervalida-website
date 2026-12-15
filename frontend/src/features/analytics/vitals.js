import { BREAKPOINTS } from '../../styles/breakpoints.js';
import { pageviewRouteForPathname, trackJourneyEvent, vitalsRoute } from './beacon.js';

/*
 * First-party Web-Vitals collection (Phase 1 §4.5, Phase 4 Step 0.3) —
 * hand-rolled on PerformanceObserver, deliberately no dependency: the
 * three metrics the plan names, each reduced on the visitor's device to
 * web.dev's rating bucket and sent through the beacon's allowlist as
 * "<page>|<form factor>|<rating>". A raw timing never leaves the device,
 * no identifier exists to send, and the beacon's Do Not Track / Global
 * Privacy Control opt-out applies to these events exactly as to the rest.
 *
 * Thresholds are web.dev's: LCP good ≤ 2.5 s, needs-improvement ≤ 4 s;
 * INP good ≤ 200 ms, needs-improvement ≤ 500 ms; CLS good ≤ 0.1,
 * needs-improvement ≤ 0.25. INP here is the standard field approximation
 * from event timing: the slowest interaction latency observed (entries
 * grouped by interaction id), which is what the rating describes.
 */

const THRESHOLDS = Object.freeze({
  vitals_lcp: [2500, 4000],
  vitals_inp: [200, 500],
  vitals_cls: [0.1, 0.25],
});

/** The rating bucket for one metric value, or null for no measurement. */
export function ratingFor(event, value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return null;
  const [good, needsImprovement] = THRESHOLDS[event] ?? [];
  if (good === undefined) return null;
  if (value <= good) return 'good';
  if (value <= needsImprovement) return 'needs-improvement';
  return 'poor';
}

/** The form factor segment: a coarse-pointer / narrow viewport is mobile.
 *  "Narrow" is the frozen large breakpoint (styles/breakpoints.js) —
 *  the literal it replaced duplicated that constant (CR-F-002). */
export function formFactorFor(win = globalThis) {
  const narrow = typeof win?.innerWidth === 'number' && win.innerWidth < BREAKPOINTS.large;
  const coarse = typeof win?.matchMedia === 'function' && win.matchMedia('(pointer: coarse)').matches;
  return narrow || coarse ? 'mobile' : 'desktop';
}

function observe(type, callback, options) {
  try {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) callback(entry);
    });
    observer.observe({ type, buffered: true, ...options });
    return observer;
  } catch {
    return null; // A browser without the entry type simply reports nothing.
  }
}

/**
 * Starts collecting on the current page and reports each observed metric
 * once, when the page is hidden or unloaded — the point at which LCP,
 * INP and CLS are final. Returns a stop function. `report` is injectable
 * for tests; by default it is the beacon's allowlist door.
 */
export function startVitalsCollection({
  pathname,
  report = trackJourneyEvent,
  win = globalThis,
} = {}) {
  const page = pageviewRouteForPathname(pathname ?? win?.location?.pathname ?? '');
  if (!page || typeof PerformanceObserver !== 'function') return () => {};

  let lcp = null;
  let cls = 0;
  let clsSeen = false;
  const interactions = new Map();
  const observers = [];

  observers.push(
    observe('largest-contentful-paint', (entry) => {
      lcp = entry.startTime;
    }),
  );
  observers.push(
    observe('layout-shift', (entry) => {
      if (!entry.hadRecentInput) {
        cls += entry.value;
        clsSeen = true;
      }
    }),
  );
  observers.push(
    observe(
      'event',
      (entry) => {
        if (!entry.interactionId) return;
        const previous = interactions.get(entry.interactionId) ?? 0;
        if (entry.duration > previous) interactions.set(entry.interactionId, entry.duration);
      },
      { durationThreshold: 16 },
    ),
  );

  let reported = false;
  const flush = () => {
    if (reported) return;
    reported = true;
    const formFactor = formFactorFor(win);
    const send = (event, value) => {
      const rating = ratingFor(event, value);
      if (rating) report(event, vitalsRoute(page, formFactor, rating));
    };
    if (lcp !== null) send('vitals_lcp', lcp);
    if (clsSeen) send('vitals_cls', cls);
    if (interactions.size > 0) send('vitals_inp', Math.max(...interactions.values()));
  };

  const onVisibilityChange = () => {
    if (win?.document?.visibilityState === 'hidden') flush();
  };
  win?.document?.addEventListener?.('visibilitychange', onVisibilityChange);
  win?.addEventListener?.('pagehide', flush);

  return () => {
    flush();
    for (const observer of observers) observer?.disconnect?.();
    win?.document?.removeEventListener?.('visibilitychange', onVisibilityChange);
    win?.removeEventListener?.('pagehide', flush);
  };
}
