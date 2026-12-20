import React from 'react';
import { ArrowRight } from 'lucide-react';
import { SAAS_PROBLEMS } from '../../data/saasLandingContent';

export const SaasProblemSection: React.FC = () => {
  return (
    <section
      id="problem"
      aria-label="Why everyday school management gets complicated"
      className="bg-[#F7F4EC] text-[#111315] py-20 lg:py-28 border-t border-[#E2DDD0]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Sticky Storytelling Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8A5A00]">
              01 / The Everyday Reality
            </p>
            <h2 className="mt-4 font-sora text-[clamp(2rem,3.6vw,3rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#111315]">
              School Management Shouldn&apos;t Be Complicated.
            </h2>
            <p className="mt-5 text-[16px] leading-[1.7] text-[#55595E] max-w-[44ch]">
              Most schools start with paper registers, printed fee cards, and informal chat groups.
              As student strength grows, every small update has to be entered twice or chased across
              different desks.
            </p>

            {/* Editorial Transition Block */}
            <div className="mt-8 rounded-r-xl border-l-2 border-[#F0A928] bg-[#FAF8F2] p-5 border-y border-r border-y-[#E2DDD0] border-r-[#E2DDD0]">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8A5A00]">
                The VIDYUT Shift
              </p>
              <p className="mt-2 font-sora text-lg font-semibold tracking-tight text-[#111315]">
                One platform. A simpler way to manage everything.
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#55595E]">
                Every admission, attendance entry, fee update, and receipt lives inside one shared
                school workspace.
              </p>
            </div>
          </div>

          {/* Right Vertical Narrative Flow */}
          <div className="lg:col-span-7">
            <div className="border-t border-[#D9D4C6]">
              {SAAS_PROBLEMS.map((item) => (
                <article
                  key={item.index}
                  className="group grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 border-b border-[#D9D4C6] py-7 transition-colors hover:bg-[#FAF8F2]/80 px-2 sm:px-4"
                >
                  <div className="sm:col-span-1">
                    <span className="font-mono text-xs font-semibold tracking-[0.12em] text-[#8A5A00]">
                      {item.index}
                    </span>
                  </div>

                  <div className="sm:col-span-11 space-y-3">
                    <h3 className="font-sora text-lg sm:text-xl font-semibold tracking-tight text-[#111315]">
                      {item.pain}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#55595E]">
                      {item.detail}
                    </p>
                    <div className="flex items-start gap-2.5 pt-1 text-sm font-medium text-[#14243A]">
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-[#B7791F] mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item.resolution}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
