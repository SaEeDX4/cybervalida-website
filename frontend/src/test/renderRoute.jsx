import { render, screen, waitFor } from '@testing-library/react';
import { expect } from 'vitest';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from '../routes/AppRouter.jsx';
import { setServiceOverride, clearServiceOverrides, SERVICE } from '../services/serviceRegistry.js';
import { ApiError, API_ERROR_TYPE } from '../services/api/apiClient.js';

/**
 * Test helpers for A5 route rendering.
 *
 * Services are injected through the same registry seam the dev fixtures use,
 * so tests exercise the real page components and the real state machine — not
 * a parallel test-only rendering path.
 */
export function renderRoute(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

/**
 * renderRoute + readiness for the route's own content.
 *
 * Phase 4 Step 1 made every public route lazy-loaded (PERF-07), so a
 * route first renders the shared Suspense fallback ("Loading page…")
 * and its content arrives with the chunk. Tests that assert page content
 * mount through this helper: it waits until the fallback has been
 * replaced — after which the page's own states (including its own
 * loading states, where a service is still pending) are what is on
 * screen. Tests that assert the shell or a route's loading behaviour
 * keep using renderRoute directly.
 */
export async function renderRouteReady(path) {
  const view = renderRoute(path);
  await waitFor(() => expect(screen.queryByText('Loading page…')).toBeNull(), { timeout: 10000 });
  return view;
}

export function installJobsService(implementation) {
  setServiceOverride(SERVICE.JOBS, implementation);
}

export function installApplicationsService(implementation) {
  setServiceOverride(SERVICE.APPLICATIONS, implementation);
}

export function resetServices() {
  clearServiceOverrides();
}

export const httpError = (status, code, extra = {}) =>
  new ApiError({ type: API_ERROR_TYPE.HTTP, status, code, message: 'Test error.', ...extra });

export const networkError = () =>
  new ApiError({ type: API_ERROR_TYPE.NETWORK, message: 'The request could not be completed.' });

/** Never resolves — used to hold a page in its loading state. */
export const pending = () => new Promise(() => {});

/**
 * Synthetic Job used by tests only.
 *
 * Clearly fixture content. It is never imported by production code and never
 * presented as approved Valida Job data.
 */
export const testJob = (overrides = {}) => ({
  title: 'Cybersecurity Specialist',
  slug: 'cybersecurity-specialist',
  location: 'British Columbia, Canada',
  workArrangement: 'FULLY_REMOTE',
  employmentType: 'PART_TIME',
  weeklyHours: 30,
  compensation: { currency: 'CAD', amount: 35, unit: 'HOUR', gross: true },
  description: 'Test fixture description.',
  responsibilities: ['Test fixture responsibility.'],
  requirements: ['Test fixture requirement.'],
  preferredQualifications: [],
  publishedAt: '2026-09-10T18:00:00.000Z',
  closesAt: null,
  applicationStatus: 'OPEN',
  applicationForm: {
    phone: { enabled: false, required: false },
    message: { enabled: false, required: false, maxLength: 5000 },
    resume: { required: true, maxBytes: 5242880, allowedExtensions: ['.pdf', '.docx'] },
    screeningQuestions: [],
  },
  ...overrides,
});
