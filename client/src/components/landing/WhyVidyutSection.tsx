import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { WHY_VIDYUT_BENEFITS } from '../../data/marketingContent';

const EASE = [0.22, 1, 0.36, 1] as const;

export const WhyVidyutSection: React.FC = () => {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <section
      id="why-vidyut"
      aria-label="Why VIDYUT"
      className="relative z-10 scroll-mt-20 bg-[#111315] text-[#F4F0E7] border-t border-[#34383A] py-[72px] md:py-[96px] lg:py-[128px]"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-6 md:px-12">
        {/* TOP HEADER */}
        <div className="pb-10 md:pb-14">
          <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[#F0A928]">
            03 / WHY VIDYUT
          </p>
          <h2 className="mt-3 font-sora font-semibold tracking-[-0.03em] leading-[0.98] text-[#F4F0E7] text-[clamp(2.25rem,4.8vw,4.5rem)]">
            One record. <span className="text-[#F0A928]">Zero</span> rework.
          </h2>
        </div>

        {/* FULL-WIDTH TYPOGRAPHIC HAIRLINE LIST */}
        <ol className="border-t border-[#34383A]">
          {WHY_VIDYUT_BENEFITS.map((row, idx) => (
            <motion.li
              key={row.index}
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: reducedMotion ? 0 : 0.38,
                delay: reducedMotion ? 0 : idx * 0.05,
                ease: EASE
              }}
              className="border-b border-[#34383A] py-7 md:py-9 grid grid-cols-1 md:grid-cols-12 items-baseline gap-3 md:gap-8 transition-colors duration-200 hover:border-b-[#F0A928]/60"
            >
              <span className="md:col-span-2 font-sora text-[1.75rem] md:text-[2.25rem] font-semibold tracking-[-0.03em] leading-none text-[#F0A928]">
                {row.index}
              </span>

              <h3 className="md:col-span-5 font-sora text-[20px] sm:text-[24px] md:text-[26px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#F4F0E7]">
                {row.headline}
              </h3>

              <p className="md:col-span-5 max-w-[44ch] text-[15px] md:text-[16px] leading-[1.55] text-[#A6A7A3]">
                {row.outcome}
              </p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
};
