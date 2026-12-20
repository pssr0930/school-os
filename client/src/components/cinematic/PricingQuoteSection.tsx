import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { QUOTE_STRENGTH_BANDS, SCOPING_MODULES } from '../../data/cinematicContent';

export interface QuoteScopeSelection {
  strengthBand: string;
  selectedModules: string[];
}

interface PricingQuoteSectionProps {
  onRequestQuote: (selection: QuoteScopeSelection) => void;
}

export const PricingQuoteSection: React.FC<PricingQuoteSectionProps> = ({ onRequestQuote }) => {
  const [strengthBand, setStrengthBand] = useState<string>(QUOTE_STRENGTH_BANDS[1]);
  const [selectedModules, setSelectedModules] = useState<string[]>([
    SCOPING_MODULES[0],
    SCOPING_MODULES[1],
    SCOPING_MODULES[2],
    SCOPING_MODULES[3]
  ]);

  const toggleModule = (mod: string) => {
    setSelectedModules((prev) =>
      prev.includes(mod) ? (prev.length > 1 ? prev.filter((m) => m !== mod) : prev) : [...prev, mod]
    );
  };

  const handleSubmitScope = () => {
    onRequestQuote({ strengthBand, selectedModules });
  };

  return (
    <section
      id="pricing"
      aria-label="VIDYUT practical pricing and custom quote request"
      className="scroll-mt-[72px] bg-[#09090B] text-[#F5F3EF] py-24 lg:py-32 border-t border-[#1E1E22]"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Explanation */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D7BD83]">
                08 / Practical Pricing
              </p>
              <h2 className="mt-4 font-display text-[clamp(2.3rem,4.3vw,3.7rem)] font-bold tracking-[-0.035em] leading-[1.03] text-[#F5F3EF]">
                <span className="block">Modern technology.</span>
                <span className="block text-[#FFB547] mt-1">Practical pricing.</span>
              </h2>
              <p className="mt-5 text-base leading-[1.7] text-[#A1A1AA]">
                Every school operates at a different scale. Instead of locking your institution into
                fixed tiers with unused modules, we scope a transparent quote based on your student
                strength and operational requirements.
              </p>
            </div>

            <div className="border-t border-[#27272A] pt-6 space-y-3 text-sm text-[#A1A1AA]">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D7BD83]">
                What we confirm in every quote
              </p>
              <ul className="space-y-2.5">
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-[#FFB547] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Institution-wide onboarding &amp; school-code setup scope</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-[#FFB547] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Pricing tailored to approximate active student strength &amp; billing cadence</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-[#FFB547] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Clear disclosure of optional SMS usage, custom setup, and applicable taxes</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right: Interactive Scope Builder (Request a Quote) */}
          <div className="lg:col-span-7 border border-[#27272A] bg-[#111113] p-6 sm:p-8 lg:p-10 space-y-8">
            <div className="border-b border-[#27272A] pb-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#FFB547]">
                Tailored Institution Quote
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#F5F3EF]">
                Configure your school&apos;s onboarding scope
              </h3>
              <p className="mt-1.5 text-sm text-[#A1A1AA]">
                Select your approximate student count and modules below—your selection pre-fills the
                quote form.
              </p>
            </div>

            {/* Step 1: Student Strength */}
            <div>
              <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#D7BD83] mb-3">
                1. Approximate Student Count
              </span>
              <div className="flex flex-wrap gap-2">
                {QUOTE_STRENGTH_BANDS.map((band) => {
                  const active = strengthBand === band;
                  return (
                    <button
                      key={band}
                      type="button"
                      onClick={() => setStrengthBand(band)}
                      aria-pressed={active}
                      className={`rounded-[4px] border px-3.5 py-2 font-mono text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB547] ${
                        active
                          ? 'border-[#FFB547] bg-[#FFB547] text-[#09090B] font-semibold'
                          : 'border-[#27272A] bg-[#09090B] text-[#E4E4E7] hover:border-[#D7BD83]'
                      }`}
                    >
                      {band}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Modules Needed */}
            <div>
              <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#D7BD83] mb-3">
                2. Modules Your School Needs
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SCOPING_MODULES.map((mod) => {
                  const selected = selectedModules.includes(mod);
                  return (
                    <button
                      key={mod}
                      type="button"
                      onClick={() => toggleModule(mod)}
                      aria-pressed={selected}
                      className={`flex items-center justify-between gap-3 rounded-[4px] border px-4 py-3 text-left text-xs sm:text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB547] ${
                        selected
                          ? 'border-[#FFB547]/80 bg-[#18181B] text-[#F5F3EF]'
                          : 'border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:border-[#3F3F46]'
                      }`}
                    >
                      <span>{mod}</span>
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border ${
                          selected
                            ? 'border-[#FFB547] bg-[#FFB547] text-[#09090B]'
                            : 'border-[#3F3F46]'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Summary & Primary CTA */}
            <div className="border-t border-[#27272A] pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="text-xs text-[#A1A1AA] space-y-1">
                <p className="font-mono uppercase tracking-[0.1em] text-[#D7BD83]">
                  {strengthBand} · {selectedModules.length} modules selected
                </p>
                <p>No setup surprises. Clear quote sent directly to your school.</p>
              </div>

              <button
                type="button"
                onClick={handleSubmitScope}
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2.5 rounded-[4px] bg-[#FFB547] px-6 text-sm font-semibold text-[#09090B] transition-colors hover:bg-[#FFC46B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB547]"
              >
                <span>Get a Quote for Your School</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
