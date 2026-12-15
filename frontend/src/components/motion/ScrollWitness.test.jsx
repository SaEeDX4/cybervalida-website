import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, act } from '@testing-library/react';
import ScrollWitness from './ScrollWitness.jsx';
import { setReducedMotion } from '../../test/setup.js';

/**
 * P3 Scroll Witness — the driver half. The geometry (fill tracking
 * real scroll on the real pages) is proven by the Step 7 browser
 * probe; jsdom has no layout, so these pins cover the contract the
 * probe cannot: the line is decorative, the fill is transform-driven,
 * and under reduced motion the driver never runs (the sheet removes
 * the line itself — §8.4, pinned in qualityGuards).
 */
describe('ScrollWitness (P3)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders an aria-hidden track whose fill starts at scaleX(0)', () => {
    const { container } = render(<ScrollWitness />);
    const witness = container.firstElementChild;
    expect(witness.getAttribute('aria-hidden')).toBe('true');
    const fill = witness.firstElementChild;
    expect(fill).not.toBeNull();
    expect(fill.style.transform).toBe('scaleX(0)');
  });

  it('drives the fill from scroll position via transform only', () => {
    const raf = vi.fn((cb) => {
      cb();
      return 1;
    });
    vi.stubGlobal('requestAnimationFrame', raf);
    Object.defineProperty(window, 'scrollY', { value: 500, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 500, configurable: true });
    vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(1500);

    const { container } = render(<ScrollWitness />);
    const fill = container.firstElementChild.firstElementChild;
    // Mount update: 500 / (1500 - 500) = 0.5.
    expect(fill.style.transform).toBe('scaleX(0.5)');

    Object.defineProperty(window, 'scrollY', { value: 1000, configurable: true });
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(fill.style.transform).toBe('scaleX(1)');
    // The driver writes transform and nothing else on the fill.
    expect(fill.style.width).toBe('');
    expect(fill.style.left).toBe('');
  });

  it('does not run the driver under reduced motion', () => {
    setReducedMotion(true);
    const addSpy = vi.spyOn(window, 'addEventListener');
    render(<ScrollWitness />);
    const scrollListeners = addSpy.mock.calls.filter(([type]) => type === 'scroll');
    expect(scrollListeners).toHaveLength(0);
  });
});
