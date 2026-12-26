import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import Container from '../components/layout/Container/Container.jsx';
import Section from '../components/layout/Section/Section.jsx';
import Button from '../components/ui/Button/Button.jsx';
import TextLink from '../components/ui/TextLink/TextLink.jsx';
import Surface from '../components/ui/Surface/Surface.jsx';
import Field from '../components/ui/Field/Field.jsx';
import TextInput from '../components/ui/TextInput/TextInput.jsx';
import TextArea from '../components/ui/TextArea/TextArea.jsx';
import Select from '../components/ui/Select/Select.jsx';
import Alert from '../components/ui/Alert/Alert.jsx';
import Icon from '../components/ui/Icon/Icon.jsx';
import StatusMessage from '../components/ui/StatusMessage/StatusMessage.jsx';
import PageMeta from '../components/seo/PageMeta.jsx';
import HeroTask from '../components/heroes/HeroTask.jsx';
import MExpect from '../components/content/MExpect/MExpect.jsx';
import MFacts from '../components/content/MFacts/MFacts.jsx';
import ValidationSummary from '../features/applications/components/ValidationSummary.jsx';
import useEnquirySubmission, { ENQUIRY_SUBMIT_STATUS } from '../features/enquiries/hooks/useEnquirySubmission.js';
import {
  ENQUIRY_TOPICS,
  validateEnquiry,
  validateEnquiryField,
} from '../features/enquiries/validation/enquiryValidation.js';
import { FOCUS_LANDING, useOutcomeFocus } from '../hooks/useFocusLanding.js';
import { MOTION } from '../styles/motion.js';
import { trackJourneyEvent } from '../features/analytics/beacon.js';
import { CONTACT_HEAD } from '../seo/heads/contact.js';
import { ROUTES } from '../routes/paths.js';
import {
  CAREERS_EMAIL,
  COMPANY_ADDRESS_HEADING,
  COMPANY_ADDRESS_LINES,
  CONTACT_EYEBROW,
  CONTACT_HEADING,
  CONTACT_STANDFIRST,
  DISCLOSURE,
  ENQUIRIES_EMAIL,
  ENQUIRY_FORM_ID,
  EXPECT,
  FORM,
  GENERAL_ENQUIRIES_ID,
  INCIDENT_BLOCK,
  MAILTO_CARD,
  RECRUITMENT,
  SUCCESS,
} from './ContactPage.content.js';
import styles from './ContactPage.module.css';

/**
 * Contact — Phase 4 Step 3.
 *
 * The programme's conversion endpoint (Phase 1 §4): the enquiry form is
 * the primary route; the published mailto is a permanent, visible
 * alternative beside it; recruitment keeps its own mailbox below.
 *
 * BEHAVIOUR (Phase 2 §7.7; register obligations discharged here):
 *   A-05 — a failed submit moves focus to the error summary; summary
 *     links move focus into their field (the page guarantees the move
 *     itself, not just the anchor jump); field errors are announced
 *     via aria-describedby (the Field component's wiring).
 *   A-11 — success replaces the form; focus lands on the success
 *     heading (useOutcomeFocus), never dropped to <body>.
 *   A-10 — the honeypot input is DISABLED in normal use (so it is not
 *     focusable inside its aria-hidden container — axe reports zero
 *     aria-hidden-focus) and is enabled only at submit time, when its
 *     DOM value is read into the payload: the spam function is intact.
 *   C-4 — one error dialect: the summary and the server-error banner
 *     are the same Alert error tone (tinted surface, error border,
 *     alert icon).
 *   C-6 — the reply-route radio is crafted: a custom pill + drawn dot
 *     over a native, focusable radio input. No default dot survives.
 *   P10 — validate on blur; re-validate on change once errored; the
 *     success check is drawn (the --dur-check token, pattern-fixed);
 *     never a shake.
 *   P6 — Magnetic North on the submit CTA (see useMagneticNorth).
 *
 * PERSONAL DATA: form state lives in memory only — nothing is written
 * to storage or the URL, and no value is logged.
 */

const EMPTY_VALUES = { name: '', email: '', company: '', topic: '', message: '', replyRoute: '', phone: '' };

/** Field ids, shared by the controls and the summary's links. */
const FIELD_IDS = {
  name: 'enquiry-name',
  email: 'enquiry-email',
  company: 'enquiry-company',
  topic: 'enquiry-topic',
  message: 'enquiry-message',
  replyRoute: 'enquiry-reply-email',
  phone: 'enquiry-phone',
};

/**
 * P6 — Magnetic North (motion register): the primary CTA translates at
 * most 6 px toward the pointer inside its hover zone and springs back
 * on leave. The pointer is never replaced or hidden. Gated in code:
 * fine pointers only, and never under reduced motion (the §8.4
 * end-state is the plain hover state). The spring is a rAF lerp
 * implementing the register's --spring-soft behaviour (~170 / 26); its
 * constants are single-sourced in the token layer's JS mirror
 * (styles/motion.js, MOTION.magnetic* — CR-F-017). PERF-06's trace on
 * this surface is WS-PERF's.
 */
function useMagneticNorth() {
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const frameRef = useRef(null);
  const elementRef = useRef(null);

  const tick = useCallback(() => {
    const element = elementRef.current;
    if (!element) return;
    const target = targetRef.current;
    const current = currentRef.current;
    current.x += (target.x - current.x) * MOTION.magneticLerp;
    current.y += (target.y - current.y) * MOTION.magneticLerp;
    if (Math.abs(target.x - current.x) < 0.05 && Math.abs(target.y - current.y) < 0.05) {
      current.x = target.x;
      current.y = target.y;
    }
    element.style.transform = `translate(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px)`;
    if (current.x !== target.x || current.y !== target.y) {
      frameRef.current = requestAnimationFrame(tick);
    } else {
      frameRef.current = null;
    }
  }, []);

  const kick = useCallback(() => {
    if (frameRef.current === null) frameRef.current = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(
    () => () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    },
    [],
  );

  const enabled =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: fine)').matches &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

  const handlers = enabled
    ? {
        onPointerMove: (event) => {
          const element = elementRef.current;
          if (!element) return;
          const rect = element.getBoundingClientRect();
          const relX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
          const relY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
          targetRef.current = {
            x: Math.max(-1, Math.min(1, relX)) * MOTION.magneticMaxX,
            y: Math.max(-1, Math.min(1, relY)) * MOTION.magneticMaxY,
          };
          kick();
        },
        onPointerLeave: () => {
          targetRef.current = { x: 0, y: 0 };
          kick();
        },
      }
    : {};

  return { ref: elementRef, handlers };
}

/** The drawn success check (P10): an SVG stroke drawn over the --dur-check token; fully drawn at rest and under reduced motion. */
function DrawnCheck() {
  return (
    <svg className={styles.checkSvg} viewBox="0 0 52 52" aria-hidden="true" focusable="false">
      <circle className={styles.checkCircle} cx="26" cy="26" r="24" fill="none" />
      <path className={styles.checkMark} fill="none" d="M14 27l8 8 16-16" />
    </svg>
  );
}

export default function ContactPage() {
  const [values, setValues] = useState(EMPTY_VALUES);
  const [clientErrors, setClientErrors] = useState({});
  const [showSummary, setShowSummary] = useState(false);
  const summaryRef = useRef(null);
  const honeypotRef = useRef(null);
  const startedRef = useRef(false);
  const magnetic = useMagneticNorth();

  const submission = useEnquirySubmission();
  useOutcomeFocus(submission.status, [ENQUIRY_SUBMIT_STATUS.SUCCESS]);

  // The merged error for a field the server reported on: the client's
  // message wins whenever the field's CURRENT value is client-invalid;
  // the server's message is the fallback for fields the client cannot
  // judge (e.g. PHONE_NOT_USED, for which the client returns null).
  const errors = useMemo(() => {
    const merged = { ...clientErrors };
    for (const field of Object.keys(submission.fieldErrors)) {
      merged[field] = validateEnquiryField(field, values) ?? submission.fieldErrors[field];
    }
    return merged;
  }, [clientErrors, submission.fieldErrors, values]);

  const serverValidationFailed = submission.status === ENQUIRY_SUBMIT_STATUS.FIELD_ERRORS;
  const summaryVisible = (showSummary || serverValidationFailed) && Object.keys(errors).length > 0;

  // A-05: when the summary appears, focus moves to it — and the page
  // performs the landing scroll itself. A bare focus() loses the race
  // at desktop geometry: the smooth scroll already in flight toward
  // the submit button (focus had just landed there) runs on while the
  // summary is inserted above it, and the focused summary settles
  // entirely above the viewport (WS-A11Y settle probe, Step 3).
  // Focusing with preventScroll and then scrolling the summary into
  // view supersedes that in-flight scroll; the root scroll-padding
  // lands it below the sticky header.
  useEffect(() => {
    if (!summaryVisible) return;
    const summary = summaryRef.current;
    if (!summary) return;
    summary.focus({ preventScroll: true });
    summary.scrollIntoView({ block: 'start' });
  }, [summaryVisible]);

  const markStarted = () => {
    if (!startedRef.current) {
      startedRef.current = true;
      trackJourneyEvent('enquiry_start', ROUTES.CONTACT);
    }
  };

  const setValue = (name, value) => {
    markStarted();
    const next = { ...values, [name]: value };
    setValues(next);
    // Editing ends the previous logical submission (a fresh key next
    // time) and retires the server's word on this field (Apply's C3).
    submission.beginNewLogicalSubmission();
    submission.clearFieldError(name);
    // Re-validate on change once errored (§7.7); untouched, unerrored
    // fields are left alone until blur or submit.
    setClientErrors((previous) => {
      if (!Object.hasOwn(previous, name)) return previous;
      const message = validateEnquiryField(name, next);
      if (!message) {
        const { [name]: _forgotten, ...rest } = previous;
        return rest;
      }
      return { ...previous, [name]: message };
    });
    // The phone field belongs to the phone route: switching route
    // retires its error with it.
    if (name === 'replyRoute') {
      submission.clearFieldError('phone');
      setClientErrors((previous) => {
        if (!Object.hasOwn(previous, 'phone')) return previous;
        const { phone: _forgotten, ...rest } = previous;
        return rest;
      });
    }
  };

  const handleBlur = (name) => {
    const message = validateEnquiryField(name, values);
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

    const found = validateEnquiry(values);
    setClientErrors(found);
    if (Object.keys(found).length > 0) {
      setShowSummary(true);
      return;
    }
    setShowSummary(false);

    // A-10: the honeypot is enabled only now, and read from the DOM —
    // a person never filled it (it was disabled); a script that set
    // its value anyway is read exactly as a browser would send it.
    let website = '';
    if (honeypotRef.current) {
      honeypotRef.current.disabled = false;
      website = honeypotRef.current.value;
    }

    trackJourneyEvent('enquiry_submit', ROUTES.CONTACT);
    await submission.submit({ ...values, website });
  };

  // A-05, second half: a summary link moves focus INTO its field — the
  // page performs the move itself rather than trusting the anchor jump.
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

  return (
    <>
      <PageMeta {...CONTACT_HEAD} />
      <Section spacing="lg">
        <Container width="standard">
          <p className={`t-label ${styles.eyebrow}`}>{CONTACT_EYEBROW}</p>
          <HeroTask title={CONTACT_HEADING} standfirst={CONTACT_STANDFIRST} />

          {/* The incident block (Step 6 addendum, GA-1 §6.5): above
              the general enquiry form, on the raised surface so it
              reads as its own block, calm by the door's rule — a live
              incident does not belong in the two-business-day queue.
              Its action is a door mounting and carries the BR-5
              measurement mark, like the Services band's action. */}
          <section className={styles.incidentSection} aria-labelledby="contact-incident-heading">
            <Surface level="raised" className={styles.incidentCard}>
              <h2 id="contact-incident-heading" className="t-title3">
                {INCIDENT_BLOCK.heading}
              </h2>
              <p className="t-body">{INCIDENT_BLOCK.body}</p>
              <p className="t-body">{INCIDENT_BLOCK.route}</p>
              <p>
                <TextLink
                  as={Link}
                  to={ROUTES.UNDER_ATTACK}
                  className={styles.incidentLink}
                  data-measure-event="emergency_door_click"
                  data-measure-route={ROUTES.CONTACT}
                >
                  {INCIDENT_BLOCK.cta}
                </TextLink>
              </p>
            </Surface>
          </section>

          <section id={GENERAL_ENQUIRIES_ID} className={styles.enquirySection} aria-label={FORM.heading}>
            <div
              className={`${styles.grid} ${
                submission.status === ENQUIRY_SUBMIT_STATUS.SUCCESS ? styles.gridSuccess : ''
              }`.trim()}
            >
              <Surface className={styles.formCard}>
                {submission.status === ENQUIRY_SUBMIT_STATUS.SUCCESS ? (
                  <div className={styles.successPanel} data-testid="enquiry-success">
                    <DrawnCheck />
                    <h2 {...FOCUS_LANDING} className="t-title3">
                      {SUCCESS.heading}
                    </h2>
                    {/* A-23: no live-region echo of the heading — the
                        heading carries the announcement itself because
                        it receives focus (useFocusLanding's contract:
                        a paired status message would have to carry
                        different text, and a second channel here would
                        only repeat the outcome). */}
                    <p className="t-body">
                      {SUCCESS.body}{' '}
                      <TextLink as={Link} to={ROUTES.HOW_WE_BUILD}>
                        {SUCCESS.standardLinkLabel}
                      </TextLink>
                      .
                    </p>
                    <p className="t-body">
                      {SUCCESS.followUp}{' '}
                      <TextLink href={`mailto:${ENQUIRIES_EMAIL}`}>{ENQUIRIES_EMAIL}</TextLink>{' '}
                      {SUCCESS.followUpSuffix}
                    </p>
                  </div>
                ) : (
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
                      <Alert tone="error" title={FORM.failure.heading} data-testid="enquiry-failed">
                        {FORM.failure.body}{' '}
                        <TextLink href={`mailto:${ENQUIRIES_EMAIL}`}>{ENQUIRIES_EMAIL}</TextLink>.
                      </Alert>
                    ) : null}

                    {submission.status === ENQUIRY_SUBMIT_STATUS.RATE_LIMITED ? (
                      <Alert tone="warning" title={FORM.failure.heading} data-testid="enquiry-ratelimited">
                        {FORM.rateLimited}
                      </Alert>
                    ) : null}

                    <form id={ENQUIRY_FORM_ID} className={styles.form} onSubmit={handleSubmit} noValidate>
                      {/* A-10: aria-hidden container + a DISABLED input (not
                          focusable, so axe reports no aria-hidden-focus).
                          Enabled only at submit time; see handleSubmit. */}
                      <div className={styles.honeypot} aria-hidden="true">
                        <label htmlFor="enquiry-website">{FORM.honeypot.label}</label>
                        <input
                          ref={honeypotRef}
                          id="enquiry-website"
                          name="website"
                          type="text"
                          tabIndex={-1}
                          autoComplete="off"
                          disabled
                        />
                      </div>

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

                      <Field
                        id={FIELD_IDS.company}
                        label={FORM.company.label}
                        optionalText={FORM.company.optionalText}
                        error={errors.company}
                      >
                        {(props) => (
                          <TextInput
                            {...props}
                            autoComplete="organization"
                            value={values.company}
                            disabled={isSubmitting}
                            onChange={(event) => setValue('company', event.target.value)}
                            onBlur={() => handleBlur('company')}
                          />
                        )}
                      </Field>

                      <Field id={FIELD_IDS.topic} label={FORM.topic.label} required error={errors.topic}>
                        {(props) => (
                          <Select
                            {...props}
                            value={values.topic}
                            disabled={isSubmitting}
                            onChange={(event) => setValue('topic', event.target.value)}
                            onBlur={() => handleBlur('topic')}
                          >
                            <option value="">{FORM.topic.placeholder}</option>
                            {ENQUIRY_TOPICS.map((topic) => (
                              <option key={topic} value={topic}>
                                {topic}
                              </option>
                            ))}
                          </Select>
                        )}
                      </Field>

                      <Field
                        id={FIELD_IDS.message}
                        label={FORM.message.label}
                        description={FORM.message.helper}
                        required
                        error={errors.message}
                      >
                        {(props) => (
                          <TextArea
                            {...props}
                            rows={6}
                            value={values.message}
                            disabled={isSubmitting}
                            onChange={(event) => setValue('message', event.target.value)}
                            onBlur={() => handleBlur('message')}
                          />
                        )}
                      </Field>

                      <fieldset className={styles.replyGroup}>
                        <legend className="t-label">
                          {FORM.replyRoute.legend}{' '}
                          <span className={styles.required} aria-hidden="true">
                            *
                          </span>
                          <span className="visually-hidden"> (required)</span>
                        </legend>
                        <div className={styles.replyOptions}>
                          {[
                            { value: 'email', label: FORM.replyRoute.email, id: FIELD_IDS.replyRoute },
                            { value: 'phone', label: FORM.replyRoute.phone, id: 'enquiry-reply-phone' },
                          ].map((option) => (
                            <label
                              key={option.value}
                              className={styles.replyOption}
                              data-checked={values.replyRoute === option.value || undefined}
                            >
                              <input
                                id={option.id}
                                type="radio"
                                name="replyRoute"
                                value={option.value}
                                checked={values.replyRoute === option.value}
                                disabled={isSubmitting}
                                aria-invalid={errors.replyRoute ? true : undefined}
                                aria-describedby={errors.replyRoute ? 'enquiry-replyRoute-error' : undefined}
                                onChange={(event) => setValue('replyRoute', event.target.value)}
                                onBlur={() => handleBlur('replyRoute')}
                              />
                              <span className={styles.replyDot} aria-hidden="true" />
                              <span>{option.label}</span>
                            </label>
                          ))}
                        </div>
                        {errors.replyRoute ? (
                          <p id="enquiry-replyRoute-error" className={`t-body-sm ${styles.replyError}`} role="alert">
                            <Icon name="alert" size="xs" />
                            <span>{errors.replyRoute}</span>
                          </p>
                        ) : null}
                      </fieldset>

                      {values.replyRoute === 'phone' ? (
                        <Field id={FIELD_IDS.phone} label={FORM.phone.label} required error={errors.phone}>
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
                      ) : null}

                      <p className={`t-body-sm ${styles.privacy}`}>
                        {FORM.privacy.body}{' '}
                        <TextLink as={Link} to={ROUTES.PRIVACY}>
                          {FORM.privacy.linkLabel}
                        </TextLink>
                        .
                      </p>

                      <div className={styles.actions}>
                        <span ref={magnetic.ref} className={styles.magneticWrap} {...magnetic.handlers}>
                          <Button
                            type="submit"
                            variant="primary"
                            size="large"
                            className={styles.submit}
                            loading={isSubmitting}
                          >
                            {isSubmitting ? FORM.submitting : hasFailedSubmission ? FORM.failure.cta : FORM.submit}
                          </Button>
                        </span>
                        <StatusMessage visible={false}>{isSubmitting ? FORM.submittingStatus : ''}</StatusMessage>
                      </div>
                    </form>
                  </>
                )}
              </Surface>

              <div className={styles.rail}>
                <Surface className={styles.railCard}>
                  <h2 className="t-title4">{EXPECT.heading}</h2>
                  <MExpect who={EXPECT.who} when={EXPECT.when} next={EXPECT.next} />
                </Surface>

                <Surface className={styles.railCard}>
                  <h2 className="t-title4">{MAILTO_CARD.heading}</h2>
                  <p className="t-body-sm">{MAILTO_CARD.body}</p>
                  <p className="t-body">
                    <TextLink href={`mailto:${ENQUIRIES_EMAIL}`}>{ENQUIRIES_EMAIL}</TextLink>
                  </p>
                </Surface>

                <Surface className={styles.railCard}>
                  <h2 className="t-title4">{RECRUITMENT.heading}</h2>
                  <p className="t-body-sm">{RECRUITMENT.intro}</p>
                  <p className="t-body">
                    <TextLink href={`mailto:${CAREERS_EMAIL}`}>{CAREERS_EMAIL}</TextLink>
                  </p>
                  <p className="t-body-sm">
                    {RECRUITMENT.careersPrompt}{' '}
                    <TextLink as={Link} to={ROUTES.CAREERS}>
                      {RECRUITMENT.careersLinkLabel}
                    </TextLink>
                    .
                  </p>
                </Surface>
              </div>
            </div>
          </section>

          <MFacts className={styles.facts} />

          <section className={styles.belowSection} aria-labelledby="contact-address-heading">
            <h2 id="contact-address-heading" className="t-title3">
              {COMPANY_ADDRESS_HEADING}
            </h2>
            <address className={`t-body ${styles.address}`}>
              {COMPANY_ADDRESS_LINES.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </address>
          </section>

          <section className={styles.belowSection} aria-labelledby="contact-disclosure-heading">
            <h2 id="contact-disclosure-heading" className="t-title3">
              {DISCLOSURE.heading}
            </h2>
            <p className="t-body">{DISCLOSURE.body}</p>
            <p className="t-body">
              <TextLink as={Link} to={ROUTES.DISCLOSURE}>
                {DISCLOSURE.linkLabel}
              </TextLink>
            </p>
          </section>
        </Container>
      </Section>
    </>
  );
}
