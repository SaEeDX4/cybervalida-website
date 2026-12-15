import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from '../routes/AppRouter.jsx';
import { findAccessibilityViolations } from '../test/axe.js';
import {
  HOME_META, HERO, HERO_DOCUMENT, POSITIONING, CAPABILITIES, SERVICES_BAND,
  WORKED_EXAMPLE, PHILOSOPHY, OPERATING, CAREERS_FEATURE, FINAL_CTA, CLOSING_BAND,
} from './HomePage.content.js';
import { AT_A_GLANCE } from './HowWeBuildPage.content.js';
import { PRODUCTS_INDEX } from './ProductsPage.content.js';
import { SERVICES, SERVICE_BY_TITLE } from './ServicesPage.content.js';
import { productRoute, serviceRoute } from '../routes/paths.js';

function renderHome(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

async function renderHomeReady(path = '/') {
  const view = renderHome(path);
  // Phase 4 Step 1: public routes are lazy-loaded (PERF-07); page content
  // arrives with the route chunk, replacing the Suspense fallback.
  await waitFor(() => expect(screen.queryByText('Loading page\u2026')).toBeNull());
  return view;
}

beforeEach(() => {
  window.scrollTo = vi.fn();
});

/*
 * Re-pinned at Phase 4 Step 2 (Direction B). The pins move only where the
 * decided law moved (Phase 1 §5 sequence; the prototype's hero; the §7.9
 * closing band); the claim-control, outline and link assertions are
 * preserved in substance — several are strengthened (the A-17 outline
 * through the composed document; the whole-row service links).
 */
describe('Home — Direction B content', () => {
  it('renders the canonical H1 across both lines (Doc 06 section 14)', async () => {
    await renderHomeReady();
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1.textContent.replace(/\s+/g, ' ').trim()).toBe(
      'Secure systems. Deliberate engineering.',
    );
  });

  it('renders exactly one H1', async () => {
    const { container } = await renderHomeReady();
    expect(container.querySelectorAll('h1')).toHaveLength(1);
  });

  it('renders the Direction B hero eyebrow and subline (prototype, verbatim)', async () => {
    await renderHomeReady();
    expect(screen.getByText(HERO.eyebrow)).toBeTruthy();
    expect(screen.getByText(HERO.body)).toBeTruthy();
    expect(screen.getByText(HERO.noteStrong, { exact: false })).toBeTruthy();
  });

  it('renders the decided section sequence in order (Phase 1 §5)', async () => {
    const { container } = await renderHomeReady();
    const headings = [...container.querySelectorAll('main h2')].map((h) =>
      h.textContent.trim(),
    );
    expect(headings).toEqual([
      HERO_DOCUMENT.title,
      POSITIONING.heading,
      CAPABILITIES.heading,
      AT_A_GLANCE.summary,
      WORKED_EXAMPLE.heading,
      PRODUCTS_INDEX.heading,
      PHILOSOPHY.heading,
      CAREERS_FEATURE.heading,
      FINAL_CTA.heading,
    ]);
  });

  it('features four canonical services on Home; the full seven live in the data and on Services', async () => {
    await renderHomeReady();
    expect(CAPABILITIES.items).toHaveLength(7);
    expect(SERVICES).toHaveLength(7);
    SERVICES_BAND.featuredTitles.forEach((title) => {
      const item = CAPABILITIES.items.find((entry) => entry.title === title);
      expect(screen.getByRole('heading', { level: 3, name: title })).toBeTruthy();
      expect(screen.getByText(item.body)).toBeTruthy();
    });
    // The three unfeatured capabilities are not on Home (they are one
    // click away on the Services index).
    const unfeatured = CAPABILITIES.items.filter(
      (item) => !SERVICES_BAND.featuredTitles.includes(item.title),
    );
    unfeatured.forEach((item) => {
      expect(screen.queryByRole('heading', { level: 3, name: item.title })).toBeNull();
    });
    expect(screen.getByRole('link', { name: /View all seven services/ })).toBeTruthy();
  });

  it('renders the three philosophy principles and four operating principles', async () => {
    await renderHomeReady();
    PHILOSOPHY.principles.forEach((p) =>
      expect(screen.getByRole('heading', { level: 3, name: p.title })).toBeTruthy(),
    );
    OPERATING.principles.forEach((p) =>
      expect(screen.getByRole('heading', { level: 3, name: p.title })).toBeTruthy(),
    );
  });

  it('keeps a linear heading outline with no skipped level (A-17, Home)', async () => {
    const { container } = await renderHomeReady();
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

  it('renders the hero document as real text — no role="img", no retired field graphic', async () => {
    const { container } = await renderHomeReady();
    const main = container.querySelector('main');
    expect(main.querySelector('[role="img"]')).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: HERO_DOCUMENT.title })).toBeTruthy();
    HERO_DOCUMENT.clauses.forEach((clause) => {
      expect(screen.getByRole('heading', { level: 3, name: clause.title })).toBeTruthy();
      expect(screen.getByText(clause.text)).toBeTruthy();
    });
    expect(screen.getByText(HERO_DOCUMENT.limitsLine)).toBeTruthy();
    expect(screen.getByRole('link', { name: /Read it/ }).getAttribute('href')).toBe('/how-we-build');
  });

  it('renders the standard band with its gates in numbers and the Limits line', async () => {
    await renderHomeReady();
    expect(screen.getByText(AT_A_GLANCE.summary)).toBeTruthy();
    ['9', '1,465', '3,107', '1,001'].forEach((figure) =>
      expect(screen.getByText(figure)).toBeTruthy(),
    );
    expect(screen.getByText('Counts as of December 2026')).toBeTruthy();
    expect(screen.getByText(AT_A_GLANCE.limitsShort.join(' '))).toBeTruthy();
  });

  it('renders the DMARC worked example with the live record quoted verbatim', async () => {
    await renderHomeReady();
    WORKED_EXAMPLE.stages.forEach((stage) => {
      expect(screen.getByText(stage.label)).toBeTruthy();
      expect(screen.getByText(stage.artefact)).toBeTruthy();
    });
    // Stage 1's artefact is the DNS record itself, exactly as published.
    expect(WORKED_EXAMPLE.stages[0].artefact).toContain('v=DMARC1; p=none;');
  });

  it('renders the product shelf with the honest mark-and-index media (P-3 slot)', async () => {
    await renderHomeReady();
    expect(screen.getByRole('heading', { level: 3, name: 'Eagergo' })).toBeTruthy();
    expect(screen.getByText(/not a security product/)).toBeTruthy();
    expect(
      screen.getByRole('link', { name: /Explore Eagergo/ }).getAttribute('href'),
    ).toBe(productRoute('eagergo'));
    expect(screen.getByRole('link', { name: /published in full/ })).toBeTruthy();
  });
});

describe('Home — claim control (Doc 02)', () => {
  it('makes no customer, certification, metric or track-record claim', async () => {
    const { container } = await renderHomeReady();
    const text = container.querySelector('main').textContent;
    [
      /\bour clients?\b/i, /\bour customers?\b/i, /\bwe deliver\b/i,
      /\bwe protect customers\b/i, /\bwe have secured\b/i, /\bproven solutions?\b/i,
      /ISO\s?27/i, /SOC\s?2/i, /\bcertified\b/i, /\baward\b/i, /\btestimonial\b/i,
      /\b24\/7\b/i, /\bguarantee\b/i, /\btrusted by\b/i, /\byears of experience\b/i,
    ].forEach((pattern) => expect(text).not.toMatch(pattern));
  });

  it('contains no placeholder or filler copy', async () => {
    const { container } = await renderHomeReady();
    const text = container.querySelector('main').textContent;
    [/lorem ipsum/i, /coming soon/i, /\bTBD\b/, /placeholder/i, /sample client/i, /demo content/i]
      .forEach((pattern) => expect(text).not.toMatch(pattern));
  });

  it('shows no fake job and no role preview (A4/A5 boundary)', async () => {
    const { container } = await renderHomeReady();
    const text = container.querySelector('main').textContent;
    expect(text).not.toMatch(/Cybersecurity Specialist/i);
    expect(text).not.toMatch(/No open roles/i);
    expect(text).not.toMatch(/apply now/i);
    expect(text).not.toMatch(/\bfull-time\b/i);
  });

  it('uses truthful Careers CTA wording while no role is published', async () => {
    await renderHomeReady();
    expect(screen.queryByRole('link', { name: 'View Open Roles' })).toBeNull();
    expect(screen.getAllByRole('link', { name: CAREERS_FEATURE.cta }).length).toBeGreaterThan(0);
  });

  it('publishes no contact channel; the only email-shaped text is the published DMARC record', async () => {
    const { container } = await renderHomeReady();
    const text = container.textContent;
    expect(text).not.toMatch(/published company contact channel/i);
    // The DMARC reporting address appears only inside the quoted DNS
    // record in the worked example — a published artefact, not a
    // contact channel. Exactly one "@" exists in the page's text, and
    // it belongs to that record (textContent concatenation makes a
    // naive email regex unreliable, so the count is the assertion).
    expect(text.split('@').length - 1).toBe(1);
    expect(text).toContain(WORKED_EXAMPLE.stages[0].artefact);
    // No mailto: link anywhere — contact routes through /contact.
    container.querySelectorAll('a').forEach((a) => {
      expect(a.getAttribute('href') ?? '').not.toMatch(/^mailto:/);
    });
    const contactLinks = screen.getAllByRole('link', { name: /contact/i });
    expect(contactLinks.length).toBeGreaterThan(0);
    contactLinks.forEach((link) => expect(link.getAttribute('href')).toBe('/contact'));
  });

  it('closes with the §7.9 band — the D1 line and one primary CTA, not the old About/Careers pair', async () => {
    await renderHomeReady();
    expect(screen.getByText(CLOSING_BAND.line)).toBeTruthy();
    expect(screen.queryByText(FINAL_CTA.body)).toBeNull();
    expect(screen.queryByRole('link', { name: 'About Valida' })).toBeNull();
  });
});

describe('Home — interaction', () => {
  it('navigates from the hero primary CTA to Contact', async () => {
    await renderHomeReady();
    const main = screen.getByRole('main');
    const [primary] = within(main).getAllByRole('link', { name: HERO.primaryCta });
    expect(primary.getAttribute('href')).toBe('/contact');
    await userEvent.click(primary);
    expect(
      await screen.findByRole('heading', { level: 1, name: /^Tell us about your system\.$/ }),
    ).toBeTruthy();
  });

  it('navigates from the hero secondary CTA to Services', async () => {
    await renderHomeReady();
    const main = screen.getByRole('main');
    const [secondary] = within(main).getAllByRole('link', { name: HERO.secondaryCta });
    expect(secondary.getAttribute('href')).toBe('/services');
    await userEvent.click(secondary);
    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: CAPABILITIES.heading },
      ),
    ).toBeTruthy();
  });

  it('links every featured service row, whole-row, to its Service Detail page', async () => {
    const { container } = await renderHomeReady();
    const list = container.querySelector('ul[class*="svcList"]');
    expect(list).toBeTruthy();
    const items = [...list.querySelectorAll(':scope > li')];
    expect(items).toHaveLength(SERVICES_BAND.featuredTitles.length);
    items.forEach((item, index) => {
      const title = SERVICES_BAND.featuredTitles[index];
      const links = [...item.querySelectorAll('a')];
      // The prototype's whole-row link: exactly one anchor per row.
      expect(links).toHaveLength(1);
      expect(links[0].getAttribute('href')).toBe(
        serviceRoute(SERVICE_BY_TITLE[title].slug),
      );
      expect(item.querySelectorAll('button, [role="link"], [role="button"]')).toHaveLength(0);
    });
  });

  it('has no dead links anywhere on the page', async () => {
    const { container } = await renderHomeReady();
    container.querySelectorAll('a').forEach((a) => {
      const href = a.getAttribute('href');
      expect(href).toBeTruthy();
      expect(href).not.toBe('#');
    });
  });
});

describe('Home — visual and accessibility', () => {
  it('sets the canonical title and description (Doc 06 sections 11-12)', async () => {
    await renderHomeReady();
    expect(document.title).toBe(HOME_META.title);
    expect(document.querySelector('meta[name="description"]').getAttribute('content')).toBe(
      HOME_META.description,
    );
  });

  it('has no axe violations', async () => {
    const { container } = await renderHomeReady();
    expect(await findAccessibilityViolations(container)).toEqual([]);
  });
});
