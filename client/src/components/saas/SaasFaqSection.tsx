import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { SAAS_FAQS } from '../../data/saasLandingContent';

export const SaasFaqSection: React.FC = () => {
  const reducedMotion = Boolean(useReducedMotion());
  const [openId, setOpenId] = useState<string>(SAAS_FAQS[0].id);

  return (
    <section
      id="faq"
      aria-label="Frequently asked questions"
      className="scroll-mt-[84px] bg-[#111315] text-[#F4F0E7] py-20 lg:py-28 border-t border-[#242A32]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D7BD83]">
              08 / Questions &amp; Answers
            </p>
            <h2 className="mt-4 font-sora text-[clamp(1.9rem,3.4vw,2.85rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#F4F0E7]">
              Clear answers before you book a demo.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#A6ACB5]">
              Everything you need to know about onboarding, staff access, data import, and pricing.
            </p>
          </div>

          <div className="lg:col-span-8 border-t border-[#262D37]">
            {SAAS_FAQS.map((item, idx) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="border-b border-[#262D37]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`saas-faq-panel-${item.id}`}
                    onClick={() => setOpenId(isOpen ? '' : item.id)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-[#F0A928] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#F0A928]"
                  >
                    <span className="flex items-baseline gap-3.5 pr-2">
                      <span className="font-mono text-xs text-[#D7BD83]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-sora text-base sm:text-lg font-semibold text-[#F4F0E7]">
                        {item.question}
                      </span>
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#D7BD83] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#F0A928]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`saas-faq-panel-${item.id}`}
                        initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: reducedMotion ? 0 : 0.2 }}
                        className="overflow-hidden"
                      >
                        <p className="pl-8 pb-6 pr-6 text-sm sm:text-[15px] leading-relaxed text-[#A9AFB7]">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
