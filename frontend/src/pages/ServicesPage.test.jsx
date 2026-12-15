import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from '../routes/AppRouter.jsx';
import { findAccessibilityViolations } from '../test/axe.js';
import { CAPABILITIES } from './HomePage.content.js';
import {
  SERVICES,
  SERVICES_CTA,
  SERVICES_INDEX,
  SERVICES_META,
  serviceDescription,
  serviceTitle,
} from './ServicesPage.content.js';
import { GENERAL_ENQUIRIES_ID } from './ContactPage.content.js';
import { CONTACT_GENERAL_ENQUIRIES_PATH, serviceRoute } from '../routes/paths.js';

/**
 * Services and Service Detail — Proposal 1 (P-01), owner approval
 * 2026-12-02; rebuilt at Phase 4 Step 4 (2026-12-14) on the Phase 3
 * gate-passed prototypes, with the GA-2 buyer layer (approved verbatim
 * at the Phase 4 gate, Saeed 2026-12-14 10:07 MST).
 *
 * The routes are lazy-loaded (P-17), so assertions about page content use
 * findBy* queries: the Suspense fallback renders first and the page
 * settles once its chunk arrives.
 *
 * Step 4 pin changes, recorded on their face: the index's cards carry
 * the service title as a heading (the §7.5 card anatomy the prototype
 * passed with), not as a link — the per-service link assertion now
 * targets the card's "View service" link and the title is asserted as
 * a heading; the index's "Talk to us" count rises from two to three
 * because the rebuilt hero carries the primary action (the invariant
 * the count protected — every one points at the same Contact target —
 * is asserted for all three); the detail page's "All services" link
 * count rises from one to two for the same hero reason. No assertion
 * was weakened: each changed pin asserts the same property over the
 * new composition, and the outline pins are strengthened to the full
 * h1–h3 sequence (A-17).
 */
function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

async function renderAtReady(path) {
  const view = renderAt(path);
  // Phase 4 Step 1: public routes are lazy-loaded (PERF-07); page content
  // arrives with the route chunk, replacing the Suspense fallback.
  await waitFor(() => expect(screen.queryByText('Loading page\u2026')).toBeNull());
  return view;
}


beforeEach(() => {
  window.scrollTo = vi.fn();
});

/** The claim-control patterns of Doc 02, as enforced on Home (HomePage.test). */
const CLAIM_PATTERNS = [
  /\bour clients?\b/i, /\bour customers?\b/i, /\bwe deliver\b/i,
  /\bwe protect customers\b/i, /\bwe have secured\b/i, /\bproven solutions?\b/i,
  /ISO\s?27/i, /SOC\s?2/i, /\bcertified\b/i, /\baward\b/i, /\btestimonial\b/i,
  /\b24\/7\b/i, /\bguarantee\b/i, /\btrusted by\b/i, /\byears of experience\b/i,
  /lorem ipsum/i, /coming soon/i, /\bTBD\b/, /placeholder/i, /sample client/i,
];

const ALL_SERVICES_COPY = SERVICES.flatMap((service) => [
  service.title,
  service.lead,
  ...service.scope,
  ...service.deliverables,
  service.engagement,
  service.buyer.who,
  service.buyer.startingPoint,
  service.buyer.firstDeliverable,
  serviceDescription(service),
]).join('\n');

describe('Services — content integrity', () => {
  it('covers exactly the seven canonical capabilities, in canonical order', async () => {
    expect(SERVICES).toHaveLength(7);
    expect(SERVICES.map((service) => service.title)).toEqual(
      CAPABILITIES.items.map((item) => item.title),
    );
  });

  it('reuses the canonical lead for every area, never a paraphrase', async () => {
    SERVICES.forEach((service, index) => {
      expect(service.lead).toBe(CAPABILITIES.items[index].body);
    });
  });

  it('gives every area a scope, deliverables and an engagement shape', async () => {
    SERVICES.forEach((service) => {
      expect(service.scope.length, service.title).toBeGreaterThanOrEqual(2);
      expect(service.deliverables.length, service.title).toBeGreaterThanOrEqual(3);
      expect(service.engagement.length, service.title).toBeGreaterThan(40);
    });
  });

  it('gives every area the GA-2 buyer layer and a permitted icon (Step 4)', async () => {
    const { PERMITTED_GLYPHS } = await import('../components/ui/Icon/iconSpec.js');
    SERVICES.forEach((service) => {
      expect(service.buyer.who.length, service.title).toBeGreaterThan(40);
      expect(service.buyer.startingPoint.length, service.title).toBeGreaterThan(120);
      expect(service.buyer.firstDeliverable.length, service.title).toBeGreaterThan(120);
      expect(PERMITTED_GLYPHS[service.icon], service.title).toBeTruthy();
    });
  });

  it('uses unique, canonical-form slugs (Doc 04 sections 47-49)', async () => {
    const slugs = SERVICES.map((service) => service.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    slugs.forEach((slug) => {
      expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(serviceRoute(slug)).toBe(`/services/${slug}`);
    });
  });
});

describe('Services — claim control (Doc 02)', () => {
  it('the services copy makes no customer, certification, metric or track-record claim', async () => {
    CLAIM_PATTERNS.forEach((pattern) => expect(ALL_SERVICES_COPY).not.toMatch(pattern));
    expect(SERVICES_META.description).not.toMatch(/clients?|customers?|certif|guarantee/i);
  });

  it('publishes no email address in the services copy — enquiries route through Contact', async () => {
    expect(ALL_SERVICES_COPY).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
  });
});

describe('Services index — rendering', () => {
  it('renders the canonical capability statement as its H1 and intro', async () => {
    await renderAtReady('/services');
    expect(
      await screen.findByRole('heading', { level: 1, name: SERVICES_INDEX.heading }),
    ).toBeTruthy();
    expect(screen.getByText(SERVICES_INDEX.intro)).toBeTruthy();
  });

  it('renders exactly one H1 and a linear heading outline (A-17, Services)', async () => {
    const { container } = await renderAtReady('/services');
    await screen.findByRole('heading', { level: 1 });
    expect(container.querySelectorAll('h1')).toHaveLength(1);
    const levels = [...container.querySelectorAll('main h1, main h2, main h3')].map((h) =>
      Number(h.tagName[1]),
    );
    levels.forEach((level, i) => {
      if (i > 0) expect(level - levels[i - 1]).toBeLessThanOrEqual(1);
    });
    // The outline descends through the composed document first:
    // h1 (hero) → h2 (document title) → h3 (first clause).
    expect(levels.slice(0, 3)).toEqual([1, 2, 3]);
  });

  it('renders the hero document as real text (A-08/A-17)', async () => {
    const { container } = await renderAtReady('/services');
    await screen.findByRole('heading', { level: 1 });
    const main = container.querySelector('main');
    expect(main.querySelector('[role="img"]')).toBeNull();
    const { HERO_DOCUMENT } = await import('./HomePage.content.js');
    expect(screen.getByRole('heading', { level: 2, name: HERO_DOCUMENT.title })).toBeTruthy();
    HERO_DOCUMENT.clauses.forEach((clause) => {
      expect(screen.getByRole('heading', { level: 3, name: clause.title })).toBeTruthy();
    });
  });

  it('lists all seven areas as cards: a title heading and a View service link to each detail page', async () => {
    await renderAtReady('/services');
    await screen.findByRole('heading', { level: 1 });
    // Phase 4 Step 1: the footer carries the same service links — the
    // page's own list is scoped to <main>.
    const main = within(screen.getByRole('main'));
    SERVICES.forEach((service) => {
      const href = serviceRoute(service.slug);
      expect(main.getByRole('heading', { level: 3, name: service.title })).toBeTruthy();
      const ctaLinks = main
        .getAllByRole('link', { name: SERVICES_INDEX.itemCta })
        .filter((link) => link.getAttribute('href') === href);
      expect(ctaLinks).toHaveLength(1);
      // The card link is a counted conversion point (Step 0 allowlist).
      expect(ctaLinks[0].getAttribute('data-measure-event')).toBe('service_cta_click');
      expect(ctaLinks[0].getAttribute('data-measure-route')).toBe(href);
      expect(screen.getByText(service.lead)).toBeTruthy();
    });
  });

  it('points its enquiry CTAs at the Contact page’s General Enquiries section', async () => {
    await renderAtReady('/services');
    await screen.findByRole('heading', { level: 1 });
    // Three "Talk to us" links render on this page — the global header
    // CTA, the hero's primary action and the closing band's — and all
    // must name the same target; a page-level CTA drifting from the
    // header's is the failure this test exists to catch.
    const ctas = screen.getAllByRole('link', { name: SERVICES_CTA.cta });
    expect(ctas).toHaveLength(3);
    ctas.forEach((cta) => expect(cta.getAttribute('href')).toBe(CONTACT_GENERAL_ENQUIRIES_PATH));
    expect(
      within(screen.getByRole('main')).getAllByRole('link', { name: SERVICES_CTA.cta }),
    ).toHaveLength(2);
  });

  it('closes with the composed headline and the D1 promise, string-exact (Step 4)', async () => {
    await renderAtReady('/services');
    await screen.findByRole('heading', { level: 1 });
    const { SERVICES_CLOSING } = await import('./ServicesPage.content.js');
    const { EXPECT } = await import('./ContactPage.content.js');
    expect(
      screen.getByRole('heading', { level: 2, name: SERVICES_CLOSING.heading }),
    ).toBeTruthy();
    const main = screen.getByRole('main');
    expect(main.textContent).toContain(`When: ${EXPECT.when}`);
    expect(main.textContent).toContain('we reply within two business days');
    expect(main.textContent).not.toContain('one business day');
  });

  it('sets the Services title and description', async () => {
    await renderAtReady('/services');
    await screen.findByRole('heading', { level: 1 });
    expect(document.title).toBe(SERVICES_META.title);
    expect(document.querySelector('meta[name="description"]').getAttribute('content')).toBe(
      SERVICES_META.description,
    );
  });

  it('makes no unapproved claim anywhere in main', async () => {
    const { container } = await renderAtReady('/services');
    await screen.findByRole('heading', { level: 1 });
    const text = container.querySelector('main').textContent;
    CLAIM_PATTERNS.forEach((pattern) => expect(text).not.toMatch(pattern));
  });

  it('navigates from an area card to its detail page', async () => {
    await renderAtReady('/services');
    const main = within(screen.getByRole('main'));
    await main.findByRole('heading', { level: 1 });
    const link = main
      .getAllByRole('link', { name: SERVICES_INDEX.itemCta })
      .find((candidate) => candidate.getAttribute('href') === '/services/application-security');
    await userEvent.click(link);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Application Security' }),
    ).toBeTruthy();
  });

  it('has no axe violations', async () => {
    const { container } = await renderAtReady('/services');
    await screen.findByRole('heading', { level: 1 });
    expect(await findAccessibilityViolations(container)).toEqual([]);
  });
});

describe('Service Detail — rendering', () => {
  it.each(SERVICES.map((service) => [service.title, service]))(
    '%s renders its scope, deliverables and engagement shape',
    async (_title, service) => {
      await renderAtReady(serviceRoute(service.slug));
      expect(
        await screen.findByRole('heading', { level: 1, name: service.title }),
      ).toBeTruthy();
      service.scope.forEach((paragraph) => expect(screen.getByText(paragraph)).toBeTruthy());
      service.deliverables.forEach((item) => expect(screen.getByText(item)).toBeTruthy());
      expect(screen.getByText(service.engagement)).toBeTruthy();
      expect(document.title).toBe(serviceTitle(service));
    },
  );

  it('renders exactly one H1 and a linear heading outline (A-17, Service detail)', async () => {
    const { container } = await renderAtReady('/services/security-engineering');
    await screen.findByRole('heading', { level: 1 });
    expect(container.querySelectorAll('h1')).toHaveLength(1);
    const levels = [...container.querySelectorAll('main h1, main h2, main h3')].map((h) =>
      Number(h.tagName[1]),
    );
    levels.forEach((level, i) => {
      if (i > 0) expect(level - levels[i - 1]).toBeLessThanOrEqual(1);
    });
    // The outline descends through the composed document first:
    // h1 (hero) → h2 (document title) → h3 (first clause).
    expect(levels.slice(0, 3)).toEqual([1, 2, 3]);
  });

  it.each(SERVICES.map((service) => [service.title, service]))(
    '%s renders the GA-2 buyer layer verbatim (Step 4)',
    async (_title, service) => {
      await renderAtReady(serviceRoute(service.slug));
      await screen.findByRole('heading', { level: 1, name: service.title });
      const { BUYER_LABELS } = await import('./ServicesPage.content.js');
      expect(screen.getByRole('heading', { level: 2, name: BUYER_LABELS.who })).toBeTruthy();
      expect(
        screen.getByRole('heading', { level: 2, name: BUYER_LABELS.startingPoint }),
      ).toBeTruthy();
      expect(
        screen.getByRole('heading', { level: 2, name: BUYER_LABELS.firstDeliverable }),
      ).toBeTruthy();
      expect(screen.getByText(service.buyer.who)).toBeTruthy();
      expect(screen.getByText(service.buyer.startingPoint)).toBeTruthy();
      expect(screen.getByText(service.buyer.firstDeliverable)).toBeTruthy();
    },
  );

  it('mounts the P3 Scroll Witness on the detail template (Step 4)', async () => {
    const { container } = await renderAtReady('/services/security-engineering');
    await screen.findByRole('heading', { level: 1 });
    const fill = container.querySelector('main [style*="scaleX"]');
    expect(fill).not.toBeNull();
    expect(fill.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('links the Engagement section into the standard, counted as a service-link referral', async () => {
    await renderAtReady('/services/security-engineering');
    await screen.findByRole('heading', { level: 1 });
    const { SERVICE_DETAIL } = await import('./ServicesPage.content.js');
    const link = screen.getByRole('link', { name: SERVICE_DETAIL.standardLinkLabel });
    expect(link.getAttribute('href')).toBe('/how-we-build');
    expect(link.getAttribute('data-measure-event')).toBe('how_we_build_referral');
    expect(link.getAttribute('data-measure-route')).toBe('service-link');
  });

  it('links to the other six areas and back to the index, never to itself', async () => {
    await renderAtReady('/services/security-engineering');
    await screen.findByRole('heading', { level: 1 });
    const main = screen.getByRole('main');
    SERVICES.filter((service) => service.slug !== 'security-engineering').forEach((other) => {
      const link = within(main).getByRole('link', { name: other.title });
      expect(link.getAttribute('href')).toBe(serviceRoute(other.slug));
    });
    expect(within(main).queryByRole('link', { name: 'Security Engineering' })).toBeNull();
    // Two "All services" links render in main — the hero's ghost action
    // and the other-areas band's — and both name the index.
    const allServices = within(main).getAllByRole('link', { name: 'All services' });
    expect(allServices).toHaveLength(2);
    allServices.forEach((link) => expect(link.getAttribute('href')).toBe('/services'));
  });

  it('makes no unapproved claim anywhere in main', async () => {
    const { container } = await renderAtReady('/services/vulnerability-management');
    await screen.findByRole('heading', { level: 1 });
    const text = container.querySelector('main').textContent;
    CLAIM_PATTERNS.forEach((pattern) => expect(text).not.toMatch(pattern));
  });

  it('has no axe violations', async () => {
    const { container } = await renderAtReady('/services/identity-access-security');
    await screen.findByRole('heading', { level: 1 });
    expect(await findAccessibilityViolations(container)).toEqual([]);
  });

  it('renders the application 404 for an unknown service slug', async () => {
    await renderAtReady('/services/not-a-service');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'This page doesn’t exist.' }),
    ).toBeTruthy();
    expect(document.title).toBe('Page Not Found | Valida');
  });
});

describe('the enquiry route target (P-02/P-03)', () => {
  it('the shared CTA target names the section the Contact page renders', async () => {
    expect(CONTACT_GENERAL_ENQUIRIES_PATH).toBe(`/contact#${GENERAL_ENQUIRIES_ID}`);
    await renderAtReady('/contact');
    // Phase 4 Step 3: the Contact page is the enquiry form's page — the
    // H1 is the task headline and the general-enquiries section carries
    // the form (COPY-04 / COPY-10 supersede the F1-era contract below).
    await screen.findByRole('heading', { level: 1, name: 'Tell us about your system.' });
    const section = document.getElementById(GENERAL_ENQUIRIES_ID);
    expect(section).toBeTruthy();
    expect(
      within(section).getByRole('heading', { level: 2, name: 'Send an enquiry' }),
    ).toBeTruthy();
  });

  it('keeps general enquiries and recruitment visibly separate on Contact', async () => {
    await renderAtReady('/contact');
    await screen.findByRole('heading', { level: 1, name: 'Tell us about your system.' });
    const general = document.getElementById(GENERAL_ENQUIRIES_ID);
    // Step 3 / COPY-10: the general route publishes the enquiries
    // mailbox (the F1-era info@ publication is superseded); recruitment
    // keeps its own mailbox in its own card.
    expect(general.textContent).toMatch(/general enquiries address/i);
    expect(general.textContent).not.toMatch(/does not publish a general-enquiries email address/i);
    const generalMailtos = [...general.querySelectorAll('a[href^="mailto:"]')].map((a) =>
      a.getAttribute('href'),
    );
    expect(generalMailtos).toEqual([
      'mailto:enquiries@cybervalida.com',
      'mailto:careers@cybervalida.com',
    ]);
    // The page publishes exactly two mailboxes.
    const main = screen.getByRole('main');
    const mailtos = [...main.querySelectorAll('a[href^="mailto:"]')].map((a) =>
      a.getAttribute('href'),
    );
    expect([...new Set(mailtos)]).toEqual([
      'mailto:enquiries@cybervalida.com',
      'mailto:careers@cybervalida.com',
    ]);
    expect(main.textContent).toMatch(/own mailbox/i);
  });
});
