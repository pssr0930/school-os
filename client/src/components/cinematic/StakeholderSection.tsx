import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { STAKEHOLDERS } from '../../data/cinematicContent';

export const StakeholderSection: React.FC = () => {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeId, setActiveId] = useState<string>(STAKEHOLDERS[0].id);

  const activeRole = STAKEHOLDERS.find((s) => s.id === activeId) || STAKEHOLDERS[0];

  return (
    <section
      id="stakeholders"
      aria-label="Benefits for every school stakeholder"
      className="bg-[#111113] text-[#F5F3EF] py-24 lg:py-32 border-t border-[#1E1E22]"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Role Selector Tabs */}
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D7BD83]">
              06 / Every Stakeholder
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.1rem,3.8vw,3.25rem)] font-bold tracking-[-0.035em] leading-[1.05] text-[#F5F3EF]">
              Designed for everyone who keeps a school running.
            </h2>

            <div
              role="tablist"
              aria-label="School stakeholder roles"
              className="mt-8 border-t border-[#27272A]"
            >
              {STAKEHOLDERS.map((item, idx) => {
                const selected = item.id === activeRole.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveId(item.id)}
                    className={`flex w-full items-center justify-between border-b border-[#27272A] py-4 px-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FFB547] ${
                      selected
                        ? 'bg-[#18181B] border-l-2 border-l-[#FFB547] text-[#F5F3EF]'
                        : 'text-[#A1A1AA] hover:text-[#F5F3EF]'
                    }`}
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="font-mono text-xs text-[#FFB547]">
                        0{idx + 1}
                      </span>
                      <span className="font-display text-lg font-semibold">
                        {item.role}
                      </span>
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#D7BD83]">
                      {item.id === 'parents' ? 'SMS + Receipts' : 'Live Portal'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Editorial Detail Panel */}
          <div className="lg:col-span-7 border border-[#27272A] bg-[#09090B] p-7 sm:p-10 min-h-[380px] flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeRole.id}
                initial={reducedMotion ? false : { opacity: 0.35, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0.35 }}
                transition={{ duration: reducedMotion ? 0 : 0.2 }}
                className="space-y-6"
              >
                <div className="border-b border-[#1E1E22] pb-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FFB547]">
                    {activeRole.role}
                  </p>
                  <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F3EF]">
                    {activeRole.tagline}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
                    {activeRole.summary}
                  </p>
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D7BD83] mb-3">
                    Available Today
                  </p>
                  <ul className="space-y-3">
                    {activeRole.liveCapabilities.map((cap) => (
                      <li key={cap} className="flex items-start gap-3 text-sm text-[#E4E4E7]">
                        <Check
                          className="h-4 w-4 shrink-0 text-[#FFB547] mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {activeRole.upcomingNote && (
                  <div className="border-l-2 border-[#D7BD83] bg-[#18181B] px-4 py-3 text-xs leading-relaxed text-[#D7BD83]">
                    {activeRole.upcomingNote}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
