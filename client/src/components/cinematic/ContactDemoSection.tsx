import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Mail, RotateCcw } from 'lucide-react';
import api from '../../services/api';
import { CINEMATIC_CONTACT } from '../../data/cinematicContent';
import type { QuoteScopeSelection } from './PricingQuoteSection';

interface ContactDemoSectionProps {
  quoteSelection?: QuoteScopeSelection | null;
}

const STRENGTH_VALUES = [
  'Under 250 students',
  '250 – 500 students',
  '500 – 1,000 students',
  '1,000 – 2,500 students',
  '2,500+ students'
] as const;

interface DemoFormState {
  schoolName: string;
  contactPerson: string;
  phone: string;
  email: string;
  studentCount: string;
  city: string;
  message: string;
  website: string;
}

function validatePhone(val: string): string {
  const trimmed = val.trim();
  if (!trimmed) return 'Please enter a valid contact phone number.';
  if (!/^[0-9+\-\s()]{7,25}$/.test(trimmed)) {
    return 'Enter a valid 7–15 digit phone number.';
  }
  return '';
}

export const ContactDemoSection: React.FC<ContactDemoSectionProps> = ({ quoteSelection }) => {
  const [form, setForm] = useState<DemoFormState>({
    schoolName: '',
    contactPerson: '',
    phone: '',
    email: '',
    studentCount: STRENGTH_VALUES[1],
    city: '',
    message: '',
    website: ''
  });
  const [touched, setTouched] = useState<Partial<Record<keyof DemoFormState, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [result, setResult] = useState<{ enquiryId?: string; message: string } | null>(null);

  useEffect(() => {
    if (!quoteSelection) return;
    setForm((prev) => ({
      ...prev,
      studentCount: quoteSelection.strengthBand,
      message: `Interested in quote for ${quoteSelection.strengthBand}. Selected modules: ${quoteSelection.selectedModules.join(', ')}.`
    }));
  }, [quoteSelection]);

  const errors = {
    schoolName:
      form.schoolName.trim().length < 2
        ? 'Please enter your school name (at least 2 characters).'
        : '',
    contactPerson:
      form.contactPerson.trim().length < 2
        ? 'Please enter the contact person name (at least 2 characters).'
        : '',
    phone: validatePhone(form.phone),
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
      ? ''
      : 'Please enter a valid email address.',
    city: form.city.trim().length < 2 ? 'Please enter your city or town.' : ''
  };

  const isValid =
    !errors.schoolName &&
    !errors.contactPerson &&
    !errors.phone &&
    !errors.email &&
    !errors.city;

  const markTouched = (field: keyof DemoFormState) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      schoolName: true,
      contactPerson: true,
      phone: true,
      email: true,
      city: true
    });
    if (!isValid || isSubmitting) return;

    setSubmitError('');
    setIsSubmitting(true);

    try {
      const notes = form.message.trim() || 'Interested in VIDYUT school demonstration and pricing quote.';
      const description = `Demo & quote enquiry for ${form.schoolName.trim()} (${form.city.trim()}) | Approx. strength: ${form.studentCount} | Notes: ${notes}`;

      const res = await api.post('/enquiries', {
        fullName: form.contactPerson.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        organization: form.schoolName.trim(),
        enquiryType: 'School OS',
        description: description.slice(0, 2000),
        website: form.website
      });

      if (res.status >= 200 && res.status < 300 && res.data?.success) {
        setResult({
          enquiryId: res.data?.data?.enquiryId,
          message:
            res.data?.message ||
            'Your request has been received. Our onboarding team will reach out shortly.'
        });
      } else {
        setSubmitError(
          res.data?.message || 'Unable to submit enquiry. Please verify your details.'
        );
      }
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.message ||
          `Unable to reach the enquiry server right now. Please ensure the backend API is running or email ${CINEMATIC_CONTACT.email}.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setSubmitError('');
    setTouched({});
    setForm({
      schoolName: '',
      contactPerson: '',
      phone: '',
      email: '',
      studentCount: STRENGTH_VALUES[1],
      city: '',
      message: '',
      website: ''
    });
  };

  const inputClass =
    'mt-2 w-full rounded-[4px] border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-sm text-[#F5F3EF] placeholder:text-[#52525B] focus:border-[#FFB547] focus:outline-none';
  const labelClass =
    'block font-mono text-[11px] uppercase tracking-[0.12em] text-[#D4D4D8]';

  return (
    <section
      id="contact"
      aria-label="Contact and book a personal demo"
      className="scroll-mt-[72px] bg-[#111113] text-[#F5F3EF] py-24 lg:py-32 border-t border-[#1E1E22]"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Conversion Copy & Authentic Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D7BD83]">
                09 / Book a Demo
              </p>
              <h2 className="mt-4 font-display text-[clamp(2.3rem,4.3vw,3.7rem)] font-bold tracking-[-0.035em] leading-[1.03] text-[#F5F3EF]">
                Let&apos;s build a simpler school.
              </h2>
              <p className="mt-5 text-base leading-[1.7] text-[#A1A1AA]">
                Discover how VIDYUT can fit into your school&apos;s everyday operations.
              </p>
            </div>

            <div className="border-t border-[#27272A] pt-6 space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-[#FFB547] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    Onboarding Email
                  </p>
                  <a
                    href={`mailto:${CINEMATIC_CONTACT.email}`}
                    className="text-sm font-medium text-[#F5F3EF] hover:text-[#FFB547] transition-colors"
                  >
                    {CINEMATIC_CONTACT.email}
                  </a>
                </div>
              </div>

              <div className="border border-[#27272A] bg-[#09090B] p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D7BD83]">
                  Guided School Provisioning
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                  All requests go directly to the {CINEMATIC_CONTACT.company} onboarding console.
                  We configure your school code, classes, academic year, and staff logins with you.
                </p>
              </div>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 border border-[#27272A] bg-[#09090B] p-6 sm:p-8 lg:p-10">
            {result ? (
              <div className="py-6 space-y-5" role="status" aria-live="polite">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-[#FFB547]/60 bg-[#FFB547]/10 text-[#FFB547]">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D7BD83]">
                    Enquiry Confirmed
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold text-[#F5F3EF]">
                    Thank you, {form.contactPerson}.
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                    {result.message}
                  </p>
                </div>

                {result.enquiryId && (
                  <div className="flex items-center justify-between border border-[#27272A] bg-[#111113] px-4 py-3">
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                      Reference ID
                    </span>
                    <span className="font-mono text-sm font-semibold text-[#FFB547]">
                      {result.enquiryId}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 rounded-[4px] border border-[#27272A] bg-[#111113] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.1em] text-[#F5F3EF] hover:border-[#FFB547]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Submit Another Enquiry</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Honeypot */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="cinematic-website-hp">Website</label>
                  <input
                    id="cinematic-website-hp"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="cin-school-name" className={labelClass}>
                      School Name *
                    </label>
                    <input
                      id="cin-school-name"
                      type="text"
                      required
                      placeholder="e.g. Vidya Mandir High School"
                      value={form.schoolName}
                      onBlur={() => markTouched('schoolName')}
                      onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
                      className={inputClass}
                    />
                    {touched.schoolName && errors.schoolName && (
                      <p className="mt-1.5 text-xs text-[#FCA5A5]">{errors.schoolName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="cin-contact-person" className={labelClass}>
                      Contact Person *
                    </label>
                    <input
                      id="cin-contact-person"
                      type="text"
                      required
                      placeholder="e.g. Suresh Reddy"
                      value={form.contactPerson}
                      onBlur={() => markTouched('contactPerson')}
                      onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                      className={inputClass}
                    />
                    {touched.contactPerson && errors.contactPerson && (
                      <p className="mt-1.5 text-xs text-[#FCA5A5]">{errors.contactPerson}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="cin-phone" className={labelClass}>
                      Phone Number *
                    </label>
                    <input
                      id="cin-phone"
                      type="tel"
                      required
                      placeholder="e.g. +91 98765 43210"
                      value={form.phone}
                      onBlur={() => markTouched('phone')}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className={inputClass}
                    />
                    {touched.phone && errors.phone && (
                      <p className="mt-1.5 text-xs text-[#FCA5A5]">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="cin-email" className={labelClass}>
                      Email Address *
                    </label>
                    <input
                      id="cin-email"
                      type="email"
                      required
                      placeholder="e.g. principal@school.edu.in"
                      value={form.email}
                      onBlur={() => markTouched('email')}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className={inputClass}
                    />
                    {touched.email && errors.email && (
                      <p className="mt-1.5 text-xs text-[#FCA5A5]">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="cin-strength" className={labelClass}>
                      Approximate Student Count *
                    </label>
                    <select
                      id="cin-strength"
                      value={form.studentCount}
                      onChange={(e) => setForm({ ...form, studentCount: e.target.value })}
                      className={inputClass}
                    >
                      {STRENGTH_VALUES.map((band) => (
                        <option key={band} value={band}>
                          {band}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="cin-city" className={labelClass}>
                      City *
                    </label>
                    <input
                      id="cin-city"
                      type="text"
                      required
                      placeholder="e.g. Kakinada / Hyderabad"
                      value={form.city}
                      onBlur={() => markTouched('city')}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className={inputClass}
                    />
                    {touched.city && errors.city && (
                      <p className="mt-1.5 text-xs text-[#FCA5A5]">{errors.city}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="cin-message" className={labelClass}>
                    Optional Message
                  </label>
                  <textarea
                    id="cin-message"
                    rows={3}
                    placeholder="Share any questions or workflows you want covered during the walkthrough..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className={inputClass}
                  />
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 border border-[#7F1D1D] bg-[#450A0A]/60 px-4 py-3 text-xs text-[#FECACA]"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#F87171]" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-[4px] bg-[#FFB547] px-6 text-sm font-semibold text-[#09090B] transition-colors hover:bg-[#FFC46B] disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB547]"
                >
                  <span>{isSubmitting ? 'Submitting Request...' : 'Request a Personal Demo'}</span>
                  {!isSubmitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
