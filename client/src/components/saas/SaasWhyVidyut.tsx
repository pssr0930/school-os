import React from 'react';
import { SAAS_WHY_BENEFITS } from '../../data/saasLandingContent';

export const SaasWhyVidyut: React.FC = () => {
  return (
    <section
      id="about"
      aria-label="Why VIDYUT"
      className="scroll-mt-[84px] bg-[#111315] text-[#F4F0E7] py-20 lg:py-28 border-t border-[#242A32]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Editorial Thesis */}
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D7BD83]">
              05 / Why VIDYUT
            </p>
            <h2 className="mt-4 font-sora text-[clamp(2rem,3.6vw,3.1rem)] font-bold tracking-[-0.03em] leading-[1.06] text-[#F4F0E7]">
              Designed Around the Way Schools Work.
            </h2>
            <p className="mt-5 text-[16px] leading-[1.72] text-[#A9AFB7]">
              Schools do not operate inside disconnected spreadsheets. Admissions affect fee
              ledgers, attendance drives parent communication, and payments depend on accurate
              student records. VIDYUT connects these everyday steps in one calm workspace built by
              PSSR Technologies.
            </p>

            <div className="mt-8 rounded-2xl border border-[#28313D] bg-[#14243A]/55 p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D7BD83]">
                Built for Practical Adoption
              </p>
              <p className="mt-2 font-sora text-base font-semibold text-[#F4F0E7]">
                Focused on daily reliability rather than bloated menus.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#B7C0CC]">
                Every module focuses on the core tasks principals, teachers, office teams, and
                accountants handle every day.
              </p>
            </div>
          </div>

          {/* Right Structured Principles List */}
          <div className="lg:col-span-7 border-t border-[#262D37]">
            {SAAS_WHY_BENEFITS.map((benefit) => (
              <div
                key={benefit.index}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 border-b border-[#262D37] py-6"
              >
                <div className="sm:col-span-2">
                  <span className="font-mono text-xs tracking-[0.14em] text-[#F0A928]">
                    {benefit.index}
                  </span>
                </div>
                <div className="sm:col-span-10">
                  <h3 className="font-sora text-lg font-semibold tracking-tight text-[#F4F0E7]">
                    {benefit.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A6ACB5]">
                    {benefit.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
