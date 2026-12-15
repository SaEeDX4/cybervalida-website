import mongoose from 'mongoose';
import { isSyntacticallyValidEmail, normalizeEmail, NOTIFICATION_STATUSES } from './Application.js';
import { restrictToValidatedSaves } from './writeGuards.js';

/**
 * Enquiry — Phase 4 Step 3 (the website contact form's record).
 *
 * Mirrors the Application model's discipline (Doc 10): strict schema,
 * validated saves only, hashes instead of raw idempotency keys, a
 * notification channel whose stored error is a SAFE classification only,
 * and a retention block that is a MECHANISM, not a note — every record
 * carries the policy version and the exact instant after which the purge
 * job (modules/enquiries/enquiry.retention.js) must delete it.
 *
 * DATA MINIMISATION (Phase 4 plan §7.2): the document stores exactly the
 * fields of the form that was submitted — for the general enquiry form:
 * name, email, optional company, topic, message, reply route and (only
 * for the phone route) phone; for the incident route (Phase 4 Step 6,
 * GA-1 §4): name, email, phone, and the incident block (what was
 * noticed, when it started, which systems are affected) in place of the
 * message and company. The honeypot value is never stored: a submission
 * that fills it is dropped before a document exists.
 * No IP address, user agent or fingerprint of the visitor is kept.
 */

/**
 * The topic values the endpoint accepts: the seven canonical service
 * titles (COPY-16) plus the two honest fallbacks — the general form's
 * select offers exactly those nine — plus the incident route's fixed
 * topic (Step 6, BR-1), which the general select never offers: the
 * incident form carries it as a fixed value, not a choice.
 */
export const ENQUIRY_TOPICS = Object.freeze([
  'Security Engineering',
  'Secure Software',
  'Application Security',
  'Identity & Access Security',
  'Cloud & Infrastructure Security',
  'Vulnerability Management',
  'Security R&D',
  'Not sure yet',
  'Something else',
  'Incident',
]);

/** The incident route's fixed topic value (GA-1 §4; build requirement BR-1). */
export const INCIDENT_TOPIC = 'Incident';

export const ENQUIRY_REPLY_ROUTES = Object.freeze(['email', 'phone']);

/** The retention policy this step ships: one year from submission (owner decision D7). */
export const ENQUIRY_RETENTION_POLICY_VERSION = 'enquiry-1y-v1';
export const ENQUIRY_RETENTION_MS = 365 * 24 * 60 * 60 * 1000;

const enquirerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    email: {
      type: String,
      required: true,
      trim: true,
      maxlength: 254,
      validate: { validator: isSyntacticallyValidEmail, message: 'email must be syntactically valid' },
    },
    emailNormalized: { type: String, required: true, trim: true, maxlength: 254 },
    company: { type: String, default: null, trim: true, maxlength: 120 },
  },
  { _id: false },
);

const idempotencySchema = new mongoose.Schema(
  {
    // Hashes only (Doc 10 section 112, as for Application): the raw key and
    // the canonical payload are never persisted.
    keyHash: { type: String, required: true, match: /^[0-9a-f]{64}$/ },
    requestFingerprintHash: { type: String, required: true, match: /^[0-9a-f]{64}$/ },
  },
  { _id: false },
);

/* The Application model's channel shape, verbatim in discipline: a safe
 * classification only — never a provider response or message content. */
const notificationChannelSchema = new mongoose.Schema(
  {
    status: { type: String, required: true, enum: NOTIFICATION_STATUSES, default: 'PENDING' },
    attemptCount: { type: Number, required: true, default: 0, min: 0 },
    lastAttemptAt: { type: Date, default: null },
    sentAt: { type: Date, default: null },
    lastErrorCode: { type: String, default: null, maxlength: 80 },
    lastStatusCode: { type: String, default: null, match: /^[245]\.\d{1,3}\.\d{1,3}$/ },
  },
  { _id: false },
);

/* The incident route's intake block (GA-1 §4): exactly what triage
 * needs — what was noticed, when it started, which systems are
 * affected. Present exactly when the topic is the incident topic; the
 * pre-validate invariant below keeps the two in step, as it does for
 * the phone route's number. */
const incidentSchema = new mongoose.Schema(
  {
    noticed: { type: String, required: true, trim: true, minlength: 1, maxlength: 5000 },
    started: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
    systemsAffected: { type: String, required: true, trim: true, minlength: 1, maxlength: 500 },
  },
  { _id: false },
);

const notificationsSchema = new mongoose.Schema(
  {
    internal: { type: notificationChannelSchema, required: true, default: () => ({}) },
  },
  { _id: false },
);

const retentionSchema = new mongoose.Schema(
  {
    policyVersion: { type: String, required: true, enum: [ENQUIRY_RETENTION_POLICY_VERSION] },
    retainUntil: { type: Date, required: true },
  },
  { _id: false },
);

const enquirySchema = new mongoose.Schema(
  {
    enquirer: { type: enquirerSchema, required: true },
    topic: { type: String, required: true, enum: ENQUIRY_TOPICS },
    // The general form's free-text message. An incident report carries
    // the incident block instead, so the message is required exactly
    // when the topic is not the incident topic (the invariant below
    // holds the two shapes apart).
    message: {
      type: String,
      trim: true,
      minlength: 1,
      maxlength: 5000,
      default: null,
      required: function messageRequired() {
        return this.topic !== INCIDENT_TOPIC;
      },
    },
    incident: { type: incidentSchema, default: null },
    replyRoute: { type: String, required: true, enum: ENQUIRY_REPLY_ROUTES },
    // Present exactly when the visitor asked for a phone reply; the
    // pre-validate invariant below keeps the two in step.
    phone: { type: String, default: null, trim: true, maxlength: 32 },
    submittedAt: { type: Date, required: true },
    idempotency: { type: idempotencySchema, required: true },
    notifications: { type: notificationsSchema, required: true, default: () => ({}) },
    retention: { type: retentionSchema, required: true },
  },
  {
    timestamps: true,
    strict: 'throw',
  },
);

enquirySchema.pre('validate', function deriveNormalizedEmail() {
  if (typeof this.enquirer?.email === 'string') {
    this.enquirer.emailNormalized = normalizeEmail(this.enquirer.email);
  }
});

enquirySchema.pre('validate', function enforceReplyRouteShape() {
  if (this.replyRoute === 'phone') {
    if (typeof this.phone !== 'string' || this.phone.trim() === '') {
      this.invalidate('phone', 'a phone reply requires a phone number');
    }
  } else if (this.replyRoute === 'email') {
    if (this.phone !== null && this.phone !== undefined) {
      this.invalidate('phone', 'a phone number is stored only for a phone reply');
    }
  }
});

enquirySchema.pre('validate', function enforceIncidentShape() {
  // The two submission shapes never mix (GA-1 §4): an incident report
  // carries the incident block and no message; every other topic
  // carries a message and no incident block.
  if (this.topic === INCIDENT_TOPIC) {
    if (this.incident === null || this.incident === undefined) {
      this.invalidate('incident', 'an incident report requires the incident block');
    }
    if (this.message !== null && this.message !== undefined) {
      this.invalidate('message', 'an incident report carries the incident block, not a message');
    }
  } else {
    if (this.incident !== null && this.incident !== undefined) {
      this.invalidate('incident', 'the incident block belongs to an incident report');
    }
  }
});

enquirySchema.pre('validate', function enforceRetentionWindow() {
  // The purge deletes by this instant; it must be exactly the policy's
  // one year after submission, never an operator-chosen date.
  if (this.submittedAt instanceof Date && this.retention?.retainUntil instanceof Date) {
    if (this.retention.retainUntil.getTime() !== this.submittedAt.getTime() + ENQUIRY_RETENTION_MS) {
      this.invalidate('retention.retainUntil', 'retainUntil must be submittedAt plus the retention period');
    }
  }
});

restrictToValidatedSaves(enquirySchema, { model: 'Enquiry' });

export const Enquiry = mongoose.models.Enquiry ?? mongoose.model('Enquiry', enquirySchema);
export { enquirySchema };
