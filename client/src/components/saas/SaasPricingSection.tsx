import React, { useState } from 'react';
import { ArrowRight, Calculator, Check } from 'lucide-react';
import { SAAS_PRICING_TIERS, type SaasPricingTier } from '../../data/saasLandingContent';

interface SaasPricingSectionProps {
  onSelectQuote: (selection: {
    planName: string;
    studentStrength: number;
    monthlyEstimate: number;
    annualEstimate: number;
  }) => void;
}

const formatInr = (amount: number): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);

export const SaasPricingSection: React.FC<SaasPricingSectionProps> = ({ onSelectQuote }) => {
  const [selectedPlanId, setSelectedPlanId] = useState<SaasPricingTier['id']>('growth');
  const [studentCount, setStudentCount] = useState<number>(400);

  const safeStudentCount = Number.isFinite(studentCount) ? Math.max(1, Math.min(25000, studentCount)) : 1;
  const activeTier =
    SAAS_PRICING_TIERS.find((t) => t.id === selectedPlanId) || SAAS_PRICING_TIERS[1];

  const monthlyEstimate = safeStudentCount * activeTier.pricePerStudent;
  const annualEstimate = monthlyEstimate * 12;

  const handleStudentInput = (raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      setStudentCount(0);
      return;
    }
    const parsed = parseInt(cleaned, 10);
    setStudentCount(Math.min(25000, parsed));
  };

  const handleRequestQuote = () => {
    onSelectQuote({
      planName: `${activeTier.name} (₹${activeTier.pricePerStudent}/student/month)`,
      studentStrength: safeStudentCount,
      monthlyEstimate,
      annualEstimate
    });
  };

  return (
    <section
      id="pricing"
      aria-label="Proposed VIDYUT pricing and subscription calculator"
      className="scroll-mt-[84px] bg-[#F7F4EC] text-[#111315] py-20 lg:py-28 border-t border-[#E2DDD0]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8A5A00]">
              06 / Proposed Pricing
            </p>
            <h2 className="mt-4 font-sora text-[clamp(2rem,3.6vw,3rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#111315]">
              Simple Pricing. No Complicated Plans.
            </h2>
            <p className="mt-4 text-[16px] leading-relaxed text-[#55595E]">
              Choose a plan that fits your school&apos;s needs. Pay based on your student strength.
            </p>
          </div>

          <div className="rounded-xl border border-[#D9D4C6] bg-[#FAF8F2] px-5 py-3.5 text-xs text-[#55595E] max-w-md">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8A5A00] block mb-1">
              Transparent Billing Scope
            </span>
            Proposed per-student INR tiers below reflect implemented capabilities. SMS usage,
            optional payment gateway charges, and custom setup requirements may apply separately.
          </div>
        </div>

        {/* Three Pricing Tiers */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {SAAS_PRICING_TIERS.map((tier) => {
            const isSelected = tier.id === selectedPlanId;
            const isRecommended = Boolean(tier.recommended);

            return (
              <article
                key={tier.id}
                className={`flex flex-col justify-between rounded-2xl border p-7 sm:p-8 transition-colors ${
                  isRecommended
                    ? 'border-[#14243A] bg-[#14243A] text-[#F4F0E7] shadow-[0_20px_50px_-20px_rgba(20,36,58,0.55)]'
                    : isSelected
                      ? 'border-[#111315] bg-[#FFFFFF] text-[#111315]'
                      : 'border-[#D9D4C6] bg-[#FAF8F2] text-[#111315]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs font-semibold uppercase tracking-[0.14em] ${
                        isRecommended ? 'text-[#D7BD83]' : 'text-[#8A5A00]'
                      }`}
                    >
                      {tier.name}
                    </span>
                    {isRecommended && (
                      <span className="rounded-full bg-[#F0A928] px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#111315]">
                        Recommended
                      </span>
                    )}
                  </div>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="font-sora text-4xl font-bold tracking-tight">
                      ₹{tier.pricePerStudent}
                    </span>
                    <span
                      className={`text-sm ${
                        isRecommended ? 'text-[#CBD5E1]' : 'text-[#55595E]'
                      }`}
                    >
                      / student / month
                    </span>
                  </div>

                  <p
                    className={`mt-3 text-sm leading-relaxed ${
                      isRecommended ? 'text-[#E2E8F0]' : 'text-[#4B5056]'
                    }`}
                  >
                    {tier.summary}
                  </p>

                  <div
                    className={`mt-5 border-t pt-5 ${
                      isRecommended ? 'border-[#253B59]' : 'border-[#E2DDD0]'
                    }`}
                  >
                    <p
                      className={`font-mono text-[10px] uppercase tracking-[0.12em] mb-3 ${
                        isRecommended ? 'text-[#D7BD83]' : 'text-[#8A5A00]'
                      }`}
                    >
                      {tier.scopeNote}
                    </p>
                    <ul className="space-y-2.5">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-sm">
                          <Check
                            className={`h-4 w-4 shrink-0 mt-0.5 ${
                              isRecommended ? 'text-[#F0A928]' : 'text-[#8A5A00]'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-8 pt-4">
                  <button
                    type="button"
                    onClick={() => setSelectedPlanId(tier.id)}
                    className={`inline-flex h-11 w-full items-center justify-center rounded-xl text-[13px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928] ${
                      isRecommended
                        ? 'bg-[#F0A928] text-[#111315] hover:bg-[#FFBA3D]'
                        : isSelected
                          ? 'bg-[#111315] text-[#F4F0E7]'
                          : 'border border-[#111315] bg-transparent text-[#111315] hover:bg-[#111315] hover:text-[#F4F0E7]'
                    }`}
                  >
                    {isSelected ? 'Selected in Calculator' : `Calculate with ${tier.name}`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Interactive Pricing Calculator */}
        <div className="mt-12 rounded-2xl border border-[#242A32] bg-[#111315] text-[#F4F0E7] p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Inputs Column */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#D7BD83]">
                <Calculator className="h-4 w-4 text-[#F0A928]" aria-hidden="true" />
                <span>Interactive Subscription Estimator</span>
              </div>

              <div>
                <h3 className="font-sora text-2xl font-bold tracking-tight text-[#F4F0E7]">
                  Estimate your monthly &amp; annual school subscription
                </h3>
                <p className="mt-1.5 text-sm text-[#A6ACB5]">
                  Select a proposed tier and enter your approximate student strength.
                </p>
              </div>

              {/* Plan Picker */}
              <div>
                <span className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A6ACB5] mb-2.5">
                  1. Select Proposed Plan
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {SAAS_PRICING_TIERS.map((tier) => {
                    const active = tier.id === selectedPlanId;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setSelectedPlanId(tier.id)}
                        aria-pressed={active}
                        className={`rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928] ${
                          active
                            ? 'border-[#F0A928] bg-[#14243A] text-[#F4F0E7]'
                            : 'border-[#2C333C] bg-[#161A1E] text-[#A6ACB5] hover:border-[#D7BD83]'
                        }`}
                      >
                        <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#D7BD83]">
                          {tier.name}
                        </span>
                        <span className="mt-0.5 block font-sora text-sm sm:text-base font-semibold text-[#F4F0E7]">
                          ₹{tier.pricePerStudent}/stu
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Student Count Input & Range Slider */}
              <div>
                <div className="flex items-center justify-between gap-4 mb-2.5">
                  <label
                    htmlFor="pricing-student-count"
                    className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#A6ACB5]"
                  >
                    2. Number of Students
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="pricing-student-count"
                      type="number"
                      min={1}
                      max={25000}
                      value={studentCount || ''}
                      onChange={(e) => handleStudentInput(e.target.value)}
                      className="w-28 rounded-lg border border-[#34383A] bg-[#191C1F] px-3 py-1.5 text-right font-mono text-sm font-semibold text-[#F4F0E7] focus:border-[#F0A928] focus:outline-none"
                    />
                    <span className="text-xs text-[#8E959E]">students</span>
                  </div>
                </div>
                <input
                  type="range"
                  aria-label="Slide to adjust number of students"
                  min={50}
                  max={3000}
                  step={25}
                  value={Math.min(3000, Math.max(50, safeStudentCount))}
                  onChange={(e) => setStudentCount(Number(e.target.value))}
                  className="w-full accent-[#F0A928] cursor-pointer"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-[#787F88]">
                  <span>50 students</span>
                  <span>1,500 students</span>
                  <span>3,000+ students</span>
                </div>
              </div>
            </div>

            {/* Live Estimate Readout Column */}
            <div className="lg:col-span-5 rounded-xl border border-[#2B3748] bg-[#14243A] p-6 sm:p-7">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D7BD83]">
                Estimated Subscription
              </p>

              <dl className="mt-4 space-y-4 border-b border-[#253B59] pb-5">
                <div className="flex items-center justify-between gap-4 text-sm">
                  <dt className="text-[#CBD5E1]">Selected plan</dt>
                  <dd className="font-mono font-semibold text-[#F4F0E7]">
                    {activeTier.name} (₹{activeTier.pricePerStudent}/student)
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 text-sm">
                  <dt className="text-[#CBD5E1]">Number of students</dt>
                  <dd className="font-mono font-semibold text-[#F4F0E7]">
                    {safeStudentCount.toLocaleString('en-IN')}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 pt-2 border-t border-[#253B59]">
                  <dt className="text-sm text-[#CBD5E1]">Monthly estimate</dt>
                  <dd className="font-sora text-2xl sm:text-3xl font-bold text-[#F0A928]">
                    {formatInr(monthlyEstimate)}
                    <span className="text-xs font-normal text-[#CBD5E1]"> / mo</span>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-sm text-[#CBD5E1]">Annual estimate (12 months)</dt>
                  <dd className="font-sora text-lg font-semibold text-[#F4F0E7]">
                    {formatInr(annualEstimate)}
                    <span className="text-xs font-normal text-[#94A3B8]"> / yr</span>
                  </dd>
                </div>
              </dl>

              <p className="mt-4 text-[11.5px] leading-relaxed text-[#CBD5E1]">
                Excludes applicable taxes, SMS usage, payment gateway fees, and custom onboarding or
                feature setup where applicable.
              </p>

              <button
                type="button"
                onClick={handleRequestQuote}
                className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-[#F0A928] px-5 text-sm font-semibold text-[#111315] transition-colors hover:bg-[#FFBA3D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928]"
              >
                <span>Get a Custom Quote</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <p className="mt-8 text-center text-sm sm:text-base font-medium text-[#4B5056]">
          Not sure which plan is right for your school?{' '}
          <button
            type="button"
            onClick={handleRequestQuote}
            className="text-[#14243A] underline decoration-[#F0A928] decoration-2 underline-offset-4 hover:text-[#8A5A00]"
          >
            Let&apos;s discuss your requirements.
          </button>
        </p>
      </div>
    </section>
  );
};
