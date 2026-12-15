import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ProductMedia from './ProductMedia.jsx';
import ProductView from './ProductView.jsx';

/**
 * Phase 4 Step 5 — the GA-3 slot branches.
 *
 * The shipped content record carries no captures yet (every view slot
 * is null and P-3 stays open by name), so the framed-capture branches
 * are pinned here against a fixture treated set in the GA-3 §4.4
 * shape. The fixture's URLs are inert in jsdom; what is pinned is the
 * rendering contract the real set will drop into: the §5.5 chrome
 * frame, AVIF→WebP source order, the below-600 art direction, the
 * master's dimensions, eager loading only at a hero placement, and
 * the GA-3 alt/caption strings carried by the record.
 */
const TREATED = {
  avifSrcSet: '/products/eagergo/eagergo-v1-480w.avif 480w, /products/eagergo/eagergo-v1-1920w.avif 1920w',
  webpSrcSet: '/products/eagergo/eagergo-v1-480w.webp 480w, /products/eagergo/eagergo-v1-1920w.webp 1920w',
  src: '/products/eagergo/eagergo-v1-1920w.webp',
  width: 3200,
  height: 2000,
  alt: 'The Eagergo workspace, signed in: one account holding the career profile and the product’s modules in a single view.',
  caption:
    'One workspace for your career profile, CV, coaching, job search, applications, interview preparation and live assistance.',
};

const MOBILE = {
  avifSrcSet: '/products/eagergo/eagergo-v1-mobile-480w.avif 480w',
  webpSrcSet: '/products/eagergo/eagergo-v1-mobile-480w.webp 480w',
  src: '/products/eagergo/eagergo-v1-mobile-480w.webp',
  width: 780,
  height: 1688,
  alt: TREATED.alt,
};

const PANEL_MEDIA = {
  hero: null,
  heroMobile: null,
  signIn: null,
  mark: '/products/eagergo/eagergo-icon-512.png',
  markAlt: 'The Eagergo app icon',
  panelHeading: 'One account, eight modules',
  modules: ['Career Profile', 'CV Builder'],
  caption: 'The Eagergo mark, and the eight modules of the product’s single workspace.',
};

describe('ProductMedia — the GA-3 slot', () => {
  it('renders the mark-and-index panel while the hero capture is outstanding', () => {
    const { container } = render(<ProductMedia media={PANEL_MEDIA} />);
    expect(screen.getByRole('img', { name: PANEL_MEDIA.markAlt })).toBeTruthy();
    expect(screen.getByText(PANEL_MEDIA.panelHeading)).toBeTruthy();
    expect(screen.getByText('Career Profile')).toBeTruthy();
    expect(screen.getByText(PANEL_MEDIA.caption)).toBeTruthy();
    // No framed capture, no picture element: the slot, not a graphic.
    expect(container.querySelector('picture')).toBeNull();
  });

  it('renders a landed hero capture in the chrome frame, through the pipeline', () => {
    const { container } = render(
      <ProductMedia media={{ ...PANEL_MEDIA, hero: TREATED, heroMobile: MOBILE }} priority />,
    );
    const img = screen.getByRole('img', { name: TREATED.alt });
    expect(img.getAttribute('width')).toBe('3200');
    expect(img.getAttribute('height')).toBe('2000');
    // A hero placement is LCP-eligible: eager, never lazy (GA-3 §4.4).
    expect(img.getAttribute('loading')).toBe('eager');
    expect(screen.getByText(TREATED.caption)).toBeTruthy();
    const sources = [...container.querySelectorAll('source')];
    // Art direction first (below-600, AVIF then WebP), then the
    // desktop set in the same order.
    expect(sources.map((s) => [s.getAttribute('type'), s.getAttribute('media')])).toEqual([
      ['image/avif', '(max-width: 599.98px)'],
      ['image/webp', '(max-width: 599.98px)'],
      ['image/avif', null],
      ['image/webp', null],
    ]);
    expect(sources[2].getAttribute('srcset')).toBe(TREATED.avifSrcSet);
    // The panel is gone: one visual, not both.
    expect(screen.queryByText(PANEL_MEDIA.panelHeading)).toBeNull();
  });

  it('keeps a below-fold hero lazy when priority is not passed', () => {
    render(<ProductMedia media={{ ...PANEL_MEDIA, hero: TREATED }} />);
    expect(screen.getByRole('img', { name: TREATED.alt }).getAttribute('loading')).toBe('lazy');
  });
});

describe('ProductView — one storyboard view split', () => {
  const feature = {
    name: 'Career Profile',
    description:
      'The facts about your experience and skills, entered and confirmed by you once, and carried across every module.',
    view: TREATED,
  };

  it('renders the framed capture as proof of the feature’s own sentence', () => {
    const { container } = render(<ProductView feature={feature} />);
    expect(screen.getByRole('heading', { level: 3, name: /Career Profile/ })).toBeTruthy();
    expect(screen.getByText(feature.description)).toBeTruthy();
    const img = screen.getByRole('img', { name: TREATED.alt });
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(container.querySelectorAll('source')).toHaveLength(2);
  });

  it('flips the media side when asked', () => {
    const { container } = render(<ProductView feature={feature} flip />);
    expect(container.firstChild.className).toMatch(/flip/);
  });
});
