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
import { createNotificationService, NOTIFICATION_EVENTS } from '../src/integrations/notifications/notificationService.js';
import { runEnquiryPurge } from '../src/modules/enquiries/enquiry.retention.js';
import { enquiryDueFilter } from '../src/modules/enquiries/enquiry.notifications.js';

/**
 * Phase 4 Step 3 — Enquiries, offline.
 *
 * Real: the full middleware stack (createApp), the submission service,
 * the notifier's claim/send/record cycle, the Notification Service and
 * the branded template. In-memory: the Enquiry repository (the same
 * stand-in pattern as the Apply harness) — persistence, the unique
 * index and concurrency against MongoDB are NOT proven here and the
 * step record says so.
 *
 * No real email is ever sent: the transport is a recording double.
 */

const NOW = new Date('2026-12-14T09:00:00.000Z');

const VALID_BODY = Object.freeze({
  name: 'Amina Rahman',
  email: 'amina@example.com',
  company: 'Northwind Studio',
  topic: 'Security Engineering',
  message: 'We run a customer portal and a small internal API.\nWe would like an outside review before March.',
  replyRoute: 'email',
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

/**
 * In-memory Enquiry repository with the real repository's contract:
 * insert classifies duplicates by key hash; the claim marks the attempt
 * in progress before any send; only the claimant records the outcome.
 */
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

function buildEnquiryApp({ transport = recordingTransport(), enquiries = inMemoryEnquiries(), configOverrides = {} } = {}) {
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
    config: testConfig(configOverrides),
    logger: silentLogger(),
    readiness: Readiness.fullyReadyForTests(),
    enquiryRepository: enquiries,
    notificationService,
    clock: () => NOW,
  });
  return { app, enquiries, transport };
}

const postEnquiry = (app, { body = VALID_BODY, key = randomUUID() } = {}) =>
  request(app).post('/api/v1/enquiries').set('Idempotency-Key', key).send(body);

// ------------------------------------------------------------ validation --

describe('enquiry validation (server-side, independent)', () => {
  it('accepts the canonical valid body and normalises it', () => {
    const { fieldErrors, value, honeypotTripped } = validateEnquiryBody({ ...VALID_BODY, name: '  Amina Rahman  ' });
    expect(fieldErrors).toEqual([]);
    expect(honeypotTripped).toBe(false);
    // Step 6 supersession: the validated value gains the incident block
    // (null for every general enquiry) — the shape is still exact.
    expect(value).toEqual({ ...VALID_BODY, incident: null, phone: null });
  });

  it('requires every required field with fixed messages', () => {
    const { fieldErrors, value } = validateEnquiryBody({});
    expect(value).toBeNull();
    expect(fieldErrors.map((e) => e.field)).toEqual(['name', 'email', 'topic', 'message', 'replyRoute']);
  });

  it('refuses a topic outside the canonical list', () => {
    const { fieldErrors } = validateEnquiryBody({ ...VALID_BODY, topic: 'Penetration testing, cheap' });
    expect(fieldErrors).toEqual([{ field: 'topic', code: 'INVALID_TOPIC', message: 'Choose the closest fit.' }]);
  });

  it('requires a plausible phone for the phone route and refuses a phone on the email route', () => {
    expect(validateEnquiryBody({ ...VALID_BODY, replyRoute: 'phone' }).fieldErrors.map((e) => e.field)).toEqual(['phone']);
    expect(validateEnquiryBody({ ...VALID_BODY, replyRoute: 'phone', phone: '+1 604 555 0134' }).fieldErrors).toEqual([]);
    expect(validateEnquiryBody({ ...VALID_BODY, phone: '+1 604 555 0134' }).fieldErrors.map((e) => e.field)).toEqual(['phone']);
  });

  it('flags the honeypot separately from errors', () => {
    const { fieldErrors, honeypotTripped } = validateEnquiryBody({ ...VALID_BODY, website: 'http://spam.example' });
    expect(fieldErrors).toEqual([]);
    expect(honeypotTripped).toBe(true);
  });

  it('never echoes a submitted value in an error message', () => {
    const { fieldErrors } = validateEnquiryBody({ ...VALID_BODY, email: 'not-an-email-zzz' });
    expect(JSON.stringify(fieldErrors)).not.toContain('not-an-email-zzz');
  });
});

// ------------------------------------------------------------ construction --

describe('enquiry construction', () => {
  it('stamps retention as submittedAt + exactly one year (D7 mechanism)', () => {
    const doc = buildEnquiry({ value: { ...VALID_BODY, phone: null }, idempotencyKey: randomUUID(), submittedAt: NOW });
    expect(doc.retention.policyVersion).toBe('enquiry-1y-v1');
    expect(doc.retention.retainUntil.getTime()).toBe(NOW.getTime() + ENQUIRY_RETENTION_MS);
    expect(doc.notifications.internal.status).toBe('PENDING');
  });

  it('fingerprints differ when any field differs', () => {
    const base = buildEnquiryFingerprint({ ...VALID_BODY, company: null, phone: null });
    expect(buildEnquiryFingerprint({ ...VALID_BODY, company: null, phone: null })).toBe(base);
    expect(buildEnquiryFingerprint({ ...VALID_BODY, company: null, phone: null, topic: 'Secure Software' })).not.toBe(base);
  });
});

// ----------------------------------------------------------------- email --

describe('the branded enquiry notification email (COPY-11)', () => {
  const input = {
    enquiryId: 'enquiry-123',
    submittedAt: NOW,
    enquirer: { name: 'Amina Rahman', email: 'amina@example.com', company: 'Northwind Studio' },
    topic: 'Security Engineering',
    message: 'First line.\nSecond line with <script>alert(1)</script> inside.',
    replyRoute: 'phone',
    phone: '+1 604 555 0134',
  };

  it('uses the exact subject pattern', () => {
    const { subject } = renderEnquiryReceivedInternal(input);
    expect(subject).toBe('🔴 New Website Enquiry — Security Engineering — Amina Rahman');
  });

  it('carries ALL form fields in both parts, escaped, with line breaks kept', () => {
    const { text, html } = renderEnquiryReceivedInternal(input);
    for (const part of [text, html]) {
      expect(part).toContain('Security Engineering');
      expect(part).toContain('Amina Rahman');
      expect(part).toContain('amina@example.com');
      expect(part).toContain('Northwind Studio');
      expect(part).toContain('+1 604 555 0134');
      expect(part).toContain('First line.');
    }
    // The text part carries the message literally (it is not markup);
    // the HTML part must carry it escaped, never as a live tag.
    expect(text).toContain('First line.\nSecond line');
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('cid:'); // the C2 masthead rides along
  });

  it('omits the phone row on the email route and says "Not given" for a missing company', () => {
    const { text } = renderEnquiryReceivedInternal({ ...input, replyRoute: 'email', phone: null, enquirer: { name: 'Amina Rahman', email: 'amina@example.com', company: null } });
    expect(text).not.toContain('Phone:');
    expect(text).toContain('Company: Not given');
    expect(text).toContain('Reply by: Email');
  });
});

describe('notification service — enquiry event', () => {
  it('delivers to the enquiries address with the enquirer as Reply-To', async () => {
    const transport = recordingTransport();
    const service = createNotificationService({
      transport,
      timeoutMs: 2_000,
      clock: () => NOW,
      fromAddress: 'no-reply@cybervalida.com',
      fromName: 'Valida',
      enquiryRecipient: 'enquiries@cybervalida.com',
    });
    const outcome = await service.deliver(NOTIFICATION_EVENTS.ENQUIRY_RECEIVED_INTERNAL, {
      enquiryId: 'enquiry-123',
      submittedAt: NOW,
      enquirer: { name: 'Amina Rahman', email: 'amina@example.com', company: null },
      topic: 'Secure Software',
      message: 'Hello.',
      replyRoute: 'email',
      phone: null,
    });
    expect(outcome.status).toBe('SENT');
    expect(transport.sent).toHaveLength(1);
    const [message] = transport.sent;
    expect(message.to).toEqual(['enquiries@cybervalida.com']);
    expect(message.replyTo).toBe('amina@example.com');
    expect(message.subject).toBe('🔴 New Website Enquiry — Secure Software — Amina Rahman');
    expect(message.metadata).toEqual({ event: 'ENQUIRY_RECEIVED_INTERNAL', enquiryId: 'enquiry-123' });
  });

  it('without a transport, attempts nothing and claims nothing', async () => {
    const service = createNotificationService({ transport: null, timeoutMs: 2_000, enquiryRecipient: 'enquiries@cybervalida.com' });
    const outcome = await service.deliver(NOTIFICATION_EVENTS.ENQUIRY_RECEIVED_INTERNAL, { enquiryId: 'x' });
    expect(outcome).toEqual({ status: 'NOT_ATTEMPTED', reason: 'NOT_CONFIGURED' });
  });
});

// ---------------------------------------------------------------- config --

describe('enquiry recipient configuration', () => {
  it('defaults to the published enquiries address; an explicit value is honoured and lowercased', async () => {
    const { loadConfig } = await import('../src/config/env.js');
    const { TEST_RECRUITMENT_ENV, OFFLINE_TEST_MONGODB_URI } = await import('./helpers.js');
    const base = { ...TEST_RECRUITMENT_ENV, NODE_ENV: 'test', APP_ENV: 'local', PORT: '4100', CORS_ALLOWED_ORIGINS: 'http://localhost:5173', MONGODB_URI: OFFLINE_TEST_MONGODB_URI };
    expect(loadConfig(base).notifications.enquiryRecipient).toBe('enquiries@cybervalida.com');
    expect(loadConfig({ ...base, ENQUIRY_NOTIFICATION_RECIPIENT: 'Enquiries@QA.Example.Test' }).notifications.enquiryRecipient).toBe(
      'enquiries@qa.example.test',
    );
  });

  it('an EXPLICIT enquiry recipient outside the allowlist is refused at startup; the default never vetoes an allowlist', async () => {
    const { checkNotificationSettings } = await import('../src/config/env.js');
    const settings = (overrides = {}) => ({
      provider: 'none',
      apiKey: null,
      fromAddress: null,
      replyTo: null,
      internalRecipient: null,
      enquiryRecipient: 'enquiries@cybervalida.com',
      acknowledgementEnabled: false,
      recipientAllowlist: ['@qa.example.test'],
      ...overrides,
    });
    const rules = (overrides) => checkNotificationSettings(settings(overrides), { isProduction: false }).map(({ variable, rule }) => `${variable}:${rule}`);
    expect(rules({})).toEqual([]);
    expect(rules({ enquiryRecipientExplicit: true })).toEqual(['ENQUIRY_NOTIFICATION_RECIPIENT:ENQUIRY_RECIPIENT_NOT_ALLOWLISTED']);
    expect(rules({ enquiryRecipientExplicit: true, recipientAllowlist: ['@cybervalida.com'] })).toEqual([]);
  });
});

// -------------------------------------------------------------- retention --

describe('the retention purge (D7 mechanism)', () => {
  const fakeRepository = (rows, deletedIds) => ({
    async findExpiredIds({ limit }) {
      return rows.slice(0, limit);
    },
    async deleteExpiredByIds(ids) {
      deletedIds.push(...ids);
      return ids.length;
    },
  });

  it('dry run counts and deletes nothing', async () => {
    const deletedIds = [];
    const report = await runEnquiryPurge({ enquiries: fakeRepository([{ _id: 'a' }, { _id: 'b' }], deletedIds), clock: () => NOW });
    expect(report).toMatchObject({ apply: false, eligible: 2, deleted: 0, policyVersion: 'enquiry-1y-v1' });
    expect(deletedIds).toEqual([]);
  });

  it('apply deletes exactly the expired ids and reports counts only', async () => {
    const deletedIds = [];
    const report = await runEnquiryPurge({ enquiries: fakeRepository([{ _id: 'a' }], deletedIds), clock: () => NOW, apply: true });
    expect(report).toMatchObject({ apply: true, eligible: 1, deleted: 1 });
    expect(deletedIds).toEqual(['a']);
    expect(JSON.stringify(report)).not.toContain('message');
  });
});

// --------------------------------------------------------- retry filter --

describe('enquiry notification due filter', () => {
  it('selects the never-attempted past grace, and stale in-progress only with includeUncertain', () => {
    const policy = { maxAttempts: 5, baseDelayMs: 60_000, staleMs: 120_000 };
    const filter = enquiryDueFilter({ now: NOW, policy });
    expect(filter.$or.length).toBeGreaterThan(0);
    expect(JSON.stringify(filter)).toContain('notifications.internal.status');
    const withUncertain = enquiryDueFilter({ now: NOW, policy, includeUncertain: true });
    expect(withUncertain.$or.length).toBeGreaterThan(filter.$or.length);
  });
});

// ------------------------------------------------------------------- HTTP --

describe('POST /api/v1/enquiries through the real app', () => {
  it('accepts a valid enquiry with 201 and the exact envelope, stores it, and sends ONE branded notification', async () => {
    const { app, enquiries, transport } = buildEnquiryApp();
    const response = await postEnquiry(app);
    expect(response.status).toBe(201);
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.body).toEqual({
      success: true,
      data: { status: 'RECEIVED', submittedAt: NOW.toISOString() },
      meta: { requestId: expect.any(String), replayed: false },
    });

    expect(enquiries.all()).toHaveLength(1);
    const [record] = enquiries.all();
    expect(record.enquirer.emailNormalized).toBe('amina@example.com');
    expect(record.retention.retainUntil.getTime()).toBe(NOW.getTime() + ENQUIRY_RETENTION_MS);
    expect(record.notifications.internal.status).toBe('SENT');
    expect(record.notifications.internal.attemptCount).toBe(1);

    expect(transport.sent).toHaveLength(1);
    expect(transport.sent[0].to).toEqual(['enquiries@cybervalida.com']);
    expect(transport.sent[0].subject).toBe('🔴 New Website Enquiry — Security Engineering — Amina Rahman');
    expect(transport.sent[0].html).toContain('We run a customer portal');
  });

  it('replays the same key + body as 200 replayed, storing and sending nothing twice', async () => {
    const { app, enquiries, transport } = buildEnquiryApp();
    const key = randomUUID();
    await postEnquiry(app, { key });
    const replay = await postEnquiry(app, { key });
    expect(replay.status).toBe(200);
    expect(replay.body.meta.replayed).toBe(true);
    expect(enquiries.all()).toHaveLength(1);
    expect(transport.sent).toHaveLength(1);
  });

  it('refuses the same key with different content as 409', async () => {
    const { app } = buildEnquiryApp();
    const key = randomUUID();
    await postEnquiry(app, { key });
    const conflict = await postEnquiry(app, { key, body: { ...VALID_BODY, topic: 'Secure Software' } });
    expect(conflict.status).toBe(409);
    expect(conflict.body.error.code).toBe('IDEMPOTENCY_KEY_REUSED');
  });

  it('answers 422 with fixed field errors for an invalid body', async () => {
    const { app, enquiries } = buildEnquiryApp();
    const response = await postEnquiry(app, { body: { name: '', email: 'nope', topic: 'Nope', message: '', replyRoute: 'pigeon' } });
    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe('VALIDATION_FAILED');
    expect(response.body.error.fieldErrors.map((e) => e.field)).toEqual(['name', 'email', 'topic', 'message', 'replyRoute']);
    expect(enquiries.all()).toHaveLength(0);
  });

  it('answers 400 without an Idempotency-Key', async () => {
    const { app } = buildEnquiryApp();
    const response = await request(app).post('/api/v1/enquiries').send(VALID_BODY);
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('IDEMPOTENCY_KEY_REQUIRED');
  });

  it('drops a honeypot submission as an ordinary success — nothing stored, nothing sent', async () => {
    const { app, enquiries, transport } = buildEnquiryApp();
    const response = await postEnquiry(app, { body: { ...VALID_BODY, website: 'http://spam.example' } });
    expect(response.status).toBe(201);
    expect(enquiries.all()).toHaveLength(0);
    expect(transport.sent).toHaveLength(0);
  });

  it('rate-limits past the enquiry budget with the route’s own 429', async () => {
    const { app } = buildEnquiryApp({ configOverrides: { enquiryRateLimit: { windowMs: 60_000, max: 2 } } });
    await postEnquiry(app);
    await postEnquiry(app);
    const third = await postEnquiry(app);
    expect(third.status).toBe(429);
    expect(third.body.error.code).toBe('RATE_LIMITED');
  });

  it('acceptance stands when the provider fails — the failure is recorded, never hidden', async () => {
    const failingTransport = {
      name: 'failing-double',
      async verify() {},
      async send() {
        const error = new Error('provider down');
        error.notificationCode = 'PROVIDER_UNAVAILABLE';
        throw error;
      },
    };
    const { app, enquiries } = buildEnquiryApp({ transport: failingTransport });
    const response = await postEnquiry(app);
    expect(response.status).toBe(201);
    const [record] = enquiries.all();
    expect(record.notifications.internal.status).toBe('FAILED');
    expect(record.notifications.internal.lastErrorCode).toBe('PROVIDER_UNAVAILABLE');
  });
});
