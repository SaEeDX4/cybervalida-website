import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import Button from '../components/ui/Button/Button.jsx';
import TextLink from '../components/ui/TextLink/TextLink.jsx';
import Field from '../components/ui/Field/Field.jsx';
import TextInput from '../components/ui/TextInput/TextInput.jsx';
import TextArea from '../components/ui/TextArea/TextArea.jsx';
import Alert from '../components/ui/Alert/Alert.jsx';
import StatusMessage from '../components/ui/StatusMessage/StatusMessage.jsx';
import ValidationSummary from '../features/applications/components/ValidationSummary.jsx';
import useEnquirySubmission, { ENQUIRY_SUBMIT_STATUS } from '../features/enquiries/hooks/useEnquirySubmission.js';
import {
  INCIDENT_TOPIC,
  validateIncidentFieldValue,
  validateIncidentValues,
} from '../features/enquiries/validation/incidentValidation.js';
import { FOCUS_LANDING, useOutcomeFocus } from '../hooks/useFocusLanding.js';
import { ROUTES } from '../routes/paths.js';
import { ENQUIRIES_EMAIL } from './ContactPage.content.js';
import { FORM, SUCCESS } from './IncidentPage.content.js';
import styles from './IncidentEnquiryForm.module.css';

/**
 * The incident report form — Phase 4 Step 6 (GA-1 §4, BR-1/BR-4).
 *
 * The Step 3 enquiry form system (Phase 2 §7.7) carrying the incident
 * shape: the three incident fields first, then name / work email /
 * phone. The topic is fixed to "Incident" and the reply route is
 * fixed to phone — neither is a control here; both are composed into
 * the submission, and the server validates the same shape
 * independently (enquiry.validation.js). The general form's topic
 * select never offers "Incident" (BR-1): this route is the only door
 * to the incident shape.
 *
 * Behaviour is the Contact form's, obligation for obligation:
 *   A-05 — a failed submit moves focus to the error summary, and the
 *     page performs the landing scroll itself; summary links move
 *     focus into their field.
 *   A-11 — success replaces the form; focus lands on the success
 *     heading, never dropped to <body>.
 *   A-10 — the honeypot input is DISABLED in normal use and enabled
 *     only at submit time, when its DOM value is read into the
 *     payload.
 *   P10 — validate on blur; re-validate on change once errored; the
 *     success check is drawn; never a shake.
 *
 * ANALYTICS: the enquiry_start / enquiry_submit counters are pinned
 * to /contact by the Step 0 allowlist (beacon.js EVENT_ROUTE_RULES),
 * so this form fires neither — the door click is this route's
 * measurable. Extending the counters is a Step 0-table change, not
 * this step's.
 *
 * PERSONAL DATA: form state lives in memory only — nothing is written
 * to storage or the URL, and no value is logged.
 */

const EMPTY_VALUES = { noticed: '', started: '', systemsAffected: '', name: '', email: '', phone: '' };

/** Field ids, shared by the controls and the summary's links. */
const FIELD_IDS = {
  noticed: 'incident-noticed',
  started: 'incident-started',
  systemsAffected: 'incident-systems',
  name: 'incident-name',
  email: 'incident-email',
  phone: 'incident-phone',
};

/** The mailto fallback for this route: the published address with the incident subject the page asks for (GA-1 §6.3), set by construction. */
const INCIDENT_MAILTO = `mailto:${ENQUIRIES_EMAIL}?subject=Incident`;

/** The drawn success check (P10) — the Contact form's drawing, in this form's sheet. */
function DrawnCheck() {
  return (
    <svg className={styles.checkSvg} viewBox="0 0 52 52" aria-hidden="true" focusable="false">
      <circle className={styles.checkCircle} cx="26" cy="26" r="24" fill="none" />
      <path className={styles.checkMark} fill="none" d="M14 27l8 8 16-16" />
    </svg>
  );
}

export default function IncidentEnquiryForm() {
  const [values, setValues] = useState(EMPTY_VALUES);
  const [clientErrors, setClientErrors] = useState({});
  const [showSummary, setShowSummary] = useState(false);
  const summaryRef = useRef(null);
  const honeypotRef = useRef(null);

  const submission = useEnquirySubmission();
  useOutcomeFocus(submission.status, [ENQUIRY_SUBMIT_STATUS.SUCCESS]);

  // The merged error for a field, exactly as the Contact form merges:
  // the client's message wins whenever the field's CURRENT value is
  // client-invalid; the server's message is the fallback.
  const errors = useMemo(() => {
    const merged = { ...clientErrors };
    for (const field of Object.keys(submission.fieldErrors)) {
      merged[field] = validateIncidentFieldValue(field, values) ?? submission.fieldErrors[field];
    }
    return merged;
  }, [clientErrors, submission.fieldErrors, values]);

  const serverValidationFailed = submission.status === ENQUIRY_SUBMIT_STATUS.FIELD_ERRORS;
  const summaryVisible = (showSummary || serverValidationFailed) && Object.keys(errors).length > 0;

  // A-05: focus the summary and perform the landing scroll (see the
  // Contact form for the race this supersedes).
  useEffect(() => {
    if (!summaryVisible) return;
    const summary = summaryRef.current;
    if (!summary) return;
    summary.focus({ preventScroll: true });
    summary.scrollIntoView({ block: 'start' });
  }, [summaryVisible]);

  const setValue = (name, value) => {
    const next = { ...values, [name]: value };
    setValues(next);
    // Editing ends the previous logical submission and retires the
    // server's word on this field (the Contact form's rule).
    submission.beginNewLogicalSubmission();
    submission.clearFieldError(name);
    // Re-validate on change once errored (§7.7).
    setClientErrors((previous) => {
      if (!Object.hasOwn(previous, name)) return previous;
      const message = validateIncidentFieldValue(name, next);
      if (!message) {
        const { [name]: _forgotten, ...rest } = previous;
        return rest;
      }
      return { ...previous, [name]: message };
    });
  };

  const handleBlur = (name) => {
    const message = validateIncidentFieldValue(name, values);
    setClientErrors((previous) => {
      if (!message) {
        if (!Object.hasOwn(previous, name)) return previous;
        const { [name]: _forgotten, ...rest } = previous;
        return rest;
      }
      return { ...previous, [name]: message };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submission.isSubmitting) return;

    const found = validateIncidentValues(values);
    setClientErrors(found);
    if (Object.keys(found).length > 0) {
      setShowSummary(true);
      return;
    }
    setShowSummary(false);

    // A-10: the honeypot is enabled only now, and read from the DOM.
    let website = '';
    if (honeypotRef.current) {
      honeypotRef.current.disabled = false;
      website = honeypotRef.current.value;
    }

    await submission.submit({ ...values, topic: INCIDENT_TOPIC, replyRoute: 'phone', website });
  };

  // A-05, second half: a summary link moves focus INTO its field.
  const handleSummaryClick = (event) => {
    const anchor = event.target.closest?.('a[href^="#"]');
    if (!anchor) return;
    const target = document.getElementById(anchor.getAttribute('href').slice(1));
    if (target) {
      event.preventDefault();
      target.focus();
    }
  };

  const summaryItems = Object.entries(errors).map(([field, message]) => ({ id: FIELD_IDS[field], message }));

  const isSubmitting = submission.isSubmitting;
  const hasFailedSubmission =
    submission.status === ENQUIRY_SUBMIT_STATUS.FAILED || submission.status === ENQUIRY_SUBMIT_STATUS.RATE_LIMITED;

  if (submission.status === ENQUIRY_SUBMIT_STATUS.SUCCESS) {
    return (
      <div className={styles.successPanel} data-testid="incident-success">
        <DrawnCheck />
        <h2 {...FOCUS_LANDING} className="t-title3">
          {SUCCESS.heading}
        </h2>
        <p className="t-body">{SUCCESS.body}</p>
        <p className="t-body">
          {SUCCESS.followUp} <TextLink href={INCIDENT_MAILTO}>{ENQUIRIES_EMAIL}</TextLink> {SUCCESS.followUpSuffix}
        </p>
      </div>
    );
  }

  return (
    <>
      <h2 className="t-title3">{FORM.heading}</h2>
      <p className={`t-body-sm ${styles.lede}`}>{FORM.lede}</p>

      {summaryVisible ? (
        <div onClick={handleSummaryClick}>
          <ValidationSummary
            ref={summaryRef}
            heading={FORM.validationSummary.heading}
            body={FORM.validationSummary.body}
            items={summaryItems}
          />
        </div>
      ) : null}

      {submission.status === ENQUIRY_SUBMIT_STATUS.FAILED ? (
        <Alert tone="error" title={FORM.failure.heading} data-testid="incident-failed">
          {FORM.failure.body} <TextLink href={INCIDENT_MAILTO}>{ENQUIRIES_EMAIL}</TextLink>.
        </Alert>
      ) : null}

      {submission.status === ENQUIRY_SUBMIT_STATUS.RATE_LIMITED ? (
        <Alert tone="warning" title={FORM.failure.heading} data-testid="incident-ratelimited">
          {FORM.rateLimited}
        </Alert>
      ) : null}

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {/* A-10: aria-hidden container + a DISABLED input; enabled only at submit time. */}
        <div className={styles.honeypot} aria-hidden="true">
          <label htmlFor="incident-website">{FORM.honeypot.label}</label>
          <input ref={honeypotRef} id="incident-website" name="website" type="text" tabIndex={-1} autoComplete="off" disabled />
        </div>

        <Field id={FIELD_IDS.noticed} label={FORM.noticed.label} description={FORM.noticed.helper} required error={errors.noticed}>
          {(props) => (
            <TextArea
              {...props}
              rows={5}
              value={values.noticed}
              disabled={isSubmitting}
              onChange={(event) => setValue('noticed', event.target.value)}
              onBlur={() => handleBlur('noticed')}
            />
          )}
        </Field>

        <Field id={FIELD_IDS.started} label={FORM.started.label} description={FORM.started.helper} required error={errors.started}>
          {(props) => (
            <TextInput
              {...props}
              value={values.started}
              disabled={isSubmitting}
              onChange={(event) => setValue('started', event.target.value)}
              onBlur={() => handleBlur('started')}
            />
          )}
        </Field>

        <Field id={FIELD_IDS.systemsAffected} label={FORM.systems.label} required error={errors.systemsAffected}>
          {(props) => (
            <TextInput
              {...props}
              value={values.systemsAffected}
              disabled={isSubmitting}
              onChange={(event) => setValue('systemsAffected', event.target.value)}
              onBlur={() => handleBlur('systemsAffected')}
            />
          )}
        </Field>

        <Field id={FIELD_IDS.name} label={FORM.name.label} required error={errors.name}>
          {(props) => (
            <TextInput
              {...props}
              autoComplete="name"
              value={values.name}
              disabled={isSubmitting}
              onChange={(event) => setValue('name', event.target.value)}
              onBlur={() => handleBlur('name')}
            />
          )}
        </Field>

        <Field id={FIELD_IDS.email} label={FORM.email.label} required error={errors.email}>
          {(props) => (
            <TextInput
              {...props}
              type="email"
              autoComplete="email"
              value={values.email}
              disabled={isSubmitting}
              onChange={(event) => setValue('email', event.target.value)}
              onBlur={() => handleBlur('email')}
            />
          )}
        </Field>

        <Field id={FIELD_IDS.phone} label={FORM.phone.label} description={FORM.phone.helper} required error={errors.phone}>
          {(props) => (
            <TextInput
              {...props}
              type="tel"
              autoComplete="tel"
              value={values.phone}
              disabled={isSubmitting}
              onChange={(event) => setValue('phone', event.target.value)}
              onBlur={() => handleBlur('phone')}
            />
          )}
        </Field>

        <p className={`t-body-sm ${styles.privacy}`}>
          {FORM.privacy.body}{' '}
          <TextLink as={Link} to={ROUTES.PRIVACY}>
            {FORM.privacy.linkLabel}
          </TextLink>
          .
        </p>

        <div className={styles.actions}>
          <Button type="submit" variant="primary" size="large" className={styles.submit} loading={isSubmitting}>
            {isSubmitting ? FORM.submitting : hasFailedSubmission ? FORM.failure.cta : FORM.submit}
          </Button>
          <StatusMessage visible={false}>{isSubmitting ? FORM.submittingStatus : ''}</StatusMessage>
        </div>
      </form>
    </>
  );
}
