import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Mail, MapPin, RotateCcw } from 'lucide-react';
import api from '../../services/api';
import { SAAS_CONTACT_INFO } from '../../data/saasLandingContent';

export interface QuotePrefill {
  planName: string;
  studentStrength: number;
  monthlyEstimate: number;
  annualEstimate: number;
}

interface SaasContactSectionProps {
  quotePrefill?: QuotePrefill | null;
}

interface FormState {
  schoolName: string;
  contactPerson: string;
  phone: string;
  email: string;
  city: string;
  studentStrength: string;
  message: string;
  website: string; // Honeypot field expected by /api/enquiries
}

const STRENGTH_OPTIONS = [
  'Under 250',
  '250 – 500',
  '500 – 1,000',
  '1,000 – 2,500',
  '2,500+'
] as const;

function strengthBucketFromNumber(count: number): string {
  if (count < 250) return 'Under 250';
  if (count <= 500) return '250 – 500';
  if (count <= 1000) return '500 – 1,000';
  if (count <= 2500) return '1,000 – 2,500';
  return '2,500+';
}

function validateIndianMobile(val: string): string {
  const trimmed = val.trim();
  if (!trimmed) return 'Please enter your phone number.';
  if (!/^[0-9+\-\s()]+$/.test(trimmed)) {
    return 'Phone number may contain digits, spaces, + or -.';
  }
  const compact = trimmed.replace(/[\s\-()]/g, '');
  if (!/^(?:\+?91|0)?[6-9]\d{9}$/.test(compact)) {
    return 'Enter a valid 10-digit Indian mobile number (starting with 6–9).';
  }
  return '';
}

export const SaasContactSection: React.FC<SaasContactSectionProps> = ({ quotePrefill }) => {
  const [form, setForm] = useState<FormState>({
    schoolName: '',
    contactPerson: '',
    phone: '',
    email: '',
    city: '',
    studentStrength: '250 – 500',
    message: '',
    website: ''
  });

  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedResult, setSubmittedResult] = useState<{
    enquiryId?: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!quotePrefill) return;
    const formattedMonthly = new Intl.NumberFormat('en-IN').format(quotePrefill.monthlyEstimate);
    const note = `Interested in ${quotePrefill.planName} for approx. ${quotePrefill.studentStrength} students (estimated ₹${formattedMonthly}/month).`;
    setForm((prev) => ({
      ...prev,
      studentStrength: strengthBucketFromNumber(quotePrefill.studentStrength),
      message: note
    }));
  }, [quotePrefill]);

  const errors = {
    schoolName:
      form.schoolName.trim().length < 2
        ? 'Enter your school name (at least 2 characters).'
        : '',
    contactPerson:
      form.contactPerson.trim().length < 2
        ? 'Enter contact person name (at least 2 characters).'
        : '',
    phone: validateIndianMobile(form.phone),
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
      ? ''
      : 'Enter a valid email address.',
    city: form.city.trim().length < 2 ? 'Enter your city or town.' : '',
    studentStrength: !form.studentStrength ? 'Select approximate student strength.' : '',
    message:
      form.message.trim().length < 10
        ? 'Please share a brief note about your school requirements (at least 10 characters).'
        : ''
  };

  const isValid =
    !errors.schoolName &&
    !errors.contactPerson &&
    !errors.phone &&
    !errors.email &&
    !errors.city &&
    !errors.studentStrength &&
    !errors.message;

  const markTouched = (field: keyof FormState) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      schoolName: true,
      contactPerson: true,
      phone: true,
      email: true,
      city: true,
      studentStrength: true,
      message: true
    });
    if (!isValid || isSubmitting) return;

    setSubmitError('');
    setIsSubmitting(true);

    try {
      const description = `Demo enquiry for ${form.schoolName.trim()} (${form.city.trim()}) | Student strength: ${form.studentStrength} | Requirements: ${form.message.trim()}`;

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
        setSubmittedResult({
          enquiryId: res.data?.data?.enquiryId,
          message:
            res.data?.message ||
            'Your demonstration request has been received. Our team will connect with you shortly.'
        });
      } else {
        setSubmitError(
          res.data?.message || 'Unable to submit your request. Please verify the fields and try again.'
        );
      }
    } catch (err: any) {
      const serverMessage = err?.response?.data?.message;
      setSubmitError(
        serverMessage ||
          'Unable to reach the VIDYUT enquiry service right now. Check that the backend server is running or email agent@pssr.com directly.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedResult(null);
    setSubmitError('');
    setTouched({});
    setForm({
      schoolName: '',
      contactPerson: '',
      phone: '',
      email: '',
      city: '',
      studentStrength: '250 – 500',
      message: '',
      website: ''
    });
  };

  const inputBase =
    'mt-2 w-full rounded-lg border border-[#2D3540] bg-[#0E1114] px-3.5 py-2.5 text-sm text-[#F4F0E7] placeholder:text-[#6B7280] focus:border-[#F0A928] focus:outline-none';
  const labelBase =
    'block font-mono text-[11px] uppercase tracking-[0.12em] text-[#CBD5E1]';

  return (
    <section
      id="contact"
      aria-label="Book a demo or contact VIDYUT"
      className="scroll-mt-[84px] bg-[#0E1114] text-[#F4F0E7] py-20 lg:py-28 border-t border-[#242A32]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Conversion Copy & Verified Contact Info */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D7BD83]">
                09 / Book a Demo
              </p>
              <h2 className="mt-4 font-sora text-[clamp(2rem,3.6vw,3rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#F4F0E7]">
                Let&apos;s Make Your School Management Simpler.
              </h2>
              <p className="mt-5 text-[16px] leading-[1.7] text-[#A9AFB7]">
                Tell us a little about your school. Our team will connect with you and help you
                understand how VIDYUT can fit your institution.
              </p>
            </div>

            <div className="space-y-4 border-t border-[#242A32] pt-6">
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-[#F0A928] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8E959E]">
                    Direct Email
                  </p>
                  <a
                    href={`mailto:${SAAS_CONTACT_INFO.email}`}
                    className="text-sm font-medium text-[#F4F0E7] hover:text-[#F0A928] transition-colors"
                  >
                    {SAAS_CONTACT_INFO.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#F0A928] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8E959E]">
                    Platform Provider
                  </p>
                  <p className="text-sm text-[#E5E7EB]">
                    {SAAS_CONTACT_INFO.company} · Built for Indian schools
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#243245] bg-[#14243A]/60 p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#D7BD83]">
                What happens next
              </p>
              <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#CBD5E1]">
                <li>1. Your request is logged directly in our onboarding console.</li>
                <li>2. We arrange a live walkthrough covering your school&apos;s class, attendance, and fee structure.</li>
                <li>3. When ready, our team sets up your dedicated school account and institution code.</li>
              </ol>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 rounded-2xl border border-[#28303B] bg-[#16191D] p-6 sm:p-8 lg:p-9">
            {submittedResult ? (
              <div className="py-6 space-y-5" role="status" aria-live="polite">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#14243A] border border-[#F0A928]/60 text-[#F0A928]">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D7BD83]">
                    Demo Request Received
                  </p>
                  <h3 className="mt-2 font-sora text-2xl font-bold text-[#F4F0E7]">
                    Thank you, {form.contactPerson}.
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#B2B7BF]">
                    {submittedResult.message}
                  </p>
                </div>

                {submittedResult.enquiryId && (
                  <div className="rounded-[3px] border border-[#2C3542] bg-[#0E1114] px-4 py-3 flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8E959E]">
                      Reference ID
                    </span>
                    <span className="font-mono text-sm font-semibold text-[#F0A928]">
                      {submittedResult.enquiryId}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 rounded-[3px] border border-[#34383A] bg-[#0E1114] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.1em] text-[#F4F0E7] hover:border-[#F0A928]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Submit Another Enquiry</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Honeypot anti-spam field */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="saas-website-hp">Website</label>
                  <input
                    id="saas-website-hp"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="contact-school-name" className={labelBase}>
                      School Name *
                    </label>
                    <input
                      id="contact-school-name"
                      type="text"
                      required
                      placeholder="e.g. Sri Vidya High School"
                      value={form.schoolName}
                      onBlur={() => markTouched('schoolName')}
                      onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
                      className={inputBase}
                    />
                    {touched.schoolName && errors.schoolName && (
                      <p className="mt-1.5 text-xs text-[#FCA5A5]">{errors.schoolName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-person-name" className={labelBase}>
                      Contact Person&apos;s Name *
                    </label>
                    <input
                      id="contact-person-name"
                      type="text"
                      required
                      placeholder="e.g. Ramesh Rao (Principal)"
                      value={form.contactPerson}
                      onBlur={() => markTouched('contactPerson')}
                      onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                      className={inputBase}
                    />
                    {touched.contactPerson && errors.contactPerson && (
                      <p className="mt-1.5 text-xs text-[#FCA5A5]">{errors.contactPerson}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="contact-phone" className={labelBase}>
                      Phone Number (India) *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      placeholder="e.g. +91 98765 43210"
                      value={form.phone}
                      onBlur={() => markTouched('phone')}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className={inputBase}
                    />
                    {touched.phone && errors.phone && (
                      <p className="mt-1.5 text-xs text-[#FCA5A5]">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-email" className={labelBase}>
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      placeholder="e.g. office@school.edu.in"
                      value={form.email}
                      onBlur={() => markTouched('email')}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className={inputBase}
                    />
                    {touched.email && errors.email && (
                      <p className="mt-1.5 text-xs text-[#FCA5A5]">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="contact-city" className={labelBase}>
                      City *
                    </label>
                    <input
                      id="contact-city"
                      type="text"
                      required
                      placeholder="e.g. Kakinada / Hyderabad"
                      value={form.city}
                      onBlur={() => markTouched('city')}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className={inputBase}
                    />
                    {touched.city && errors.city && (
                      <p className="mt-1.5 text-xs text-[#FCA5A5]">{errors.city}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-strength" className={labelBase}>
                      Approximate Student Strength *
                    </label>
                    <select
                      id="contact-strength"
                      value={form.studentStrength}
                      onBlur={() => markTouched('studentStrength')}
                      onChange={(e) => setForm({ ...form, studentStrength: e.target.value })}
                      className={inputBase}
                    >
                      {STRENGTH_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt} students
                        </option>
                      ))}
                    </select>
                    {touched.studentStrength && errors.studentStrength && (
                      <p className="mt-1.5 text-xs text-[#FCA5A5]">{errors.studentStrength}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className={labelBase}>
                    Message / Requirements *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    placeholder="Share what workflows you want to simplify (admissions, attendance, fee receipts, staff roles, or custom requirements)..."
                    value={form.message}
                    onBlur={() => markTouched('message')}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className={inputBase}
                  />
                  {touched.message && errors.message && (
                    <p className="mt-1.5 text-xs text-[#FCA5A5]">{errors.message}</p>
                  )}
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-[3px] border border-[#7F1D1D] bg-[#450A0A]/60 px-4 py-3 text-xs text-[#FECACA]"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#F87171]" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-[#F0A928] px-6 text-sm font-semibold text-[#111315] transition-colors hover:bg-[#FFBA3D] disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928]"
                >
                  <span>{isSubmitting ? 'Submitting Request...' : 'Request a Demo'}</span>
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
