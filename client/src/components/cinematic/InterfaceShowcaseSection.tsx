import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { INTERFACE_SCREENS } from '../../data/cinematicContent';

export const InterfaceShowcaseSection: React.FC = () => {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeId, setActiveId] = useState<string>(INTERFACE_SCREENS[0].id);

  const screen = INTERFACE_SCREENS.find((s) => s.id === activeId) || INTERFACE_SCREENS[0];

  return (
    <section
      id="interface-showcase"
      aria-label="VIDYUT application interface showcase"
      className="bg-[#F5F3EF] text-[#09090B] py-24 lg:py-32 border-t border-[#E4E0D6]"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        {/* Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8A5A00]">
              05 / Product Interface
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.3rem,4.5vw,3.85rem)] font-bold tracking-[-0.035em] leading-[1.02] text-[#09090B]">
              <span className="block">Powerful behind the scenes.</span>
              <span className="block text-[#8A5A00] mt-1">Simple on the screen.</span>
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-base leading-relaxed text-[#52525B]">
            Switch through the core workspaces inside VIDYUT. All entries below use fictional
            demonstration names to illustrate the live interface structure.
          </p>
        </div>

        {/* Selectable Module Tabs */}
        <div
          role="tablist"
          aria-label="Product interface screens"
          className="mt-10 flex items-center gap-2 overflow-x-auto border-b border-[#D8D2C5] pb-3"
        >
          {INTERFACE_SCREENS.map((item) => {
            const selected = item.id === screen.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(item.id)}
                className={`shrink-0 rounded-[4px] px-4 py-2 font-mono text-xs uppercase tracking-[0.08em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB547] ${
                  selected
                    ? 'bg-[#09090B] text-[#FFB547] font-semibold'
                    : 'border border-[#D8D2C5] bg-[#FFFFFF] text-[#52525B] hover:border-[#09090B] hover:text-[#09090B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Pure Software Interface Canvas (Zero Laptop Mockup Chrome) */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Central Software Frame */}
          <div className="lg:col-span-8 border border-[#27272A] bg-[#09090B] text-[#F5F3EF] shadow-[0_28px_70px_-24px_rgba(9,9,11,0.45)]">
            {/* Clean Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#27272A] bg-[#111113] px-5 py-3.5">
              <div className="flex items-center gap-3">
                <img
                  src="/vidyut-wordmark-white.png"
                  alt="VIDYUT Interface"
                  className="h-4 w-auto object-contain"
                />
                <span className="h-3 w-px bg-[#27272A]" aria-hidden="true" />
                <span className="font-mono text-[11px] text-[#A1A1AA]">{screen.route}</span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FFB547]">
                Demo Workspace Preview
              </span>
            </div>

            <div className="p-6 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={screen.id}
                  initial={reducedMotion ? false : { opacity: 0.35, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0.35 }}
                  transition={{ duration: reducedMotion ? 0 : 0.2 }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F5F3EF]">
                      {screen.headline}
                    </h3>
                    <p className="mt-2 text-sm text-[#A1A1AA]">{screen.explanation}</p>
                  </div>

                  {/* Interactive Data Table Preview (Fictional Demo Rows) */}
                  <div className="overflow-x-auto border border-[#27272A] bg-[#111113]">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-[#27272A] bg-[#18181B] font-mono text-[10px] uppercase tracking-[0.12em] text-[#D7BD83]">
                          {screen.columns.map((col) => (
                            <th key={col} className="px-4 py-3 font-medium whitespace-nowrap">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1E1E22]">
                        {screen.rows.map((row) => (
                          <tr key={row.col1 + row.col2} className="hover:bg-[#18181B]/60">
                            <td className="px-4 py-3.5 font-mono text-xs text-[#FFB547] whitespace-nowrap">
                              {row.col1}
                            </td>
                            <td className="px-4 py-3.5 font-medium text-[#F5F3EF] whitespace-nowrap">
                              {row.col2}
                            </td>
                            <td className="px-4 py-3.5 text-[#A1A1AA] whitespace-nowrap">
                              {row.col3}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <span
                                className={`inline-block px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] ${
                                  row.accent
                                    ? 'border border-[#FFB547]/50 bg-[#FFB547]/10 text-[#FFB547]'
                                    : 'border border-[#27272A] bg-[#09090B] text-[#E4E4E7]'
                                }`}
                              >
                                {row.col4}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Right: Positioned Workflow Annotations */}
          <div className="lg:col-span-4 space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A5A00]">
              Interface Annotations
            </p>
            <div className="divide-y divide-[#D8D2C5] border-y border-[#D8D2C5]">
              {screen.annotations.map((note) => (
                <div key={note.num} className="py-5">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold text-[#8A5A00]">
                      {note.num}
                    </span>
                    <h4 className="font-display text-base font-bold text-[#09090B]">
                      {note.title}
                    </h4>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#52525B] pl-7">
                    {note.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
