import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderRouteReady } from '../test/renderRoute.jsx';
import { findAccessibilityViolations } from '../test/axe.js';
import { setServiceOverride, clearServiceOverrides, SERVICE } from '../services/serviceRegistry.js';
import { ACTION, CLOSING, FORM, GUIDANCE, HERO, RESPONSE_STATEMENT, SUCCESS } from './IncidentPage.content.js';
import { EMERGENCY_BAND } from './HomePage.content.js';
import { INCIDENT_BAND } from './ServicesPage.content.js';

/**
 * Incident route — Phase 4 Step 6 (GA-1).
 *
 * The page's contract is the gate artefact's claim discipline:
 *   - Version A ships WITH the OQ-2 fallback clause; the cut clause
 *     ("we read them first") and the OQ-10 closing clause never render.
 *   - The §7 refused-claims list is pinned as ABSENCES: no staffed
 *     hours, no response-time promise, no team description, no
 *     two-business-day queue promise. The only "24/7" on the page is
 *     inside the approved negated sentence.
 *   - The door is mounted in the header on this page too, counting
 *     from this route (BR-5).
 *   - The form carries the Contact form's behaviour obligations:
 *     A-05 summary focus, A-10 honeypot, A-11 success focus — and
 *     submits exactly the incident shape (BR-1/BR-4).
 */

const RECEIVED = { status: 'RECEIVED', submittedAt: '2026-12-14T10:30:00.000Z' };

function installEnquiries(submitEnquiry) {
  setServiceOverride(SERVICE.ENQUIRIES, { submitEnquiry });
}

async function fillValidForm(user) {
  await user.type(screen.getByLabelText(/What have you noticed/), 'Our file server is encrypting shared folders.');
  await user.type(screen.getByLabelText(/When did it start/), 'This morning, around 08:10');
  await user.type(screen.getByLabelText(/Which systems are affected/), 'One file server and two workstations');
  await user.type(screen.getByLabelText(/Your name/), 'Ada Example');
  await user.type(screen.getByLabelText(/Work email/), 'ada@example.com');
  await user.type(screen.getByLabelText(/Phone number/), '+1 604 555 0134');
}

describe('Incident route — GA-1 Version A (Phase 4 Step 6)', () => {
  beforeEach(() => {
    installEnquiries(vi.fn().mockResolvedValue(RECEIVED));
  });

  afterEach(() => {
    clearServiceOverrides();
  });

  it('renders the hero, the fallback response statement and the guidance verbatim', async () => {
    const { container } = await renderRouteReady('/under-attack');
    expect(screen.getByRole('heading', { level: 1, name: 'Under attack?' })).toBeTruthy();
    expect(container.textContent).toContain(HERO.standfirst);
    // Version A with the OQ-2 fallback opening, in full.
    expect(container.textContent).toContain(RESPONSE_STATEMENT);
    expect(RESPONSE_STATEMENT.startsWith('Messages from this page reach the team that handles our security work.')).toBe(true);
    // Guidance: every step and do-not lead, in the pack's words.
    expect(screen.getByRole('heading', { level: 2, name: GUIDANCE.heading })).toBeTruthy();
    for (const step of [...GUIDANCE.steps, ...GUIDANCE.doNot]) {
      expect(container.textContent).toContain(step.lead);
      expect(container.textContent).toContain(step.rest);
    }
    expect(container.textContent).toContain(GUIDANCE.note);
    // The action block and the closing line (cut at "what it depends on.").
    expect(container.textContent).toContain(ACTION.body);
    expect(container.textContent).toContain(CLOSING);
    expect(CLOSING.endsWith('what it depends on.')).toBe(true);
  });

  it('pins the refused claims as absences (§7)', async () => {
    const { container } = await renderRouteReady('/under-attack');
    const text = container.textContent;
    // The cut OQ-2 clause and Version A's superseded opening.
    expect(text).not.toContain('we read them first');
    expect(text).not.toContain('go to our incident route, not the general enquiries queue');
    // The cut OQ-10 clause.
    expect(text).not.toContain('what it will cost');
    // No queue promise from the general route leaks onto this page.
    expect(text).not.toContain('two business days');
    // No team invention, no response-time promise, no guarantee. The
    // response-time pin is precise: the approved statement itself
    // carries the NEGATION ("we do not promise a reply within a set
    // time") — what is refused is any positive promise or target.
    expect(text).not.toMatch(/incident response team/i);
    expect(text).not.toMatch(/we (will )?(reply|respond|call you back) within/i);
    expect(text).not.toMatch(/within (one|two|three|\d+)\s*(business\s+)?(days?|hours?)/i);
    expect(text).not.toMatch(/guarantee/i);
    expect(text).toContain('we do not promise a reply within a set time');
    // The only 24/7 on the page is the approved negation.
    expect(text.match(/24\/7/g)).toHaveLength(1);
    expect(text).toContain('This is not a monitored 24/7 line');
  });

  it('mounts the door in the header, counting from this route (BR-5)', async () => {
    await renderRouteReady('/under-attack');
    const door = screen.getByRole('link', { name: /Under attack\?/ });
    expect(door.getAttribute('href')).toBe('/under-attack');
    expect(door.getAttribute('data-measure-event')).toBe('emergency_door_click');
    expect(door.getAttribute('data-measure-route')).toBe('/under-attack');
  });

  it('the mailto fallback carries the incident subject by construction (BR-3)', async () => {
    await renderRouteReady('/under-attack');
    const mailtos = screen
      .getAllByRole('link', { name: 'enquiries@cybervalida.com' })
      .map((link) => link.getAttribute('href'));
    expect(mailtos.length).toBeGreaterThan(0);
    for (const href of mailtos) expect(href).toBe('mailto:enquiries@cybervalida.com?subject=Incident');
  });

  it('has no axe violations — including zero aria-hidden-focus (A-10)', async () => {
    const { container } = await renderRouteReady('/under-attack');
    expect(await findAccessibilityViolations(container)).toEqual([]);
  });

  it('A-05: a failed submit moves focus to the summary, and a summary link moves focus into its field', async () => {
    const user = userEvent.setup();
    await renderRouteReady('/under-attack');
    await user.click(screen.getByRole('button', { name: FORM.submit }));

    const summary = await screen.findByTestId('validation-summary');
    expect(summary.textContent).toMatch(/There is a problem with your report/);
    await waitFor(() => expect(document.activeElement).toBe(summary));

    const noticedLink = within(summary).getByRole('link', { name: /Tell us what you have noticed/ });
    await user.click(noticedLink);
    expect(document.activeElement).toBe(screen.getByLabelText(/What have you noticed/));
  });

  it('submits exactly the incident shape and lands focus on the success heading (A-11)', async () => {
    const submitEnquiry = vi.fn().mockResolvedValue(RECEIVED);
    installEnquiries(submitEnquiry);
    const user = userEvent.setup();
    await renderRouteReady('/under-attack');
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: FORM.submit }));

    const panel = await screen.findByTestId('incident-success');
    expect(panel.textContent).toContain(SUCCESS.heading);
    expect(panel.textContent).toContain(SUCCESS.body);
    // No invented reference numbers.
    expect(panel.textContent).not.toMatch(/reference|ref(?:erence)?\s*(?:no|number|#)/i);
    const heading = within(panel).getByRole('heading', { level: 2, name: SUCCESS.heading });
    await waitFor(() => expect(document.activeElement).toBe(heading));

    expect(submitEnquiry).toHaveBeenCalledTimes(1);
    const [values, options] = submitEnquiry.mock.calls[0];
    expect(values).toEqual({
      noticed: 'Our file server is encrypting shared folders.',
      started: 'This morning, around 08:10',
      systemsAffected: 'One file server and two workstations',
      name: 'Ada Example',
      email: 'ada@example.com',
      phone: '+1 604 555 0134',
      topic: 'Incident',
      replyRoute: 'phone',
      website: '',
    });
    expect(options.idempotencyKey).toMatch(/^[0-9a-f-]{36}$/i);
  });

  it('A-10: the honeypot is disabled in normal use and its value is carried at submit', async () => {
    const submitEnquiry = vi.fn().mockResolvedValue(RECEIVED);
    installEnquiries(submitEnquiry);
    const user = userEvent.setup();
    const { container } = await renderRouteReady('/under-attack');
    const honeypot = container.querySelector('#incident-website');
    expect(honeypot.disabled).toBe(true);
    honeypot.value = 'http://spam.example';
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: FORM.submit }));
    await screen.findByTestId('incident-success');
    expect(submitEnquiry.mock.calls[0][0].website).toBe('http://spam.example');
  });

  it('the general form never offers the incident topic (BR-1)', async () => {
    await renderRouteReady('/contact');
    const select = screen.getByLabelText(/What do you need help with/);
    const options = [...select.querySelectorAll('option')].map((option) => option.value);
    expect(options).not.toContain('Incident');
  });
});

describe('Step 6 bands — Home foot and Services index (GA-1 §6.2 / §6.4)', () => {
  afterEach(() => {
    clearServiceOverrides();
  });

  it('Home carries the door beside the §6.2 sentence at its foot', async () => {
    const { container } = await renderRouteReady('/');
    expect(container.textContent).toContain(EMERGENCY_BAND.body);
    const doors = screen
      .getAllByRole('link', { name: /Under attack\?/ })
      .filter((link) => link.getAttribute('data-measure-route') === '/');
    // Header (compact) + Home band (full lockup) both count from Home.
    expect(doors.length).toBe(2);
    for (const door of doors) expect(door.getAttribute('href')).toBe('/under-attack');
    expect(container.textContent).toContain('Get help now');
  });

  it('Services index carries the §6.4 band with the marked action link', async () => {
    const { container } = await renderRouteReady('/services');
    expect(screen.getByRole('heading', { level: 2, name: INCIDENT_BAND.heading })).toBeTruthy();
    expect(container.textContent).toContain(INCIDENT_BAND.body);
    const action = screen.getByRole('link', { name: INCIDENT_BAND.cta });
    expect(action.getAttribute('href')).toBe('/under-attack');
    expect(action.getAttribute('data-measure-event')).toBe('emergency_door_click');
    expect(action.getAttribute('data-measure-route')).toBe('/services');
  });
});
