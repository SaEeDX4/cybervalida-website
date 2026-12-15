import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  clickEventForAnchor,
  isMeasurementPayload,
  MEASUREMENT_EVENTS,
  measurementOptedOut,
  pageviewRouteForPathname,
  REFERRAL_SOURCES,
  sendMeasurementEvent,
  trackJourneyEvent,
  vitalsRoute,
} from './beacon.js';

/**
 * D3 — the measurement beacon's pure contract.
 *
 * What is proven here: the route resolution matches the server's allowlist
 * (the same table is asserted on the backend), the counted clicks are
 * exactly the two funnel clicks, the opt-out signals silence everything,
 * and the transport is fire-and-forget — a keepalive CORS fetch with no
 * credentials (never sendBeacon: it cannot omit them), failures swallowed.
 * The component's wiring to the
 * router is proven in AnalyticsBeacon.test.jsx.
 */

describe('pageviewRouteForPathname', () => {
  it.each([
    '/',
    '/about',
    '/services',
    '/services/cloud-security',
    '/products',
    '/products/eagergo',
    '/careers',
    '/careers/security-engineer',
    '/careers/security-engineer/apply',
    '/contact',
    '/privacy',
    '/legal',
    '/how-we-build',
    '/disclosure',
    '/under-attack',
  ])('counts %s as itself', (pathname) => {
    expect(pageviewRouteForPathname(pathname)).toBe(pathname);
  });

  it.each([
    ['the Admin surface', '/admin'],
    ['an Admin sub-route', '/admin/login'],
    ['an unknown path', '/wp-login.php'],
    ['an uppercase slug', '/careers/Security-Engineer'],
    ['a trailing slash', '/services/'],
    ['a slug with unsafe characters', '/careers/a_b'],
    ['an empty string', ''],
    ['a non-string', null],
  ])('does not count %s', (_name, pathname) => {
    expect(pageviewRouteForPathname(pathname)).toBeNull();
  });
});

describe('clickEventForAnchor', () => {
  const anchor = (href) => ({ getAttribute: (name) => (name === 'href' ? href : null) });

  it('counts the general-enquiries mailto as the enquiry step, on /contact', () => {
    expect(clickEventForAnchor(anchor('mailto:enquiries@cybervalida.com'))).toEqual({
      event: 'enquiry_mailto_click',
      route: '/contact',
    });
  });

  it('does not count the recruitment mailto — it is not the enquiry step', () => {
    expect(clickEventForAnchor(anchor('mailto:careers@cybervalida.com'))).toBeNull();
  });

  it.each([
    ['https://eagergo.com', 'eagergo.com'],
    ['https://eagergo.com/', 'eagergo.com'],
    ['https://eagergo.com/privacy', 'eagergo.com/privacy'],
  ])('counts the outbound product click %s by its target', (href, route) => {
    expect(clickEventForAnchor(anchor(href))).toEqual({ event: 'product_outbound_click', route });
  });

  it.each([
    ['another path on the product host', 'https://eagergo.com/pricing'],
    ['another host', 'https://example.com'],
    ['the product host over plain http', 'http://eagergo.com'],
    ['an internal route', '/services'],
    ['a missing href', null],
  ])('does not count %s', (_name, href) => {
    expect(clickEventForAnchor(anchor(href))).toBeNull();
  });
});

describe('measurementOptedOut', () => {
  it('honours Do Not Track and Global Privacy Control, and nothing else', () => {
    expect(measurementOptedOut({ doNotTrack: '1' })).toBe(true);
    expect(measurementOptedOut({ globalPrivacyControl: true })).toBe(true);
    expect(measurementOptedOut({ doNotTrack: '0', globalPrivacyControl: false })).toBe(false);
    expect(measurementOptedOut({})).toBe(false);
    expect(measurementOptedOut(undefined)).toBe(false);
  });
});

describe('sendMeasurementEvent', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends exactly the two allowlisted fields, as text, via a keepalive CORS fetch with no credentials', () => {
    const fetchMock = vi.fn(() => Promise.resolve({}));
    vi.stubGlobal('fetch', fetchMock);
    sendMeasurementEvent({ event: 'pageview', route: '/services' }, {});
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/v1\/events$/);
    expect(init.method).toBe('POST');
    expect(init.keepalive).toBe(true);
    expect(init.credentials).toBe('omit');
    expect(init.mode).toBe('cors');
    expect(init.headers['Content-Type']).toContain('text/plain');
    expect(JSON.parse(init.body)).toEqual({ event: 'pageview', route: '/services' });
  });

  it('never uses sendBeacon, even when the browser offers it — it cannot omit credentials', () => {
    const sendBeacon = vi.fn(() => true);
    const fetchMock = vi.fn(() => Promise.resolve({}));
    vi.stubGlobal('fetch', fetchMock);
    sendMeasurementEvent({ event: 'pageview', route: '/' }, { sendBeacon });
    expect(sendBeacon).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('sends nothing when the browser opts out', () => {
    const fetchMock = vi.fn(() => Promise.resolve({}));
    vi.stubGlobal('fetch', fetchMock);
    sendMeasurementEvent({ event: 'pageview', route: '/' }, { doNotTrack: '1' });
    sendMeasurementEvent({ event: 'pageview', route: '/' }, { globalPrivacyControl: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('swallows a throwing or rejecting transport — measurement never breaks the page', async () => {
    const throwing = vi.fn(() => {
      throw new Error('blocked');
    });
    vi.stubGlobal('fetch', throwing);
    expect(() => sendMeasurementEvent({ event: 'pageview', route: '/' }, {})).not.toThrow();
    const rejecting = vi.fn(() => Promise.reject(new Error('offline')));
    vi.stubGlobal('fetch', rejecting);
    sendMeasurementEvent({ event: 'pageview', route: '/' }, {});
    await Promise.resolve();
    expect(rejecting).toHaveBeenCalledTimes(1);
  });

  it('sends nothing for an empty payload', () => {
    const fetchMock = vi.fn(() => Promise.resolve({}));
    vi.stubGlobal('fetch', fetchMock);
    sendMeasurementEvent(null, {});
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('the Step 0 allowlist extension (Phase 1 §4.5)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('mirrors the server event list exactly', () => {
    expect(MEASUREMENT_EVENTS).toEqual([
      'pageview',
      'enquiry_mailto_click',
      'product_outbound_click',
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
    expect(REFERRAL_SOURCES).toEqual(['nav', 'home-band', 'service-link']);
  });

  it.each([
    { event: 'service_cta_click', route: '/services/security-engineering' },
    { event: 'product_cta_click', route: '/products' },
    { event: 'product_cta_click', route: '/products/eagergo' },
    { event: 'enquiry_start', route: '/contact' },
    { event: 'enquiry_submit', route: '/contact' },
    { event: 'emergency_door_click', route: '/services/cloud-infrastructure-security' },
    { event: 'how_we_build_referral', route: 'nav' },
    { event: 'vitals_lcp', route: '/|mobile|good' },
    { event: 'vitals_cls', route: '/careers|desktop|poor' },
  ])('accepts %j', (payload) => {
    expect(isMeasurementPayload(payload)).toBe(true);
  });

  it.each([
    { event: 'service_cta_click', route: '/services' },
    { event: 'product_cta_click', route: 'eagergo.com' },
    { event: 'enquiry_start', route: '/' },
    { event: 'how_we_build_referral', route: 'footer' },
    { event: 'vitals_lcp', route: '/|mobile|1730' },
    { event: 'vitals_inp', route: '/|tablet|good' },
    { event: 'vitals_lcp', route: '/admin|mobile|good' },
    { event: 'scroll_depth', route: '/' },
  ])('refuses %j', (payload) => {
    expect(isMeasurementPayload(payload)).toBe(false);
  });

  it('builds a vitals route in the contract shape', () => {
    expect(vitalsRoute('/', 'mobile', 'good')).toBe('/|mobile|good');
  });

  it('sends a valid journey event and drops an invalid one', () => {
    const fetchMock = vi.fn(() => Promise.resolve({}));
    vi.stubGlobal('fetch', fetchMock);
    trackJourneyEvent('enquiry_start', '/contact');
    trackJourneyEvent('enquiry_start', '/careers');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      event: 'enquiry_start',
      route: '/contact',
    });
  });

  it('honours an explicit measurement mark on an anchor, and refuses a bad one', () => {
    const anchor = (attrs) => ({
      getAttribute: (name) => attrs[name] ?? null,
    });
    expect(
      clickEventForAnchor(
        anchor({ href: '/how-we-build', 'data-measure-event': 'how_we_build_referral', 'data-measure-route': 'nav' }),
      ),
    ).toEqual({ event: 'how_we_build_referral', route: 'nav' });
    expect(
      clickEventForAnchor(
        anchor({ href: '/how-we-build', 'data-measure-event': 'how_we_build_referral', 'data-measure-route': 'footer' }),
      ),
    ).toBeNull();
  });
});
