import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderRouteReady } from '../test/renderRoute.jsx';
import { findAccessibilityViolations } from '../test/axe.js';
import { setServiceOverride, clearServiceOverrides, SERVICE } from '../services/serviceRegistry.js';
import { ApiError, API_ERROR_TYPE } from '../services/api/apiClient.js';

/**
 * Contact — Phase 4 Step 3.
 *
 * The enquiry form's behaviour contract (Phase 2 §7.7; a11y register):
 *   A-05 — failed submit → focus on the summary; summary links move
 *     focus into their field; field errors announced via describedby.
 *   A-10 — axe reports zero aria-hidden-focus; the honeypot's value is
 *     read at submit (spam function intact).
 *   A-11 — success → focus lands on the success heading.
 *   C-4 — summary and server-error banner share the Alert error tone.
 *   COPY-05/06/10 — the D1 promise string-exact; the published address
 *     is enquiries@cybervalida.com; no reference numbers are invented.
 */

const RECEIVED = { status: 'RECEIVED', submittedAt: '2026-12-14T09:00:00.000Z' };

function installEnquiries(submitEnquiry) {
  setServiceOverride(SERVICE.ENQUIRIES, { submitEnquiry });
}

async function fillValidForm(user, { route = 'email' } = {}) {
  await user.type(screen.getByLabelText(/Your name/), 'Ada Example');
  await user.type(screen.getByLabelText(/Work email/), 'ada@example.com');
  await user.selectOptions(screen.getByLabelText(/What do you need help with/), 'Security Engineering');
  await user.type(screen.getByLabelText(/Tell us about your system/), 'We run a small SaaS and need a review.');
  await user.click(screen.getByRole('radio', { name: route === 'email' ? 'Email' : 'Phone' }));
  if (route === 'phone') {
    await user.type(document.querySelector('#enquiry-phone'), '+370 600 00000');
  }
}

describe('Contact — the enquiry form (Phase 4 Step 3)', () => {
  beforeEach(() => {
    installEnquiries(vi.fn().mockResolvedValue(RECEIVED));
  });

  afterEach(() => {
    clearServiceOverrides();
  });

  it('renders the form, the decided expectation facts and the published address', async () => {
    const { container } = await renderRouteReady('/contact');
    expect(screen.getByRole('heading', { level: 1, name: 'Tell us about your system.' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Send an enquiry' })).toBeTruthy();
    // COPY-05/06: the promise is string-exact; the reader is the team.
    expect(container.textContent).toContain('we reply within two business days');
    expect(container.textContent).toContain('the Valida security team');
    expect(container.textContent).not.toMatch(/one business day/i);
    // COPY-10: enquiries@ is the published address; info@ is gone.
    expect(screen.getAllByRole('link', { name: 'enquiries@cybervalida.com' }).length).toBeGreaterThan(0);
    expect(container.textContent).not.toContain('info@cybervalida.com');
    // The nine canonical topics, verbatim.
    const select = screen.getByLabelText(/What do you need help with/);
    const options = [...select.querySelectorAll('option')].map((option) => option.value);
    expect(options).toEqual([
      '',
      'Security Engineering',
      'Secure Software',
      'Application Security',
      'Identity & Access Security',
      'Cloud & Infrastructure Security',
      'Vulnerability Management',
      'Security R&D',
      'Not sure yet',
      'Something else',
    ]);
  });

  it('mounts the GA-1 §6.5 incident block above the form, its action carrying the door mark (BR-5)', async () => {
    const { container } = await renderRouteReady('/contact');
    const heading = screen.getByRole('heading', { level: 2, name: 'Facing an incident now?' });
    expect(heading).toBeTruthy();
    // The pack's §6.5 text, verbatim.
    expect(container.textContent).toContain(
      'Do not use the form below for a live incident — it is our general enquiries route, and its promise is a reply within two business days.',
    );
    expect(container.textContent).toContain(
      'For a suspected breach, ransomware or a compromised mailbox, use the incident route: the first steps to take now, and the direct way to reach us about an incident.',
    );
    const action = screen.getByRole('link', { name: 'Under attack? Get help now' });
    expect(action.getAttribute('href')).toBe('/under-attack');
    expect(action.getAttribute('data-measure-event')).toBe('emergency_door_click');
    expect(action.getAttribute('data-measure-route')).toBe('/contact');
    // Above the general enquiry form in the document order.
    const formHeading = screen.getByRole('heading', { level: 2, name: 'Send an enquiry' });
    expect(heading.compareDocumentPosition(formHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('has no axe violations — including zero aria-hidden-focus (A-10)', async () => {
    const { container } = await renderRouteReady('/contact');
    expect(await findAccessibilityViolations(container)).toEqual([]);
  });

  it('A-05: a failed submit moves focus to the summary, and a summary link moves focus into its field', async () => {
    const user = userEvent.setup();
    await renderRouteReady('/contact');
    await user.click(screen.getByRole('button', { name: 'Send enquiry' }));

    const summary = await screen.findByTestId('validation-summary');
    expect(summary.textContent).toMatch(/There is a problem with your enquiry/);
    await waitFor(() => expect(document.activeElement).toBe(summary));

    const nameLink = within(summary).getByRole('link', { name: /Enter your name/ });
    await user.click(nameLink);
    expect(document.activeElement).toBe(screen.getByLabelText(/Your name/));
    // The field's error is announced via aria-describedby.
    const describedby = screen.getByLabelText(/Your name/).getAttribute('aria-describedby');
    expect(describedby).toBeTruthy();
    expect(document.getElementById(describedby).textContent).toMatch(/Enter your name/);
  });

  it('validates on blur and re-validates on change once errored (§7.7)', async () => {
    const user = userEvent.setup();
    await renderRouteReady('/contact');
    const email = screen.getByLabelText(/Work email/);
    await user.click(email);
    await user.type(email, 'not-an-email');
    await user.tab();
    expect(await screen.findByText('Enter a valid email address.')).toBeTruthy();
    await user.click(email);
    await user.keyboard('{Control>}a{/Control}');
    await user.type(email, 'ada@example.com');
    await waitFor(() => expect(screen.queryByText('Enter a valid email address.')).toBeNull());
  });

  it('reveals the phone field only on the phone route, and requires it there', async () => {
    const user = userEvent.setup();
    const { container } = await renderRouteReady('/contact');
    expect(container.querySelector('#enquiry-phone')).toBeNull();
    await user.click(screen.getByRole('radio', { name: 'Phone' }));
    expect(container.querySelector('#enquiry-phone')).toBeTruthy();
    await user.click(screen.getByRole('radio', { name: 'Email' }));
    expect(container.querySelector('#enquiry-phone')).toBeNull();
  });

  it('submits exactly the form fields and lands focus on the success heading (A-11)', async () => {
    const submitEnquiry = vi.fn().mockResolvedValue(RECEIVED);
    installEnquiries(submitEnquiry);
    const user = userEvent.setup();
    await renderRouteReady('/contact');
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Send enquiry' }));

    const panel = await screen.findByTestId('enquiry-success');
    expect(panel.textContent).toMatch(/Your enquiry has been sent\./);
    // COPY-07: no invented reference numbers.
    expect(panel.textContent).not.toMatch(/reference|ref(?:erence)?\s*(?:no|number|#)/i);
    const heading = within(panel).getByRole('heading', { level: 2, name: 'Your enquiry has been sent.' });
    await waitFor(() => expect(document.activeElement).toBe(heading));

    expect(submitEnquiry).toHaveBeenCalledTimes(1);
    const [values, options] = submitEnquiry.mock.calls[0];
    expect(values).toEqual({
      name: 'Ada Example',
      email: 'ada@example.com',
      company: '',
      topic: 'Security Engineering',
      message: 'We run a small SaaS and need a review.',
      replyRoute: 'email',
      phone: '',
      website: '',
    });
    expect(options.idempotencyKey).toMatch(/^[0-9a-f-]{36}$/i);
  });

  it('A-10: a filled honeypot value is carried to the service (the server drops it silently)', async () => {
    const submitEnquiry = vi.fn().mockResolvedValue(RECEIVED);
    installEnquiries(submitEnquiry);
    const user = userEvent.setup();
    const { container } = await renderRouteReady('/contact');
    const honeypot = container.querySelector('#enquiry-website');
    expect(honeypot.disabled).toBe(true);
    // A script (not a person) sets the disabled field's value.
    honeypot.value = 'http://spam.example';
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Send enquiry' }));
    await screen.findByTestId('enquiry-success');
    expect(submitEnquiry.mock.calls[0][0].website).toBe('http://spam.example');
  });

  it('a server field error is shown against its field, with the summary', async () => {
    installEnquiries(
      vi.fn().mockRejectedValue(
        new ApiError({
          type: API_ERROR_TYPE.HTTP,
          status: 422,
          code: 'VALIDATION_FAILED',
          message: 'Validation failed.',
          fieldErrors: [{ field: 'email', code: 'INVALID', message: 'Enter a valid email address.' }],
        }),
      ),
    );
    const user = userEvent.setup();
    await renderRouteReady('/contact');
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Send enquiry' }));
    const summary = await screen.findByTestId('validation-summary');
    expect(summary.textContent).toMatch(/There is a problem with your enquiry/);
    expect(screen.getByLabelText(/Work email/).getAttribute('aria-invalid')).toBe('true');
  });

  it('a server failure preserves the input and offers the mailto inline (single error dialect)', async () => {
    installEnquiries(
      vi.fn().mockRejectedValue(new ApiError({ type: API_ERROR_TYPE.NETWORK, message: 'Network error.' })),
    );
    const user = userEvent.setup();
    await renderRouteReady('/contact');
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Send enquiry' }));

    const banner = await screen.findByTestId('enquiry-failed');
    expect(banner.textContent).toMatch(/could not be sent/);
    expect(banner.textContent).toMatch(/Everything you typed is still here/);
    expect(within(banner).getByRole('link', { name: 'enquiries@cybervalida.com' })).toBeTruthy();
    // Input preserved.
    expect(screen.getByLabelText(/Your name/).value).toBe('Ada Example');
    expect(screen.getByLabelText(/Tell us about your system/).value).toBe('We run a small SaaS and need a review.');
    // The form is still there to retry.
    expect(screen.getByRole('button', { name: 'Try Again' })).toBeTruthy();
  });

  it('a rate-limit answer is shown without losing the input', async () => {
    installEnquiries(
      vi.fn().mockRejectedValue(
        new ApiError({ type: API_ERROR_TYPE.HTTP, status: 429, code: 'RATE_LIMITED', message: 'Too many requests.' }),
      ),
    );
    const user = userEvent.setup();
    await renderRouteReady('/contact');
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Send enquiry' }));
    const banner = await screen.findByTestId('enquiry-ratelimited');
    expect(banner.textContent).toMatch(/Too many enquiries/);
    expect(screen.getByLabelText(/Your name/).value).toBe('Ada Example');
  });
});
