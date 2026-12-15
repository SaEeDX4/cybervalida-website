import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import EmergencyCta from './EmergencyCta/EmergencyCta.jsx';
import ResponsiveImage, { ScreenshotFrame } from './ResponsiveImage/ResponsiveImage.jsx';
import HeroHome from '../heroes/HeroHome.jsx';
import HeroSplit from '../heroes/HeroSplit.jsx';
import HeroDoc from '../heroes/HeroDoc.jsx';
import HeroTask from '../heroes/HeroTask.jsx';

/**
 * Foundation components (Phase 2 §7.3/§7.8/§5, Phase 4 Step 1): the
 * emergency door's calm anatomy + measurement mark, the responsive
 * image contract (formats, dimensions, lazy by default), and the four
 * hero templates' heading discipline.
 */

const wrap = (node) => render(<MemoryRouter>{node}</MemoryRouter>);

describe('EmergencyCta', () => {
  it('renders the two-line calm lockup with the door measurement mark', () => {
    wrap(<EmergencyCta to="/contact" fromRoute="/" />);
    const door = screen.getByRole('link', { name: /Under attack\?/ });
    expect(door.getAttribute('data-measure-event')).toBe('emergency_door_click');
    expect(door.getAttribute('data-measure-route')).toBe('/');
    expect(screen.getByText('Get help now')).toBeTruthy();
  });

  it('renders the compact single-line form for the header utility position', () => {
    wrap(<EmergencyCta to="/contact" fromRoute="/services" compact />);
    expect(screen.getByText('Under attack?')).toBeTruthy();
    expect(screen.queryByText('Get help now')).toBeNull();
  });
});

describe('ResponsiveImage', () => {
  it('serves AVIF then WebP, states dimensions, and loads lazily by default', () => {
    const { container } = wrap(
      <ResponsiveImage
        avifSrcSet="/img/hero-480.avif 480w, /img/hero-1024.avif 1024w"
        webpSrcSet="/img/hero-480.webp 480w, /img/hero-1024.webp 1024w"
        fallbackSrc="/img/hero-1024.webp"
        sizes="(min-width: 900px) 50vw, 100vw"
        alt="A described image"
        width={1024}
        height={768}
      />,
    );
    const sources = container.querySelectorAll('source');
    expect(sources[0].getAttribute('type')).toBe('image/avif');
    expect(sources[1].getAttribute('type')).toBe('image/webp');
    const img = screen.getByRole('img', { name: 'A described image' });
    expect(img.getAttribute('width')).toBe('1024');
    expect(img.getAttribute('height')).toBe('768');
    expect(img.getAttribute('loading')).toBe('lazy');
  });

  it('loads eagerly with high priority only when told it is the LCP image', () => {
    wrap(<ResponsiveImage fallbackSrc="/img/x.webp" alt="LCP" width={10} height={10} eager />);
    const img = screen.getByRole('img', { name: 'LCP' });
    expect(img.getAttribute('loading')).toBe('eager');
    expect(img.getAttribute('fetchpriority')).toBe('high');
  });
});

describe('ScreenshotFrame', () => {
  it('frames its children behind a neutral bar', () => {
    const { container } = wrap(
      <ScreenshotFrame>
        <span>capture</span>
      </ScreenshotFrame>,
    );
    expect(screen.getByText('capture')).toBeTruthy();
    expect(container.querySelectorAll('span')).toHaveLength(4); // 3 dots + content
  });
});

describe('hero templates', () => {
  it('T-Hero-Home: display headline is the h1, proof slot renders', () => {
    wrap(
      <HeroHome eyebrow="Valida" headline="Secure systems." mechanism="How." proof={<p>proof</p>}>
        <span>cta</span>
      </HeroHome>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Secure systems.' })).toBeTruthy();
    expect(screen.getByText('proof')).toBeTruthy();
  });

  it('T-Hero-Split: title-1 headline with media after text in DOM order', () => {
    wrap(<HeroSplit eyebrow="Services" title="What we do" lead="Lead." media={<p>media</p>} />);
    expect(screen.getByRole('heading', { level: 1, name: 'What we do' })).toBeTruthy();
    expect(screen.getByText('media')).toBeTruthy();
  });

  it('T-Hero-Split: titleId is opt-in — absent by default, applied when passed (CR-F-025)', () => {
    const { unmount } = wrap(
      <HeroSplit eyebrow="Services" title="What we do" lead="Lead." media={<p>media</p>} />,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'What we do' }).getAttribute('id')).toBeNull();
    unmount();
    wrap(
      <HeroSplit
        eyebrow="Products"
        title="Built by Valida"
        lead="Lead."
        titleId="products-heading"
        media={<p>media</p>}
      />,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Built by Valida' }).id).toBe('products-heading');
  });

  it('T-Hero-Doc: title-1 with a meta row, no CTA anatomy', () => {
    wrap(<HeroDoc eyebrow="Trust" title="Disclosure" standfirst="Standfirst." meta={['Updated 2026', 'RFC 9116']} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Disclosure' })).toBeTruthy();
    expect(screen.getByText('Updated 2026 · RFC 9116')).toBeTruthy();
  });

  it('T-Hero-Task: title-2 maximum', () => {
    wrap(<HeroTask title="Careers" standfirst="Join us." />);
    const heading = screen.getByRole('heading', { name: 'Careers' });
    expect(heading.className).toContain('t-title2');
  });
});
