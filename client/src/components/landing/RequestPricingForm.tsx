import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import api from '../../services/api';
import { useTheme } from '../../context/ThemeContext';

const STRENGTH_OPTIONS = [
  'Under 250',
  '250 – 500',
  '500 – 1,000',
  '1,000 – 2,500',
  '2,500+'
] as const;

const ROLE_OPTIONS = [
  'Principal / School Owner',
  'Office Administrator',
  'Accountant / Fee Clerk',
  'Teacher',
  'School Trust / Management'
] as const;

interface RequestPricingFormProps {
  selectedFeatureTag?: string;
}

export const RequestPricingForm: React.FC<RequestPricingFormProps> = ({
  selectedFeatureTag
}) => {
  const [form, setForm] = useState({
    schoolName: '',
    yourName: '',
    role: 'Principal / School Owner',
    phone: '',
    email: '',
    studentCount: '250 – 500',
    requirements: '',
    website: ''
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [result, setResult] = useState<{ enquiryId?: string; message: string } | null>(null);

  useEffect(() => {
    if (!selectedFeatureTag) return;
    setForm((prev) => {
      if (prev.requirements.toLowerCase().includes(selectedFeatureTag.toLowerCase())) {
        return prev;
      }
      const next = prev.requirements.trim()
        ? `${prev.requirements.trim()}, ${selectedFeatureTag}`
        : `Interested in: ${selectedFeatureTag}`;
      return { ...prev, requirements: next };
    });
  }, [selectedFeatureTag]);

  const errors = {
    schoolName:
      form.schoolName.trim().length < 2 ? 'Enter your school name (at least 2 characters).' : '',
    yourName: form.yourName.trim().length < 2 ? 'Enter your name (at least 2 characters).' : '',
    phone: (() => {
      const cleaned = form.phone.trim();
      if (!cleaned) return 'Enter a valid phone number.';
      if (!/^[0-9+\-\s()]{7,25}$/.test(cleaned)) return 'Enter a valid contact phone number.';
      return '';
    })(),
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
      ? ''
      : 'Enter a valid email address.'
  };

  const isValid =
    !errors.schoolName && !errors.yourName && !errors.phone && !errors.email;

  const markTouched = (field: string) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ schoolName: true, yourName: true, phone: true, email: true });
    if (!isValid || isSubmitting) return;

    setSubmitError('');
    setIsSubmitting(true);
    try {
      const reqText = form.requirements.trim() || 'Standard school operations walkthrough & quote.';
      const res = await api.post('/enquiries', {
        fullName: form.yourName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        organization: form.schoolName.trim(),
        // Note: server enquiry.validator.ts restricts enquiryType to:
        // 'School OS' | 'Custom Software' | 'Web Development' | 'Automation' | 'Other'.
        enquiryType: 'School OS',
        description: `[PRICING REQUEST] Role: ${form.role} | Approx. Students: ${form.studentCount} | Requirements: ${reqText}`,
        website: form.website
      });

      if (res.status >= 200 && res.status < 300 && res.data?.success) {
        setResult({
          enquiryId: res.data?.data?.enquiryId,
          message:
            res.data?.message ||
            "Your pricing request has been received. We'll send detailed pricing details after reviewing your school's needs."
        });
      } else {
        setSubmitError(res.data?.message || 'Unable to submit pricing request. Please try again.');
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

  const reset = () => {
    setForm({
      schoolName: '',
      yourName: '',
      role: 'Principal / School Owner',
      phone: '',
      email: '',
      studentCount: '250 – 500',
      requirements: '',
      website: ''
    });
    setTouched({});
    setSubmitError('');
    setResult(null);
  };

  const { isLight } = useTheme();
  const errorCls = isLight ? 'text-[#B91C1C]' : 'text-[#FCA5A5]';

  const inputCls =
    'h-11 w-full rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-bg)] px-3.5 text-sm text-[var(--mkt-text)] placeholder-[var(--mkt-muted)]/60 focus:border-[#F0A928] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928] transition-colors';

  return (
    <div className="rounded-[2px] border border-[var(--mkt-border)] border-t-2 border-t-[#F0A928] bg-[var(--mkt-surface)] p-6 sm:p-8">
      <div>
        {result ? (
          <div role="status" aria-live="polite" className="space-y-5 py-4">
            <div className="inline-flex items-center gap-2 rounded-[2px] bg-[var(--sem-success-soft)] px-3 py-1 font-mono text-xs uppercase tracking-[0.1em] text-[var(--sem-success-text)]">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pricing Request Received{result.enquiryId ? ` · ${result.enquiryId}` : ''}</span>
            </div>
            <h3 className="font-sora text-2xl font-semibold text-[var(--mkt-text)]">
              Thank you, {form.yourName.trim()}.
            </h3>
            <p className="text-sm leading-relaxed text-[var(--mkt-muted)]">{result.message}</p>
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-11 items-center gap-2 rounded-[2px] border border-[var(--mkt-border)] px-4 font-mono text-xs uppercase tracking-[0.1em] text-[var(--mkt-text)] hover:border-[#F0A928] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Send Another Pricing Request</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="hidden" aria-hidden="true">
              <label htmlFor="pricing-hp-website">Website</label>
              <input
                id="pricing-hp-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="pricing-school"
                  className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--mkt-muted)] mb-1.5"
                >
                  School Name *
                </label>
                <input
                  id="pricing-school"
                  type="text"
                  value={form.schoolName}
                  onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
                  onBlur={() => markTouched('schoolName')}
                  aria-invalid={Boolean(touched.schoolName && errors.schoolName)}
                  placeholder="Enter full school name"
                  className={inputCls}
                />
                {touched.schoolName && errors.schoolName && (
                  <p role="alert" className={`mt-1 text-xs ${errorCls}`}>
                    {errors.schoolName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="pricing-name"
                  className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--mkt-muted)] mb-1.5"
                >
                  Your Name *
                </label>
                <input
                  id="pricing-name"
                  type="text"
                  value={form.yourName}
                  onChange={(e) => setForm({ ...form, yourName: e.target.value })}
                  onBlur={() => markTouched('yourName')}
                  aria-invalid={Boolean(touched.yourName && errors.yourName)}
                  placeholder="Enter your name"
                  className={inputCls}
                />
                {touched.yourName && errors.yourName && (
                  <p role="alert" className={`mt-1 text-xs ${errorCls}`}>
                    {errors.yourName}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="pricing-role"
                  className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--mkt-muted)] mb-1.5"
                >
                  Role
                </label>
                <select
                  id="pricing-role"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className={inputCls}
                >
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="pricing-strength"
                  className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--mkt-muted)] mb-1.5"
                >
                  Approx. Student Count
                </label>
                <select
                  id="pricing-strength"
                  value={form.studentCount}
                  onChange={(e) => setForm({ ...form, studentCount: e.target.value })}
                  className={inputCls}
                >
                  {STRENGTH_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s} students
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="pricing-phone"
                  className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--mkt-muted)] mb-1.5"
                >
                  Phone *
                </label>
                <input
                  id="pricing-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  onBlur={() => markTouched('phone')}
                  aria-invalid={Boolean(touched.phone && errors.phone)}
                  placeholder="+91 98765 43210"
                  className={inputCls}
                />
                {touched.phone && errors.phone && (
                  <p role="alert" className={`mt-1 text-xs ${errorCls}`}>
                    {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="pricing-email"
                  className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--mkt-muted)] mb-1.5"
                >
                  Email *
                </label>
                <input
                  id="pricing-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  onBlur={() => markTouched('email')}
                  aria-invalid={Boolean(touched.email && errors.email)}
                  placeholder="principal@school.edu"
                  className={inputCls}
                />
                {touched.email && errors.email && (
                  <p role="alert" className={`mt-1 text-xs ${errorCls}`}>
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="pricing-requirements"
                className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--mkt-muted)] mb-1.5"
              >
                Requirements (Optional)
              </label>
              <textarea
                id="pricing-requirements"
                rows={3}
                value={form.requirements}
                onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                placeholder="Tell us about student count, branches, SMS needs, or custom modules..."
                className="w-full rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-bg)] p-3.5 text-sm text-[var(--mkt-text)] placeholder-[var(--mkt-muted)]/60 focus:border-[#F0A928] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928] transition-colors"
              />
            </div>

            {submitError && (
              <div
                role="alert"
                className="rounded-[2px] border border-[#DC2626]/40 bg-[rgba(220,38,38,0.12)] p-3 text-xs text-[#FCA5A5]"
              >
                {submitError}
              </div>
            )}

            <div className="pt-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-xs text-[var(--mkt-muted)]">
                No setup surprises. We&apos;ll send full pricing details after we hear from you.
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="vidyut-btn inline-flex !h-11 shrink-0 items-center justify-center gap-2 rounded-[2px] bg-[#F0A928] hover:bg-[#FFBE45] disabled:opacity-60 px-6 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#111315] transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928]"
              >
                <span>{isSubmitting ? 'Sending...' : 'Request Pricing'}</span>
                <ArrowRight className="vidyut-btn-arrow h-4 w-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
