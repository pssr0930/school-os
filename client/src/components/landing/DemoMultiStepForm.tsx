import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { MagneticButton } from './MagneticButton';

const STEPS = [
  { number: 1, label: 'School Information' },
  { number: 2, label: 'Contact Information' },
  { number: 3, label: 'School Requirements' },
  { number: 4, label: 'Confirmation' }
];

const EASE = [0.22, 1, 0.36, 1] as const;

export const DemoMultiStepForm: React.FC = () => {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    schoolName: '',
    city: '',
    contactPerson: '',
    phone: '',
    email: '',
    studentStrength: '',
    notes: '',
    website: '' // Honeypot
  });

  const [stepError, setStepError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<{
    enquiryId?: string;
    message: string;
  } | null>(null);

  const validateStep = (targetStep: number): string => {
    if (targetStep === 1) {
      if (form.schoolName.trim().length < 2) return 'Please enter your school name.';
      if (form.city.trim().length < 2) return 'Please enter your city.';
    }
    if (targetStep === 2) {
      if (form.contactPerson.trim().length < 2) return 'Please enter the contact person name.';
      if (form.phone.trim().length < 7 || !/^[0-9+\-\s()]+$/.test(form.phone.trim())) {
        return 'Please enter a valid phone number.';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        return 'Please enter a valid email address.';
      }
    }
    if (targetStep === 3) {
      if (!form.studentStrength) return 'Please select approximate student strength.';
    }
    return '';
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setStepError(err);
      return;
    }
    setStepError('');
    setStep((prev) => Math.min(4, prev + 1));
  };

  const handlePrevious = () => {
    setStepError('');
    setSubmitError('');
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    for (let s = 1; s <= 3; s += 1) {
      const err = validateStep(s);
      if (err) {
        setStep(s);
        setStepError(err);
        return;
      }
    }

    setSubmitError('');
    setIsSubmitting(true);

    try {
      const descriptionParts = [
        `Personalised demo request for ${form.schoolName.trim()} (${form.city.trim()}).`,
        `Approximate student strength: ${form.studentStrength}.`
      ];
      if (form.notes.trim()) {
        descriptionParts.push(`Requirements: ${form.notes.trim()}`);
      }

      const res = await api.post('/enquiries', {
        fullName: form.contactPerson.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        organization: form.schoolName.trim(),
        enquiryType: 'School OS',
        description: descriptionParts.join(' '),
        website: form.website
      });

      if (res.data?.success) {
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

  const resetForm = () => {
    setForm({
      schoolName: '',
      city: '',
      contactPerson: '',
      phone: '',
      email: '',
      studentStrength: '',
      notes: '',
      website: ''
    });
    setStep(1);
    setStepError('');
    setSubmitError('');
    setSubmittedResult(null);
  };

  if (submittedResult) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: EASE }}
        className="rounded-lg border border-[#303438] bg-[#191C1F] p-8 sm:p-10 space-y-5"
      >
        <div className="flex items-center gap-3 text-[#F0A928]">
          <CheckCircle2 className="h-6 w-6" />
          <span className="font-mono text-xs uppercase tracking-[0.18em]">
            Request Confirmed
            {submittedResult.enquiryId ? ` · ${submittedResult.enquiryId}` : ''}
          </span>
        </div>

        <h3 className="text-2xl font-semibold text-[#F4F0E7]">
          Thank you, {form.contactPerson || 'Principal'}.
        </h3>

        <p className="text-sm leading-relaxed text-[#F4F0E7]/75">{submittedResult.message}</p>

        <div className="border-t border-[#303438] pt-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#F4F0E7]/65">
          <span>School: {form.schoolName}</span>
          <button
            type="button"
            onClick={resetForm}
            className="rounded border border-[#303438] px-3.5 py-2 text-xs font-medium text-[#F4F0E7] hover:border-[#F0A928]"
          >
            Submit Another Request
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="border border-[#34383A] bg-[#111315] p-6 sm:p-10">
      {/* Progress Indicator */}
      <div className="mb-8" aria-label="Form progress">
        <div className="grid grid-cols-4 gap-3">
          {STEPS.map((item) => {
            const isActive = step === item.number;
            const isComplete = step > item.number;
            return (
              <div key={item.number} className="space-y-2">
                <div className="h-[2px] w-full bg-[#34383A] overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ width: isComplete || isActive ? '100%' : '0%' }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className={`h-full ${isActive || isComplete ? 'bg-[#F0A928]' : 'bg-transparent'}`}
                  />
                </div>
                <p
                  className={`text-[11px] font-medium truncate ${
                    isActive
                      ? 'text-[#F0A928]'
                      : isComplete
                        ? 'text-[#F4F0E7]/85'
                        : 'text-[#A6A7A3]/60'
                  }`}
                >
                  <span className="font-mono mr-1">0{item.number}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* Honeypot anti-spam field */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="demo-hp-website">Website</label>
          <input
            id="demo-hp-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
          />
        </div>

        {(stepError || submitError) && (
          <div
            role="alert"
            className="mb-5 rounded border border-red-500/40 bg-red-950/40 px-4 py-3 text-xs text-red-200"
          >
            {stepError || submitError}
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.22, ease: EASE }}
              className="space-y-5"
            >
              <div>
                <h3 className="text-lg font-semibold text-[#F4F0E7]">School Information</h3>
                <p className="mt-1 text-xs text-[#F4F0E7]/60">
                  Tell us about your institution so we can tailor the walkthrough.
                </p>
              </div>

              <div>
                <label htmlFor="ms-school-name" className="block text-xs font-medium text-[#F4F0E7]/80 mb-2">
                  School Name *
                </label>
                <input
                  id="ms-school-name"
                  type="text"
                  value={form.schoolName}
                  onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
                  placeholder="e.g. Vidya Bharati High School"
                  className="h-11 w-full rounded-md border border-[#303438] bg-[#111315] px-3.5 text-sm text-[#F4F0E7] placeholder-[#F4F0E7]/35 focus:border-[#F0A928] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ms-city" className="block text-xs font-medium text-[#F4F0E7]/80 mb-2">
                  City *
                </label>
                <input
                  id="ms-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="e.g. Hyderabad"
                  className="h-11 w-full rounded-md border border-[#303438] bg-[#111315] px-3.5 text-sm text-[#F4F0E7] placeholder-[#F4F0E7]/35 focus:border-[#F0A928] focus:outline-none"
                />
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.22, ease: EASE }}
              className="space-y-5"
            >
              <div>
                <h3 className="text-lg font-semibold text-[#F4F0E7]">Contact Information</h3>
                <p className="mt-1 text-xs text-[#F4F0E7]/60">
                  Who should our implementation team coordinate with?
                </p>
              </div>

              <div>
                <label htmlFor="ms-contact" className="block text-xs font-medium text-[#F4F0E7]/80 mb-2">
                  Contact Person *
                </label>
                <input
                  id="ms-contact"
                  type="text"
                  value={form.contactPerson}
                  onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                  placeholder="Principal or Administrator Name"
                  className="h-11 w-full rounded-md border border-[#303438] bg-[#111315] px-3.5 text-sm text-[#F4F0E7] placeholder-[#F4F0E7]/35 focus:border-[#F0A928] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ms-phone" className="block text-xs font-medium text-[#F4F0E7]/80 mb-2">
                    Phone Number *
                  </label>
                  <input
                    id="ms-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="h-11 w-full rounded-md border border-[#303438] bg-[#111315] px-3.5 text-sm text-[#F4F0E7] placeholder-[#F4F0E7]/35 focus:border-[#F0A928] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="ms-email" className="block text-xs font-medium text-[#F4F0E7]/80 mb-2">
                    Email Address *
                  </label>
                  <input
                    id="ms-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="principal@school.edu"
                    className="h-11 w-full rounded-md border border-[#303438] bg-[#111315] px-3.5 text-sm text-[#F4F0E7] placeholder-[#F4F0E7]/35 focus:border-[#F0A928] focus:outline-none"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.22, ease: EASE }}
              className="space-y-5"
            >
              <div>
                <h3 className="text-lg font-semibold text-[#F4F0E7]">School Requirements</h3>
                <p className="mt-1 text-xs text-[#F4F0E7]/60">
                  Help us prepare relevant modules for your demonstration.
                </p>
              </div>

              <div>
                <label htmlFor="ms-strength" className="block text-xs font-medium text-[#F4F0E7]/80 mb-2">
                  Approximate Student Strength *
                </label>
                <select
                  id="ms-strength"
                  value={form.studentStrength}
                  onChange={(e) => setForm({ ...form, studentStrength: e.target.value })}
                  className="h-11 w-full rounded-md border border-[#303438] bg-[#111315] px-3.5 text-sm text-[#F4F0E7] focus:border-[#F0A928] focus:outline-none"
                >
                  <option value="">Select student range</option>
                  <option value="Under 250 students">Under 250 students</option>
                  <option value="250 – 500 students">250 – 500 students</option>
                  <option value="500 – 1,000 students">500 – 1,000 students</option>
                  <option value="1,000 – 2,500 students">1,000 – 2,500 students</option>
                  <option value="Above 2,500 students">Above 2,500 students</option>
                </select>
              </div>

              <div>
                <label htmlFor="ms-notes" className="block text-xs font-medium text-[#F4F0E7]/80 mb-2">
                  Priority Focus (Optional)
                </label>
                <textarea
                  id="ms-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="e.g. Fee tracking, daily attendance SMS alerts, staff permissions..."
                  className="w-full rounded-md border border-[#303438] bg-[#111315] p-3.5 text-sm text-[#F4F0E7] placeholder-[#F4F0E7]/35 focus:border-[#F0A928] focus:outline-none"
                />
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.22, ease: EASE }}
              className="space-y-5"
            >
              <div>
                <h3 className="text-lg font-semibold text-[#F4F0E7]">Review &amp; Confirm</h3>
                <p className="mt-1 text-xs text-[#F4F0E7]/60">
                  Verify your details before submitting your personalised demo request.
                </p>
              </div>

              <dl className="divide-y divide-[#303438] rounded-md border border-[#303438] bg-[#111315] px-4 text-xs">
                <div className="flex justify-between py-3 gap-4">
                  <dt className="text-[#F4F0E7]/55">School</dt>
                  <dd className="font-medium text-[#F4F0E7] text-right">
                    {form.schoolName} · {form.city}
                  </dd>
                </div>
                <div className="flex justify-between py-3 gap-4">
                  <dt className="text-[#F4F0E7]/55">Contact Person</dt>
                  <dd className="font-medium text-[#F4F0E7] text-right">{form.contactPerson}</dd>
                </div>
                <div className="flex justify-between py-3 gap-4">
                  <dt className="text-[#F4F0E7]/55">Phone &amp; Email</dt>
                  <dd className="font-medium text-[#F4F0E7] text-right">
                    {form.phone} · {form.email}
                  </dd>
                </div>
                <div className="flex justify-between py-3 gap-4">
                  <dt className="text-[#F4F0E7]/55">Student Strength</dt>
                  <dd className="font-medium text-[#F0A928] text-right">{form.studentStrength}</dd>
                </div>
              </dl>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Step Controls */}
        <div className="mt-8 flex items-center justify-between border-t border-[#303438] pt-6">
          {step > 1 ? (
            <button
              type="button"
              onClick={handlePrevious}
              disabled={isSubmitting}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[#303438] px-4 text-xs font-medium text-[#F4F0E7] transition-colors hover:border-[#F4F0E7]/40 disabled:opacity-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>
          ) : (
            <span className="text-[11px] text-[#F4F0E7]/45">Step 1 of 4</span>
          )}

          {step < 4 ? (
            <MagneticButton
              key="next-step-btn"
              type="button"
              onClick={handleNext}
              className="inline-flex h-11 items-center gap-2.5 bg-[#F0A928] px-6 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#111315] transition-colors hover:bg-[#f4b747] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928]"
            >
              <span>Next Step</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </MagneticButton>
          ) : (
            <MagneticButton
              key="submit-demo-btn"
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-11 items-center gap-2.5 bg-[#F0A928] px-7 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#111315] transition-colors hover:bg-[#f4b747] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928]"
            >
              <span>{isSubmitting ? 'Submitting...' : 'Request a Personalised Demo'}</span>
              {!isSubmitting && <ArrowRight className="h-3.5 w-3.5" />}
            </MagneticButton>
          )}
        </div>
      </form>
    </div>
  );
};
