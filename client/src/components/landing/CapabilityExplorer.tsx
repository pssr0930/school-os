import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { PLATFORM_MODULES, type MarketingModuleSpec } from '../../data/marketingContent';

export type SimpleCapabilitySpec = MarketingModuleSpec;

const CAPABILITIES = PLATFORM_MODULES;

interface CapabilityExplorerProps {
  onSelectDemo?: () => void;
}

export const CapabilityExplorer: React.FC<CapabilityExplorerProps> = ({ onSelectDemo }) => {
  const reducedMotion = Boolean(useReducedMotion());
  const [selectedIdx, setSelectedIdx] = useState(0);
  const desktopTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const mobileTabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const active = CAPABILITIES[selectedIdx];

  const handleDesktopKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let next = idx;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      next = (idx + 1) % CAPABILITIES.length;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      next = (idx - 1 + CAPABILITIES.length) % CAPABILITIES.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      next = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      next = CAPABILITIES.length - 1;
    } else {
      return;
    }
    setSelectedIdx(next);
    desktopTabRefs.current[next]?.focus();
  };

  const handleMobileKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let next = idx;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      next = (idx + 1) % CAPABILITIES.length;
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      next = (idx - 1 + CAPABILITIES.length) % CAPABILITIES.length;
    } else {
      return;
    }
    setSelectedIdx(next);
    mobileTabRefs.current[next]?.focus();
  };

  const handleBookDemo = () => {
    if (onSelectDemo) {
      onSelectDemo();
      return;
    }
    document.getElementById('demo')?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth'
    });
  };

  return (
    <section
      id="capabilities"
      aria-label="Platform Capabilities"
      className="relative z-10 scroll-mt-16 bg-[#191C1F] text-[#F4F0E7] border-t border-[#34383A] py-[48px] md:py-[64px] lg:py-[96px]"
    >
      {/* Top 48px amber connector flowing from the previous story section */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[48px] w-px bg-[#F0A928]"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-[1440px] px-5 sm:px-6 md:px-12">
        {/* HEADER ROW: single baseline-aligned row on desktop/tablet, 1px bottom border */}
        <div className="flex flex-col gap-3 md:grid md:grid-cols-12 md:items-baseline border-b border-[#34383A] pb-5">
          <p className="md:col-span-4 font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[#A6A7A3]">
            02 / PLATFORM
          </p>
          <h2 className="md:col-start-5 md:col-span-8 font-sora font-semibold tracking-[-0.03em] leading-[1.02] text-[#F4F0E7] text-[clamp(2rem,4vw,4rem)]">
            Everything your <span className="text-[#F0A928]">school</span> runs on.
          </h2>
        </div>

        {/* MOBILE (<768px): HORIZONTAL SCROLL SNAP TAB STRIP (44px tall, amber underline, no scrollbar) */}
        <div
          role="tablist"
          aria-label="Platform capabilities"
          style={{ scrollbarWidth: 'none' }}
          className="mt-5 flex md:hidden items-center gap-6 overflow-x-auto snap-x snap-mandatory border-b border-[#34383A] [&::-webkit-scrollbar]:hidden"
        >
          {CAPABILITIES.map((cap, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <button
                key={cap.id}
                ref={(el) => {
                  mobileTabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`capability-panel-${cap.id}`}
                onClick={() => setSelectedIdx(idx)}
                onKeyDown={(e) => handleMobileKeyDown(e, idx)}
                className={`relative snap-start shrink-0 h-[44px] min-h-[44px] flex items-center font-mono text-[12px] uppercase tracking-[0.12em] whitespace-nowrap transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928] focus-visible:outline-offset-2 ${
                  isSelected
                    ? 'text-[#F4F0E7] font-semibold'
                    : 'text-[#F4F0E7]/50 hover:text-[#F4F0E7]/80'
                }`}
              >
                <span>{cap.name}</span>
                {isSelected && (
                  <span
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#F0A928]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* ONE FRAMED CONSOLE (single 1px #34383A rectangle, 0 radius, fixed 480px on desktop) */}
        <div className="mt-5 md:mt-6 border border-[#34383A] rounded-none md:h-[480px] grid grid-cols-1 md:grid-cols-12">
          {/* LEFT (cols 1-5): 6 EQUAL 80px ROWS ON DESKTOP/TABLET */}
          <div
            role="tablist"
            aria-label="Platform capabilities"
            aria-orientation="vertical"
            className="hidden md:flex md:col-span-5 flex-col h-full border-r border-[#34383A]"
          >
            {CAPABILITIES.map((cap, idx) => {
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={cap.id}
                  ref={(el) => {
                    desktopTabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`capability-panel-${cap.id}`}
                  onClick={() => setSelectedIdx(idx)}
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onFocus={() => setSelectedIdx(idx)}
                  onKeyDown={(e) => handleDesktopKeyDown(e, idx)}
                  className={`relative flex h-[80px] flex-1 w-full items-center gap-5 border-b border-[#34383A] last:border-b-0 pl-6 pr-4 text-left transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928] focus-visible:-outline-offset-2 ${
                    isSelected
                      ? 'bg-[#1F2326] text-[#F4F0E7]'
                      : 'bg-transparent text-[#F4F0E7]/50 hover:text-[#F4F0E7]/80'
                  }`}
                >
                  <span
                    className={`absolute inset-y-0 left-0 w-[3px] transition-colors ${
                      isSelected ? 'bg-[#F0A928]' : 'bg-transparent'
                    }`}
                    aria-hidden="true"
                  />

                  <span className="font-mono text-[12px] tracking-[0.12em] shrink-0">
                    {cap.index}
                  </span>

                  <span className="font-sora font-semibold tracking-[-0.03em] leading-none text-[clamp(1.5rem,2.4vw,2.25rem)]">
                    {cap.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* RIGHT (cols 6-12): CONSOLE DETAIL PANEL */}
          <div
            id={`capability-panel-${active.id}`}
            role="tabpanel"
            aria-label={active.name}
            className="relative overflow-hidden md:col-span-7 md:h-full p-[24px] md:p-[28px] lg:p-[40px] flex flex-col justify-between gap-7 md:gap-0"
          >
            {/* a) Top row: ghost numeral + USED BY role label */}
            <div className="flex items-start justify-between gap-4">
              <div
                aria-hidden="true"
                className="pointer-events-none select-none overflow-hidden absolute top-4 left-5 z-0 opacity-40 md:static md:z-auto md:opacity-100"
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    key={active.index}
                    initial={reducedMotion ? false : { y: '100%' }}
                    animate={{ y: 0 }}
                    exit={reducedMotion ? undefined : { y: '-100%' }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.25,
                      ease: [0.22, 1, 0.36, 1]
                    }}
                    className="block font-sora font-semibold tracking-[-0.04em] leading-[0.82] text-[6rem] md:text-[clamp(6rem,10vw,10rem)] text-transparent [-webkit-text-stroke:1px_#6B7278] md:[-webkit-text-stroke:1px_#34383A]"
                  >
                    {active.index}
                  </motion.span>
                </AnimatePresence>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`role-${active.id}`}
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: reducedMotion ? 0 : 0.2 }}
                  className="relative z-10 ml-auto text-right shrink-0"
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A7A3]">
                    USED BY
                  </p>
                  <p className="mt-1 font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-[#F4F0E7]">
                    {active.usedBy}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* b) Middle: module name + 1-sentence summary */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`mid-${active.id}`}
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: reducedMotion ? 0 : 0.2 }}
                className="relative z-10"
              >
                <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[#F0A928]">
                  {active.name}
                </p>

                <p className="mt-2.5 max-w-[44ch] text-[18px] lg:text-[20px] leading-[1.45] text-[#F4F0E7]">
                  {active.sentence}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* c) Bottom: 3 verified capability rows with hairlines & amber squares */}
            <AnimatePresence mode="wait">
              <motion.ul
                key={`bullets-${active.id}`}
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: reducedMotion ? 0 : 0.2 }}
                className="relative z-10 border-t border-[#34383A]"
              >
                {active.capabilities.map((bullet, bIdx) => (
                  <li
                    key={bIdx}
                    className="flex items-center gap-3.5 border-b border-[#34383A] py-2.5 lg:py-3 text-[15px] lg:text-[16px] leading-[1.4] text-[#F4F0E7]"
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 bg-[#F0A928]"
                      aria-hidden="true"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </motion.ul>
            </AnimatePresence>
          </div>
        </div>

        {/* FOOTER STRIP OF THE CONSOLE: 64px row under block, same border */}
        <div className="border-x border-b border-[#34383A] rounded-none md:h-[64px] px-5 md:px-6 py-4 md:py-0 flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-[#191C1F]">
          <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-[#A6A7A3]">
            SIX MODULES. ONE RECORD.
          </p>

          <button
            type="button"
            onClick={handleBookDemo}
            className="vidyut-btn !h-[44px] w-full md:w-auto inline-flex items-center justify-center gap-3 border border-[#F4F0E7] bg-transparent px-6 font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-[#F4F0E7] whitespace-nowrap hover:text-[#111315] hover:border-[#F0A928] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928]"
          >
            <span className="vidyut-btn-wipe" aria-hidden="true" />
            <span className="relative z-10">BOOK A DEMO</span>
            <ArrowRight className="vidyut-btn-arrow relative z-10 h-4 w-4 shrink-0" />
          </button>
        </div>
      </div>
    </section>
  );
};
