import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { WALKTHROUGH_CHAPTERS } from '../../data/cinematicContent';

export const WalkthroughSection: React.FC = () => {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeIdx, setActiveIdx] = useState(0);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    chapterRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveIdx(idx);
            }
          });
        },
        {
          rootMargin: '-35% 0px -45% 0px',
          threshold: 0.1
        }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((obs) => obs.disconnect());
  }, []);

  const currentChapter = WALKTHROUGH_CHAPTERS[activeIdx] || WALKTHROUGH_CHAPTERS[0];

  return (
    <section
      id="how-it-works"
      aria-label="How VIDYUT works from school gate to administrator desk"
      className="scroll-mt-[72px] bg-[#111113] text-[#F5F3EF] py-24 lg:py-32 border-t border-[#1E1E22]"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        {/* Section Heading */}
        <div className="max-w-3xl pb-14 border-b border-[#27272A]">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D7BD83]">
            03 / How VIDYUT Works
          </p>
          <h2 className="mt-4 font-display text-[clamp(2.3rem,4.5vw,3.85rem)] font-bold tracking-[-0.035em] leading-[1.02] text-[#F5F3EF]">
            <span className="block">From the school gate.</span>
            <span className="block text-[#FFB547] mt-1">
              To the administrator&apos;s desk.
            </span>
          </h2>
          <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#A1A1AA] max-w-[54ch]">
            Follow one school day through five connected chapters—without switching tools or
            re-entering student details.
          </p>
        </div>

        {/* Desktop: Scroll Chapters Left + Sticky Visual Panel Right | Mobile: Integrated Vertical Walkthrough */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Narrative Chapters */}
          <div className="lg:col-span-6 space-y-8 lg:space-y-24 lg:pb-24">
            {WALKTHROUGH_CHAPTERS.map((ch, idx) => {
              const isActive = idx === activeIdx;
              return (
                <article
                  key={ch.id}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  onClick={() => setActiveIdx(idx)}
                  className={`cursor-pointer border-l-2 pl-6 py-2 transition-colors ${
                    isActive
                      ? 'border-[#FFB547]'
                      : 'border-[#27272A] hover:border-[#D7BD83]/60'
                  }`}
                >
                  <p
                    className={`font-mono text-[11px] uppercase tracking-[0.16em] ${
                      isActive ? 'text-[#FFB547]' : 'text-[#A1A1AA]'
                    }`}
                  >
                    {ch.chapter}
                  </p>
                  <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F3EF]">
                    {ch.title}
                  </h3>
                  <p className="mt-2 font-mono text-xs text-[#D7BD83]">{ch.subtitle}</p>
                  <p className="mt-4 text-sm sm:text-base leading-[1.7] text-[#A1A1AA]">
                    {ch.narrative}
                  </p>

                  {/* Mobile Inline Chapter State Panel (Hidden on Desktop where Sticky Panel renders) */}
                  <div className="lg:hidden mt-6 border border-[#27272A] bg-[#09090B] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-[#1E1E22] pb-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#D7BD83]">
                        {ch.screenLabel}
                      </span>
                      <span className="font-mono text-[10px] text-[#FFB547]">{ch.statusTag}</span>
                    </div>
                    <p className="font-display text-sm font-semibold text-[#F5F3EF]">
                      {ch.screenTitle}
                    </p>
                    <div className="divide-y divide-[#1A1A1E]">
                      {ch.details.map((d) => (
                        <div key={d.key} className="flex justify-between gap-3 py-1.5 text-xs">
                          <span className="text-[#A1A1AA]">{d.key}</span>
                          <span className={d.emphasize ? 'text-[#FFB547] font-medium' : 'text-[#F5F3EF]'}>
                            {d.val}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop Sticky Visual Panel */}
          <div className="hidden lg:block lg:col-span-6 lg:sticky lg:top-28">
            <div className="border border-[#27272A] bg-[#09090B] shadow-[0_32px_70px_-24px_rgba(0,0,0,0.85)]">
              {/* Chapter Progress Strip */}
              <div className="flex items-center justify-between border-b border-[#27272A] bg-[#18181B] px-6 py-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D7BD83]">
                  {currentChapter.screenLabel}
                </span>
                <div className="flex items-center gap-1.5">
                  {WALKTHROUGH_CHAPTERS.map((ch, i) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setActiveIdx(i)}
                      aria-label={`View ${ch.chapter}`}
                      className={`h-1.5 transition-all ${
                        i === activeIdx ? 'w-7 bg-[#FFB547]' : 'w-3 bg-[#3F3F46] hover:bg-[#71717A]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Animated Transition Body */}
              <div className="p-8 min-h-[360px] flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentChapter.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: reducedMotion ? 0 : 0.22 }}
                    className="space-y-6"
                  >
                    <div className="flex items-start justify-between gap-4 border-b border-[#1E1E22] pb-5">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                          {currentChapter.chapter}
                        </p>
                        <h4 className="mt-2 font-display text-2xl font-bold text-[#F5F3EF]">
                          {currentChapter.screenTitle}
                        </h4>
                      </div>
                      <span className="shrink-0 border border-[#FFB547]/50 bg-[#FFB547]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#FFB547]">
                        {currentChapter.statusTag}
                      </span>
                    </div>

                    <div className="divide-y divide-[#1E1E22]">
                      {currentChapter.details.map((row) => (
                        <div
                          key={row.key}
                          className="flex items-center justify-between gap-6 py-4 text-sm"
                        >
                          <span className="font-mono text-xs text-[#A1A1AA]">
                            {row.key}
                          </span>
                          <span
                            className={`text-right font-medium ${
                              row.emphasize ? 'text-[#FFB547]' : 'text-[#F5F3EF]'
                            }`}
                          >
                            {row.val}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-8 border-t border-[#1E1E22] pt-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
                  <span>Illustrative Demo Record · Fictional Data</span>
                  <span className="text-[#D7BD83]">Chapter 0{activeIdx + 1} / 05</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
