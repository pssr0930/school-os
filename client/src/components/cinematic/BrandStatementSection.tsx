import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from 'framer-motion';
import { FRAGMENTED_PAPERS } from '../../data/cinematicContent';

gsap.registerPlugin(ScrollTrigger);

export const BrandStatementSection: React.FC = () => {
  const reducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !trackRef.current) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('.vidyut-transform-row');
      items.forEach((el, i) => {
        const spec = FRAGMENTED_PAPERS[i];
        if (!spec) return;

        gsap.fromTo(
          el,
          {
            rotate: spec.initialRotate,
            x: spec.initialX,
            y: spec.initialY,
            opacity: 0.55
          },
          {
            rotate: 0,
            x: 0,
            y: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: trackRef.current,
              start: 'top 82%',
              end: 'bottom 68%',
              scrub: 0.6
            }
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="overview"
      ref={sectionRef}
      aria-label="Opening brand statement"
      className="scroll-mt-[72px] bg-[#F5F3EF] text-[#09090B] py-24 lg:py-32 border-t border-[#E4E0D6]"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Oversized Editorial Headline Left */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8A5A00]">
              01 / Opening Statement
            </p>
            <h2 className="mt-5 font-display text-[clamp(2.4rem,4.6vw,4rem)] font-bold tracking-[-0.035em] leading-[1.02] text-[#09090B]">
              <span className="block">Less administration.</span>
              <span className="block text-[#8A5A00] mt-1">More education.</span>
            </h2>
            <p className="mt-6 text-lg leading-[1.68] text-[#52525B] max-w-[42ch]">
              Running a school should be about shaping futures, not managing endless paperwork.
            </p>

            <div className="mt-8 border-t border-[#DCD6C8] pt-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8A5A00]">
                From Scattered To Unified
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                Scroll to see five disconnected everyday tasks lock into one structured VIDYUT
                operating ledger.
              </p>
            </div>
          </div>

          {/* Right: GSAP Scroll-Transformed Administrative Stack */}
          <div ref={trackRef} className="lg:col-span-7 space-y-3.5 overflow-hidden py-4 px-2">
            {FRAGMENTED_PAPERS.map((item, idx) => (
              <div
                key={item.id}
                className="vidyut-transform-row border border-[#D8D2C5] bg-[#FFFFFF] p-5 sm:p-6 shadow-[0_8px_24px_-16px_rgba(9,9,11,0.18)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE4] pb-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
                    0{idx + 1} · {item.tag}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8A5A00]">
                    → {item.resolvedTo}
                  </span>
                </div>

                <div className="mt-3.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold tracking-tight text-[#09090B]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#52525B] sm:text-right">{item.problem}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
