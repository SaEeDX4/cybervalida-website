import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from '../../routes/AppRouter.jsx';
import { HOME_META } from '../../pages/HomePage.content.js';
import { ABOUT_META } from '../../pages/AboutPage.content.js';
import { PRIVACY_META } from '../../pages/PrivacyPage.content.js';
import { LEGAL_META } from '../../pages/LegalPage.content.js';

/**
 * Route metadata ownership.
 *
 * The route currently on screen owns the description. These tests exercise the
 * transition that used to leave a stale tag behind: an A4 route that publishes
 * a description followed by a route that does not.
 *
 * Phase 4 Step 1: every public route is lazy-loaded (PERF-07), so a route's
 * meta is published when its chunk arrives — the assertions wait for the
 * meta rather than reading it synchronously.
 */
function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

const descriptionTags = () => [...document.querySelectorAll('meta[name="description"]')];
const descriptionContent = () => descriptionTags()[0]?.getAttribute('content') ?? null;

beforeEach(() => {
  window.scrollTo = vi.fn();
  descriptionTags().forEach((tag) => tag.remove());
});

describe('PageMeta — description ownership', () => {
  it('sets the description on an A4 route', async () => {
    renderAt('/');
    await waitFor(() => expect(descriptionContent()).toBe(HOME_META.description));
    expect(descriptionTags()).toHaveLength(1);
  });

  it('leaves no stale description when navigating Home -> 404', async () => {
    const home = renderAt('/');
    await waitFor(() => expect(descriptionContent()).toBe(HOME_META.description));
    home.unmount();

    renderAt('/this-route-does-not-exist');
    // The 404 publishes no description, so none may remain from Home.
    await waitFor(() => expect(descriptionTags()).toHaveLength(0));
  });

  it.each([
    ['/', () => HOME_META.description],
    ['/about', () => ABOUT_META.description],
    ['/privacy', () => PRIVACY_META.description],
    ['/legal', () => LEGAL_META.description],
  ])('leaves no stale description when navigating %s -> a route without one', async (path, expected) => {
    const first = renderAt(path);
    await waitFor(() => expect(descriptionContent()).toBe(expected()));
    first.unmount();

    // A5 gave /careers its own canonical description, so the no-description
    // target is the 404 route, which publishes a title only.
    renderAt('/this-route-does-not-exist');
    await waitFor(() => expect(descriptionTags()).toHaveLength(0));
  });

  it('updates cleanly between two A4 routes and keeps exactly one tag', async () => {
    const home = renderAt('/');
    await waitFor(() => expect(descriptionContent()).toBe(HOME_META.description));
    home.unmount();

    const about = renderAt('/about');
    await waitFor(() => expect(descriptionContent()).toBe(ABOUT_META.description));
    expect(descriptionTags()).toHaveLength(1);
    about.unmount();

    renderAt('/legal');
    await waitFor(() => expect(descriptionContent()).toBe(LEGAL_META.description));
    expect(descriptionTags()).toHaveLength(1);
  });

  it('recovers if duplicate description tags already exist', async () => {
    for (let i = 0; i < 3; i += 1) {
      const stray = document.createElement('meta');
      stray.setAttribute('name', 'description');
      stray.setAttribute('content', `stray-${i}`);
      document.head.appendChild(stray);
    }
    renderAt('/about');
    await waitFor(() => expect(descriptionTags()).toHaveLength(1));
    expect(descriptionContent()).toBe(ABOUT_META.description);
  });

  it('removes every stale tag when moving to a route without a description', async () => {
    renderAt('/legal').unmount();
    const stray = document.createElement('meta');
    stray.setAttribute('name', 'description');
    stray.setAttribute('content', 'stale');
    document.head.appendChild(stray);

    renderAt('/no-such-route');
    await waitFor(() => expect(descriptionTags()).toHaveLength(0));
  });

  it('always sets the document title, including on routes without a description', async () => {
    renderAt('/nope');
    await waitFor(() => expect(document.title).toBe('Page Not Found | Valida'));
  });
});
