import React from 'react';
import { SAAS_ONBOARDING_STEPS } from '../../data/saasLandingContent';

export const SaasHowItWorks: React.FC = () => {
  return (
    <section
      id="how-it-works"
      aria-label="How onboarding works"
      className="scroll-mt-[84px] bg-[#FAF8F2] text-[#111315] py-20 lg:py-28 border-t border-[#E2DDD0]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8A5A00]">
            04 / How It Works
          </p>
          <h2 className="mt-4 font-sora text-[clamp(2rem,3.6vw,3rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#111315]">
            Getting Started Is Simpler Than You Think.
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed text-[#55595E]">
            Our team handles account setup and guides your school step by step—no technical
            experience needed from your staff.
          </p>
        </div>

        {/* Desktop: Open Horizontal Process | Mobile: Vertical Timeline (Zero Square Boxes) */}
        <div className="relative mt-14">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-6 left-6 right-6 h-px bg-[#D9D4C6]"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-7">
            {SAAS_ONBOARDING_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative pl-12 lg:pl-0 border-l lg:border-l-0 border-[#D9D4C6] pb-2 lg:pb-0"
              >
                <div className="absolute -left-[18px] top-0 lg:static lg:mb-6 flex h-9 w-9 lg:h-12 lg:w-12 items-center justify-center rounded-full bg-[#111315] font-mono text-xs lg:text-sm font-semibold text-[#F0A928] ring-4 ring-[#FAF8F2] z-10">
                  {item.step}
                </div>

                <div
                  aria-hidden="true"
                  className="hidden lg:block mb-4 h-[2px] w-10 rounded-full bg-[#F0A928]"
                />

                <h3 className="font-sora text-lg sm:text-xl font-bold tracking-tight text-[#111315]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#55595E]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
