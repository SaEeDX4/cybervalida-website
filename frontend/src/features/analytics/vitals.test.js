import { afterEach, describe, expect, it, vi } from 'vitest';
import { formFactorFor, ratingFor, startVitalsCollection } from './vitals.js';

describe('ratingFor — web.dev buckets', () => {
  it.each([
    ['vitals_lcp', 2500, 'good'],
    ['vitals_lcp', 2501, 'needs-improvement'],
    ['vitals_lcp', 4000, 'needs-improvement'],
    ['vitals_lcp', 4001, 'poor'],
    ['vitals_inp', 200, 'good'],
    ['vitals_inp', 500, 'needs-improvement'],
    ['vitals_inp', 501, 'poor'],
    ['vitals_cls', 0.1, 'good'],
    ['vitals_cls', 0.25, 'needs-improvement'],
    ['vitals_cls', 0.26, 'poor'],
  ])('%s at %s is %s', (event, value, expected) => {
    expect(ratingFor(event, value)).toBe(expected);
  });

  it('returns null for values that are not measurements', () => {
    expect(ratingFor('vitals_lcp', null)).toBeNull();
    expect(ratingFor('vitals_lcp', Number.NaN)).toBeNull();
    expect(ratingFor('vitals_lcp', -1)).toBeNull();
    expect(ratingFor('pageview', 100)).toBeNull();
  });
});

describe('formFactorFor', () => {
  it('reads a narrow viewport as mobile and a wide one as desktop', () => {
    const win = (innerWidth) => ({ innerWidth, matchMedia: () => ({ matches: false }) });
    expect(formFactorFor(win(390))).toBe('mobile');
    expect(formFactorFor(win(1440))).toBe('desktop');
  });

  it('reads a coarse pointer as mobile even on a wide viewport', () => {
    const win = { innerWidth: 1440, matchMedia: () => ({ matches: true }) };
    expect(formFactorFor(win)).toBe('mobile');
  });
});

describe('startVitalsCollection', () => {
  const observers = [];

  class FakePerformanceObserver {
    constructor(callback) {
      this.callback = callback;
      observers.push(this);
    }

    observe(options) {
      this.type = options.type;
    }

    disconnect() {}

    emit(entries) {
      this.callback({ getEntries: () => entries });
    }
  }

  const fakeWindow = () => {
    const listeners = new Map();
    return {
      innerWidth: 1440,
      matchMedia: () => ({ matches: false }),
      location: { pathname: '/' },
      document: {
        visibilityState: 'visible',
        addEventListener: (name, fn) => listeners.set(name, fn),
        removeEventListener: (name) => listeners.delete(name),
      },
      addEventListener: (name, fn) => listeners.set(name, fn),
      removeEventListener: (name) => listeners.delete(name),
      fire: (name) => listeners.get(name)?.(),
    };
  };

  afterEach(() => {
    vi.unstubAllGlobals();
    observers.length = 0;
  });

  it('reports rating buckets — never raw timings — when the page hides', () => {
    vi.stubGlobal('PerformanceObserver', FakePerformanceObserver);
    const report = vi.fn();
    const win = fakeWindow();
    const stop = startVitalsCollection({ pathname: '/', report, win });

    const byType = Object.fromEntries(observers.map((observer) => [observer.type, observer]));
    byType['largest-contentful-paint'].emit([{ startTime: 1800 }]);
    byType['layout-shift'].emit([
      { value: 0.02, hadRecentInput: false },
      { value: 0.5, hadRecentInput: true },
    ]);
    byType.event.emit([{ interactionId: 7, duration: 120 }]);

    win.fire('pagehide');
    expect(report).toHaveBeenCalledWith('vitals_lcp', '/|desktop|good');
    expect(report).toHaveBeenCalledWith('vitals_cls', '/|desktop|good');
    expect(report).toHaveBeenCalledWith('vitals_inp', '/|desktop|good');
    expect(report).toHaveBeenCalledTimes(3);
    stop();
  });

  it('reports nothing for a route outside the pageview contract', () => {
    vi.stubGlobal('PerformanceObserver', FakePerformanceObserver);
    const report = vi.fn();
    const stop = startVitalsCollection({ pathname: '/admin', report, win: fakeWindow() });
    expect(observers).toHaveLength(0);
    stop();
    expect(report).not.toHaveBeenCalled();
  });
});
