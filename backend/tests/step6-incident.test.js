import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { randomUUID } from 'node:crypto';
import { createApp } from '../src/app.js';
import { Readiness } from '../src/modules/health/readiness.js';
import { silentLogger, testConfig } from './helpers.js';
import { validateEnquiryBody } from '../src/modules/enquiries/enquiry.validation.js';
import { buildEnquiry, buildEnquiryFingerprint } from '../src/modules/enquiries/enquiry.service.js';
import { ENQUIRY_RETENTION_MS } from '../src/models/Enquiry.js';
import { renderEnquiryReceivedInternal } from '../src/integrations/notifications/templates.js';
import { createNotificationService } from '../src/integrations/notifications/notificationService.js';

/**
 * Phase 4 Step 6 — the incident route's submission shape, offline.
 *
 * GA-1 §4 + build requirements BR-1/BR-2/BR-4: the Step 3 enquiry
 * endpoint accepts a second shape — topic fixed to "Incident", the
 * three incident fields ahead of the standard ones, phone required
 * (the reply route is not a choice on this route) — and the two shapes
 * never mix. The notification subject is the Step 3 pattern generic
 * over the topic, so an incident yields exactly
 * "🔴 New Website Enquiry — Incident — [sender name]" (BR-2).
 *
 * Same harness discipline as the Step 3 file: real app stack, real
 * template, in-memory repository stand-in, recording transport. No
 * real email is ever sent.
 */

const NOW = new Date('2026-12-14T10:30:00.000Z');

const INCIDENT_BODY = Object.freeze({
  name: 'Amina Rahman',
  email: 'amina@example.com',
  topic: 'Incident',
  noticed: 'Our file server is encrypting shared folders and a note appeared on the desktop.',
  started: 'This morning, around 08:10',
  systemsAffected: 'One file server and two workstations',
  replyRoute: 'phone',
  phone: '+1 604 555 0134',
});

/** A recording transport double: resolves (provider accepted) and keeps the message for assertions. */
function recordingTransport() {
  const sent = [];
  return {
    name: 'recording-double',
    sent,
    async verify() {},
    async send(message) {
      sent.push(message);
      return { providerId: 'discarded-by-contract' };
    },
  };
}

/** In-memory Enquiry repository with the real repository's contract (the Step 3 harness pattern). */
function inMemoryEnquiries() {
  const byKeyHash = new Map();
  const claims = new WeakMap();
  return {
    all: () => [...byKeyHash.values()],
    async findByKeyHash(keyHash) {
      const doc = byKeyHash.get(keyHash);
      return doc ? JSON.parse(JSON.stringify({ ...doc.toObject(), _id: String(doc._id) })) : null;
    },
    async assertUniqueIndexes() {},
    async insert(document) {
      const keyHash = document.idempotency.keyHash;
      if (byKeyHash.has(keyHash)) return { kind: 'DUPLICATE_KEY_HASH', reason: 'DUPLICATE_KEY_HASH' };
      byKeyHash.set(keyHash, document);
      return { kind: 'CREATED' };
    },
    async loadForUpdate(id) {
      return [...byKeyHash.values()].find((doc) => String(doc._id) === String(id)) ?? null;
    },
    async claimNotificationAttempt(document, { now }) {
      const state = document.notifications.internal;
      if (!['PENDING', 'FAILED'].includes(state.status) || claims.has(document)) return 'LOST';
      state.status = 'PENDING';
      state.attemptCount += 1;
      state.lastAttemptAt = now;
      state.lastErrorCode = 'ATTEMPT_IN_PROGRESS';
      claims.set(document, { attempt: state.attemptCount, claimedAt: now });
      return 'CLAIMED';
    },
    async recordNotificationOutcome(document, outcome) {
      const claim = claims.get(document);
      if (!claim) return 'LOST';
      claims.delete(document);
      const state = document.notifications.internal;
      state.attemptCount = claim.attempt;
      state.lastAttemptAt = claim.claimedAt;
      if (outcome.status === 'SENT') {
        state.status = 'SENT';
        state.sentAt = outcome.sentAt;
        state.lastErrorCode = null;
      } else {
        state.status = 'FAILED';
        state.lastErrorCode = outcome.errorCode;
      }
      return 'RECORDED';
    },
  };
}

function buildIncidentApp({ transport = recordingTransport(), enquiries = inMemoryEnquiries() } = {}) {
  const notificationService = createNotificationService({
    transport,
    timeoutMs: 2_000,
    clock: () => NOW,
    fromAddress: 'no-reply@cybervalida.com',
    fromName: 'Valida',
    replyTo: 'enquiries@cybervalida.com',
    enquiryRecipient: 'enquiries@cybervalida.com',
  });
  const app = createApp({
    config: testConfig(),
    logger: silentLogger(),
    readiness: Readiness.fullyReadyForTests(),
    enquiryRepository: enquiries,
    notificationService,
    clock: () => NOW,
  });
  return { app, enquiries, transport };
}

const postIncident = (app, { body = INCIDENT_BODY, key = randomUUID() } = {}) =>
  request(app).post('/api/v1/enquiries').set('Idempotency-Key', key).send(body);

// ------------------------------------------------------------ validation --

describe('incident validation (server-side, independent)', () => {
  it('accepts the canonical incident body and normalises it into the incident shape', () => {
    const { fieldErrors, value, honeypotTripped } = validateEnquiryBody({ ...INCIDENT_BODY, name: '  Amina Rahman  ' });
    expect(fieldErrors).toEqual([]);
    expect(honeypotTripped).toBe(false);
    expect(value).toEqual({
      name: 'Amina Rahman',
      email: 'amina@example.com',
      company: null,
      topic: 'Incident',
      message: null,
      incident: {
        noticed: INCIDENT_BODY.noticed,
        started: INCIDENT_BODY.started,
        systemsAffected: INCIDENT_BODY.systemsAffected,
      },
      replyRoute: 'phone',
      phone: '+1 604 555 0134',
    });
  });

  it('requires each incident field with its fixed message', () => {
    for (const [field, message] of [
      ['noticed', 'Tell us what you have noticed.'],
      ['started', 'Tell us when it started.'],
      ['systemsAffected', 'Tell us which systems are affected.'],
    ]) {
      const { fieldErrors, value } = validateEnquiryBody({ ...INCIDENT_BODY, [field]: '  ' });
      expect(value).toBeNull();
      expect(fieldErrors).toEqual([{ field, code: 'REQUIRED', message }]);
    }
  });

  it('requires the phone on the incident route (BR-4): missing number, and the email route refused', () => {
    const missing = validateEnquiryBody({ ...INCIDENT_BODY, phone: '' });
    expect(missing.fieldErrors).toEqual([{ field: 'phone', code: 'REQUIRED', message: 'Enter your phone number.' }]);

    const { phone: _phone, ...noPhone } = INCIDENT_BODY;
    const emailRoute = validateEnquiryBody({ ...noPhone, replyRoute: 'email' });
    expect(emailRoute.fieldErrors).toEqual([
      { field: 'replyRoute', code: 'INCIDENT_PHONE_ROUTE', message: 'Incident reports are answered by phone.' },
    ]);
  });

  it('refuses the general shape’s fields on an incident, and the incident fields on a general enquiry', () => {
    const withMessage = validateEnquiryBody({ ...INCIDENT_BODY, message: 'Extra text.' });
    expect(withMessage.fieldErrors).toEqual([
      { field: 'message', code: 'NOT_ACCEPTED', message: "This form contains information that isn't accepted." },
    ]);
    const withCompany = validateEnquiryBody({ ...INCIDENT_BODY, company: 'Northwind Studio' });
    expect(withCompany.fieldErrors.map((e) => e.field)).toEqual(['company']);

    const general = validateEnquiryBody({
      name: 'Amina Rahman',
      email: 'amina@example.com',
      topic: 'Security Engineering',
      message: 'A general question.',
      replyRoute: 'email',
      noticed: 'Something odd.',
    });
    expect(general.fieldErrors).toEqual([
      { field: 'noticed', code: 'NOT_ACCEPTED', message: "This form contains information that isn't accepted." },
    ]);
  });
});

// ---------------------------------------------------------- construction --

describe('incident construction', () => {
  const { value } = validateEnquiryBody(INCIDENT_BODY);

  it('builds a record in the incident shape: block stored, message null, retention stamped', async () => {
    const doc = buildEnquiry({ value, idempotencyKey: randomUUID(), submittedAt: NOW });
    await doc.validate();
    expect(doc.topic).toBe('Incident');
    expect(doc.message).toBeNull();
    expect(doc.incident.toObject()).toEqual({
      noticed: INCIDENT_BODY.noticed,
      started: INCIDENT_BODY.started,
      systemsAffected: INCIDENT_BODY.systemsAffected,
    });
    expect(doc.phone).toBe('+1 604 555 0134');
    expect(doc.retention.retainUntil.getTime()).toBe(NOW.getTime() + ENQUIRY_RETENTION_MS);
  });

  it('the model refuses a mixed shape: a general topic carrying an incident block', async () => {
    const doc = buildEnquiry({
      value: { ...value, topic: 'Security Engineering', message: 'A general question.' },
      idempotencyKey: randomUUID(),
      submittedAt: NOW,
    });
    await expect(doc.validate()).rejects.toThrow();
  });

  it('fingerprints differ when an incident field differs', () => {
    const base = buildEnquiryFingerprint(value);
    const changed = buildEnquiryFingerprint({
      ...value,
      incident: { ...value.incident, started: 'Yesterday evening' },
    });
    expect(changed).not.toBe(base);
  });
});

// -------------------------------------------------------------- template --

describe('incident notification template (BR-2)', () => {
  const rendered = renderEnquiryReceivedInternal({
    enquiryId: 'enquiry-456',
    submittedAt: NOW,
    enquirer: { name: 'Amina Rahman', email: 'amina@example.com', company: null },
    topic: 'Incident',
    message: null,
    incident: {
      noticed: INCIDENT_BODY.noticed,
      started: INCIDENT_BODY.started,
      systemsAffected: INCIDENT_BODY.systemsAffected,
    },
    replyRoute: 'phone',
    phone: '+1 604 555 0134',
  });

  it('subjects the notification exactly on the incident pattern', () => {
    expect(rendered.subject).toBe('🔴 New Website Enquiry — Incident — Amina Rahman');
  });

  it('carries all incident fields, and no company row (the form never asks)', () => {
    expect(rendered.text).toContain('An incident report has arrived.');
    expect(rendered.text).toContain(`What they noticed:\n${INCIDENT_BODY.noticed}`);
    expect(rendered.text).toContain(`When it started: ${INCIDENT_BODY.started}`);
    expect(rendered.text).toContain(`Systems affected: ${INCIDENT_BODY.systemsAffected}`);
    expect(rendered.text).toContain('Phone: +1 604 555 0134');
    expect(rendered.text).not.toContain('Company:');
    expect(rendered.html).toContain('What they noticed');
    expect(rendered.html).toContain('Systems affected');
    expect(rendered.html).not.toContain('>Company<');
  });
});

// ------------------------------------------------------------------ http --

describe('incident submission over HTTP', () => {
  it('accepts, stores the incident shape and sends one notification with the incident subject', async () => {
    const { app, enquiries, transport } = buildIncidentApp();
    const response = await postIncident(app);
    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      success: true,
      data: { status: 'RECEIVED', submittedAt: NOW.toISOString() },
      meta: { requestId: expect.any(String), replayed: false },
    });

    const stored = enquiries.all();
    expect(stored).toHaveLength(1);
    expect(stored[0].topic).toBe('Incident');
    expect(stored[0].message).toBeNull();
    expect(stored[0].incident.noticed).toBe(INCIDENT_BODY.noticed);
    expect(stored[0].notifications.internal.status).toBe('SENT');

    expect(transport.sent).toHaveLength(1);
    expect(transport.sent[0].to).toEqual(['enquiries@cybervalida.com']);
    expect(transport.sent[0].subject).toBe('🔴 New Website Enquiry — Incident — Amina Rahman');
  });

  it('replays the same key without a second record or send, and refuses an incomplete report', async () => {
    const { app, enquiries, transport } = buildIncidentApp();
    const key = randomUUID();
    await postIncident(app, { key });
    const replay = await postIncident(app, { key });
    expect(replay.status).toBe(200);
    expect(enquiries.all()).toHaveLength(1);
    expect(transport.sent).toHaveLength(1);

    const incomplete = await postIncident(app, { body: { ...INCIDENT_BODY, started: '' } });
    expect(incomplete.status).toBe(422);
    expect(incomplete.body.error.fieldErrors.map((e) => e.field)).toEqual(['started']);
    expect(enquiries.all()).toHaveLength(1);
  });

  it('drops a honeypot-tripped incident report silently, storing and sending nothing', async () => {
    const { app, enquiries, transport } = buildIncidentApp();
    const response = await postIncident(app, { body: { ...INCIDENT_BODY, website: 'http://spam.example' } });
    expect(response.status).toBe(201);
    expect(enquiries.all()).toHaveLength(0);
    expect(transport.sent).toHaveLength(0);
  });
});
