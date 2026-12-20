import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, RotateCcw } from 'lucide-react';
import api from '../../services/api';
import { useTheme } from '../../context/ThemeContext';

const STRENGTH_RANGES = [
  'Under 250',
  '250 – 500',
  '500 – 1,000',
  '1,000 – 2,500',
  '2,500+'
] as const;

const STEP_LABELS: Record<1 | 2 | 3, string> = {
  1: 'SCHOOL',
  2: 'CONTACT',
  3: 'REVIEW'
};

const EASE = [0.22, 1, 0.36, 1] as const;

interface DemoFormData {
  schoolName: string;
  city: string;
  studentStrength: string;
  contactPerson: string;
  phone: string;
  email: string;
  website: string; // Honeypot field expected by /api/enquiries
}

type TouchedFields = Partial<Record<keyof DemoFormData, boolean>>;

function validateSchoolName(val: string): string {
  const trimmed = val.trim();
  if (trimmed.length < 2) return 'Enter your school name (at least 2 characters).';
  if (trimmed.length > 160) return 'School name cannot exceed 160 characters.';
  return '';
}

function validateCity(val: string): string {
  const trimmed = val.trim();
  if (trimmed.length < 2) return 'Enter your city or town.';
  return '';
}

function validateStrength(val: string): string {
  if (!val) return 'Select approximate student strength.';
  return '';
}

function validateContactPerson(val: string): string {
  const trimmed = val.trim();
  if (trimmed.length < 2) return 'Enter contact person name (at least 2 characters).';
  if (trimmed.length > 120) return 'Name cannot exceed 120 characters.';
  return '';
}

function validateIndianPhone(val: string): string {
  const trimmed = val.trim();
  if (!trimmed) return 'Enter a 10-digit Indian mobile number.';
  if (!/^[0-9+\-\s()]+$/.test(trimmed)) {
    return 'Phone number may contain digits, spaces, + or -.';
  }
  const compact = trimmed.replace(/[\s\-()]/g, '');
  if (!/^(?:\+?91|0)?[6-9]\d{9}$/.test(compact)) {
    return 'Enter a valid 10-digit Indian mobile number (starts with 6–9).';
  }
  return '';
}

function validateEmail(val: string): string {
  const trimmed = val.trim();
  if (!trimmed) return 'Enter a valid email address.';
  if (trimmed.length > 160) return 'Email address cannot exceed 160 characters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return 'Enter a valid email address (e.g. principal@school.edu).';
  }
  return '';
}

export interface DemoMultiStepFormProps {
  variant?: 'panel' | 'underline';
}

export const DemoMultiStepForm: React.FC<DemoMultiStepFormProps> = ({ variant = 'panel' }) => {
  const isUnderline = variant === 'underline';
  const { isLight } = useTheme();
  const reducedMotion = Boolean(useReducedMotion());
  const errCls = isLight ? 'text-[#B91C1C]' : 'text-[#FCA5A5]';
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<DemoFormData>({
    schoolName: '',
    city: '',
    studentStrength: '',
    contactPerson: '',
    phone: '',
    email: '',
    website: ''
  });
  const [touched, setTouched] = useState<TouchedFields>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedResult, setSubmittedResult] = useState<{
    enquiryId?: string;
    message: string;
  } | null>(null);

  const errors = {
    schoolName: validateSchoolName(form.schoolName),
    city: validateCity(form.city),
    studentStrength: validateStrength(form.studentStrength),
    contactPerson: validateContactPerson(form.contactPerson),
    phone: validateIndianPhone(form.phone),
    email: validateEmail(form.email)
  };

  const isStep1Valid = !errors.schoolName && !errors.city && !errors.studentStrength;
  const isStep2Valid = !errors.contactPerson && !errors.phone && !errors.email;
  const isCurrentStepValid = step === 1 ? isStep1Valid : step === 2 ? isStep2Valid : isStep1Valid && isStep2Valid;

  const markTouched = (field: keyof DemoFormData) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const handleNext = () => {
    if (step === 1) {
      setTouched((prev) => ({
        ...prev,
        schoolName: true,
        city: true,
        studentStrength: true
      }));
      if (!isStep1Valid) return;
      setStep(2);
      return;
    }

    if (step === 2) {
      setTouched((prev) => ({
        ...prev,
        contactPerson: true,
        phone: true,
        email: true
      }));
      if (!isStep2Valid) return;
      setStep(3);
    }
  };

  const handleBack = () => {
    setSubmitError('');
    setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2) : 1));
  };

  const submitEnquiry = async () => {
    if (!isStep1Valid || !isStep2Valid || isSubmitting) return;

    setSubmitError('');
    setIsSubmitting(true);

    try {
      const res = await api.post('/enquiries', {
        fullName: form.contactPerson.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        organization: form.schoolName.trim(),
        enquiryType: 'School OS',
        description: `Demo request for ${form.schoolName.trim()} (${form.city.trim()}). Student strength: ${form.studentStrength}.`,
        website: form.website
      });

      if (res.status >= 200 && res.status < 300 && res.data?.success) {
        setSubmittedResult({
          enquiryId: res.data?.data?.enquiryId,
          message:
            res.data?.message ||
            'Your demonstration request has been received. Our team will reach out shortly.'
        });
      } else {
        setSubmitError(res.data?.message || 'Unable to submit enquiry. Please try again.');
      }
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.message ||
          'Unable to reach the server. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      handleNext();
      return;
    }
    await submitEnquiry();
  };

  const resetForm = () => {
    setForm({
      schoolName: '',
      city: '',
      studentStrength: '',
      contactPerson: '',
      phone: '',
      email: '',
      website: ''
    });
    setTouched({});
    setStep(1);
    setSubmitError('');
    setSubmittedResult(null);
  };

  const wrapperClass = isUnderline
    ? 'bg-transparent border-0 rounded-none p-0'
    : 'border border-[var(--mkt-border)] border-t-2 border-t-[#F0A928] bg-[var(--mkt-surface)] rounded-[2px] p-6 sm:p-8 md:p-10';

  const inputClass = isUnderline
    ? 'h-12 w-full rounded-none border-0 border-b border-[var(--mkt-border)] bg-transparent px-0 text-[18px] font-normal text-[var(--mkt-text)] placeholder-[var(--mkt-muted)]/55 focus:border-[#F0A928] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928]'
    : 'h-11 w-full rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-bg)] px-3.5 text-[15px] text-[var(--mkt-text)] placeholder-[var(--mkt-muted)]/55 focus:border-[#F0A928] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#F0A928]';

  if (submittedResult) {
    return (
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.28, ease: EASE }}
        className={
          isUnderline
            ? 'border-t border-[#F0A928] pt-8'
            : 'border border-[var(--mkt-border)] border-t-2 border-t-[#F0A928] bg-[var(--mkt-surface)] rounded-[2px] p-6 sm:p-8 md:p-10'
        }
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center gap-3">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-[2px] bg-[#F0A928] text-[#111315]">
            <Check className="h-4 w-4 stroke-[2.5]" />
          </span>
          <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
            REQUEST RECEIVED{submittedResult.enquiryId ? ` · ${submittedResult.enquiryId}` : ''}
          </span>
        </div>

        <h3 className="mt-6 font-sora text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[var(--mkt-text)]">
          Thank you, {form.contactPerson.trim()}.
        </h3>

        <p className="mt-3 text-[18px] font-normal leading-[1.65] text-[var(--mkt-muted)]">
          {submittedResult.message}
        </p>

        <dl className="mt-6 border-t border-[var(--mkt-border)] divide-y divide-[var(--mkt-border)] font-mono text-[12px]">
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="uppercase tracking-[0.12em] text-[var(--mkt-muted)]">SCHOOL</dt>
            <dd className="text-right text-[var(--mkt-text)]">
              {form.schoolName.trim()} · {form.city.trim()}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="uppercase tracking-[0.12em] text-[var(--mkt-muted)]">STRENGTH</dt>
            <dd className="text-right text-[var(--mkt-amber-text)]">{form.studentStrength}</dd>
          </div>
        </dl>

        <div className="mt-6 pt-2">
          <button
            type="button"
            onClick={resetForm}
            className="vidyut-btn !h-[52px] inline-flex items-center justify-center gap-2.5 rounded-[2px] border border-[var(--mkt-border)] bg-transparent px-6 font-mono text-[12px] uppercase tracking-[0.14em] text-[var(--mkt-text)] hover:border-[#F0A928] hover:text-[#111315] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928]"
          >
            <span className="vidyut-btn-wipe pointer-events-none" aria-hidden="true" />
            <span className="pointer-events-none relative z-10">SUBMIT ANOTHER REQUEST</span>
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className={wrapperClass}>
      <div className="pb-5 border-b border-[var(--mkt-border)]" aria-label="Demo enquiry progress">
        <div className="flex items-center justify-between gap-4">
          <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
            STEP {step} / 3
          </span>
          <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-[var(--mkt-muted)]">
            {STEP_LABELS[step]}
          </span>
        </div>

        <div className={`mt-3 w-full bg-[var(--mkt-border)] overflow-hidden ${isUnderline ? 'h-px' : 'h-[2px]'}`}>
          <motion.div
            initial={false}
            animate={{ width: `${(step / 3) * 100}%` }}
            transition={{ duration: reducedMotion ? 0 : 0.25, ease: EASE }}
            className="h-full bg-[#F0A928]"
          />
        </div>
      </div>

      <form onSubmit={handleFormSubmit} noValidate className="mt-7">
        <div className="hidden" aria-hidden="true">
          <label htmlFor="demo-website-honeypot">Website</label>
          <input
            id="demo-website-honeypot"
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
          />
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="demo-step-1"
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: reducedMotion ? 0 : 0.2, ease: EASE }}
              className={isUnderline ? 'space-y-8' : 'space-y-5'}
            >
              <div>
                <label
                  htmlFor="demo-school-name"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mkt-muted)] mb-2"
                >
                  SCHOOL NAME *
                </label>
                <input
                  id="demo-school-name"
                  type="text"
                  value={form.schoolName}
                  onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
                  onBlur={() => markTouched('schoolName')}
                  aria-invalid={Boolean(touched.schoolName && errors.schoolName)}
                  aria-describedby={
                    touched.schoolName && errors.schoolName ? 'demo-school-name-err' : undefined
                  }
                  placeholder="Enter full school name"
                  className={inputClass}
                />
                {touched.schoolName && errors.schoolName && (
                  <p id="demo-school-name-err" role="alert" className={`mt-2 font-mono text-[11px] ${errCls}`}>
                    {errors.schoolName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="demo-city"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mkt-muted)] mb-2"
                >
                  CITY *
                </label>
                <input
                  id="demo-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  onBlur={() => markTouched('city')}
                  aria-invalid={Boolean(touched.city && errors.city)}
                  aria-describedby={touched.city && errors.city ? 'demo-city-err' : undefined}
                  placeholder="Enter city or town"
                  className={inputClass}
                />
                {touched.city && errors.city && (
                  <p id="demo-city-err" role="alert" className={`mt-2 font-mono text-[11px] ${errCls}`}>
                    {errors.city}
                  </p>
                )}
              </div>

              <div>
                <span
                  id="demo-strength-label"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mkt-muted)] mb-2.5"
                >
                  STUDENT STRENGTH *
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="demo-strength-label"
                  className={
                    isUnderline
                      ? 'flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[var(--mkt-border)] pb-1'
                      : 'grid grid-cols-2 sm:grid-cols-3 gap-2'
                  }
                >
                  {STRENGTH_RANGES.map((range) => {
                    const selected = form.studentStrength === range;
                    return (
                      <button
                        key={range}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          setForm({ ...form, studentStrength: range });
                          markTouched('studentStrength');
                        }}
                        className={
                          isUnderline
                            ? `min-h-[48px] px-1 rounded-none border-b-2 font-mono text-[12px] tracking-[0.06em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928] ${
                                selected
                                  ? 'border-[#F0A928] text-[var(--mkt-amber-text)]'
                                  : 'border-transparent text-[var(--mkt-muted)] hover:text-[var(--mkt-text)]'
                              }`
                            : `h-11 px-3 border rounded-[2px] font-mono text-[11px] tracking-[0.06em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928] ${
                                selected
                                  ? 'border-[#F0A928] bg-[#F0A928]/15 text-[var(--mkt-amber-text)] font-semibold'
                                  : 'border-[var(--mkt-border)] bg-[var(--mkt-bg)] text-[var(--mkt-text)] hover:border-[#F0A928]/60'
                              }`
                        }
                      >
                        {range}
                      </button>
                    );
                  })}
                </div>
                {touched.studentStrength && errors.studentStrength && (
                  <p role="alert" className={`mt-2 font-mono text-[11px] ${errCls}`}>
                    {errors.studentStrength}
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="demo-step-2"
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: reducedMotion ? 0 : 0.2, ease: EASE }}
              className={isUnderline ? 'space-y-8' : 'space-y-5'}
            >
              <div>
                <label
                  htmlFor="demo-contact-name"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mkt-muted)] mb-2"
                >
                  CONTACT PERSON *
                </label>
                <input
                  id="demo-contact-name"
                  type="text"
                  value={form.contactPerson}
                  onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                  onBlur={() => markTouched('contactPerson')}
                  aria-invalid={Boolean(touched.contactPerson && errors.contactPerson)}
                  aria-describedby={
                    touched.contactPerson && errors.contactPerson
                      ? 'demo-contact-name-err'
                      : undefined
                  }
                  placeholder="Principal or administrator name"
                  className={inputClass}
                />
                {touched.contactPerson && errors.contactPerson && (
                  <p id="demo-contact-name-err" role="alert" className={`mt-2 font-mono text-[11px] ${errCls}`}>
                    {errors.contactPerson}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="demo-phone"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mkt-muted)] mb-2"
                >
                  PHONE (INDIA 10-DIGIT) *
                </label>
                <input
                  id="demo-phone"
                  type="tel"
                  inputMode="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  onBlur={() => markTouched('phone')}
                  aria-invalid={Boolean(touched.phone && errors.phone)}
                  aria-describedby={touched.phone && errors.phone ? 'demo-phone-err' : undefined}
                  placeholder="+91 98765 43210"
                  className={inputClass}
                />
                {touched.phone && errors.phone && (
                  <p id="demo-phone-err" role="alert" className={`mt-2 font-mono text-[11px] ${errCls}`}>
                    {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="demo-email"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mkt-muted)] mb-2"
                >
                  EMAIL ADDRESS *
                </label>
                <input
                  id="demo-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  onBlur={() => markTouched('email')}
                  aria-invalid={Boolean(touched.email && errors.email)}
                  aria-describedby={touched.email && errors.email ? 'demo-email-err' : undefined}
                  placeholder="principal@school.edu"
                  className={inputClass}
                />
                {touched.email && errors.email && (
                  <p id="demo-email-err" role="alert" className={`mt-2 font-mono text-[11px] ${errCls}`}>
                    {errors.email}
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="demo-step-3"
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: reducedMotion ? 0 : 0.2, ease: EASE }}
              className="space-y-5"
            >
              <p className="text-[15px] leading-[1.5] text-[var(--mkt-muted)]">
                Confirm your details to send the demo enquiry.
              </p>

              <dl className="border-t border-[var(--mkt-border)] divide-y divide-[var(--mkt-border)] text-[14px]">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-muted)]">
                    SCHOOL
                  </dt>
                  <dd className="text-right font-medium text-[var(--mkt-text)]">{form.schoolName.trim()}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-muted)]">
                    CITY
                  </dt>
                  <dd className="text-right font-medium text-[var(--mkt-text)]">{form.city.trim()}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-muted)]">
                    STRENGTH
                  </dt>
                  <dd className="text-right font-mono text-[12px] text-[var(--mkt-amber-text)]">
                    {form.studentStrength}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-muted)]">
                    CONTACT
                  </dt>
                  <dd className="text-right font-medium text-[var(--mkt-text)]">
                    {form.contactPerson.trim()}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-muted)]">
                    PHONE
                  </dt>
                  <dd className="text-right font-mono text-[12px] text-[var(--mkt-text)]">
                    {form.phone.trim()}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-muted)]">
                    EMAIL
                  </dt>
                  <dd className="text-right text-[var(--mkt-text)] break-all">{form.email.trim()}</dd>
                </div>
              </dl>

              {submitError && (
                <div
                  role="alert"
                  className="rounded-[2px] border border-[#DC2626]/40 bg-[rgba(220,38,38,0.12)] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <p className={`text-[13px] leading-[1.45] ${errCls}`}>{submitError}</p>
                  <button
                    type="button"
                    onClick={submitEnquiry}
                    disabled={isSubmitting}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-[2px] border border-[#DC2626]/50 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] ${errCls} focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]`}
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>RETRY</span>
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Controls */}
        <div className="mt-8 pt-6 border-t border-[var(--mkt-border)] flex items-center justify-between gap-4">
          {step > 1 ? (
            <button
              key="demo-back-btn"
              type="button"
              onClick={handleBack}
              disabled={isSubmitting}
              className={`inline-flex items-center gap-2 border border-[var(--mkt-border)] rounded-[2px] px-5 font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--mkt-text)] transition-colors hover:border-[#F0A928] disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928] ${
                isUnderline ? 'h-[56px] focus-visible:outline-offset-[3px]' : 'h-12 focus-visible:outline-offset-2'
              }`}
            >
              <ArrowLeft className="pointer-events-none h-3.5 w-3.5" />
              <span className="pointer-events-none">BACK</span>
            </button>
          ) : (
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-muted)]">
              NO COMMITMENT
            </span>
          )}

          {step < 3 ? (
            <button
              key="demo-next-btn"
              type="button"
              onClick={handleNext}
              disabled={!isCurrentStepValid}
              className={`inline-flex items-center justify-center gap-2.5 rounded-[2px] bg-[#F0A928] hover:bg-[#FFBE45] px-7 font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-[#111315] whitespace-nowrap transition-all disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928] ${
                isUnderline ? '!h-[56px] focus-visible:outline-offset-[3px]' : '!h-12 focus-visible:outline-offset-2'
              }`}
            >
              <span>NEXT</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          ) : (
            <button
              key="demo-submit-btn"
              type="submit"
              disabled={isSubmitting}
              className={`inline-flex items-center justify-center gap-2.5 rounded-[2px] bg-[#F0A928] hover:bg-[#FFBE45] px-7 font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-[#111315] whitespace-nowrap transition-all disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928] ${
                isUnderline ? '!h-[56px] focus-visible:outline-offset-[3px]' : '!h-12 focus-visible:outline-offset-2'
              }`}
            >
              <span>{isSubmitting ? 'SENDING...' : 'BOOK A DEMO'}</span>
              {!isSubmitting && <ArrowRight className="h-4 w-4 shrink-0" />}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
