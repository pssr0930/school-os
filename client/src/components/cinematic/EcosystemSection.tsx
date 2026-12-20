import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ECOSYSTEM_MODULES } from '../../data/cinematicContent';

const NODE_POSITIONS: Record<string, { x: number; y: number }> = {
  students: { x: 18, y: 18 },
  attendance: { x: 50, y: 11 },
  fees: { x: 82, y: 18 },
  payments: { x: 86, y: 55 },
  staff: { x: 74, y: 86 },
  reports: { x: 26, y: 86 },
  communication: { x: 14, y: 55 }
};

export const EcosystemSection: React.FC = () => {
  const reducedMotion = Boolean(useReducedMotion());
  const [selectedId, setSelectedId] = useState<string>(ECOSYSTEM_MODULES[0].id);

  const activeModule =
    ECOSYSTEM_MODULES.find((m) => m.id === selectedId) || ECOSYSTEM_MODULES[0];

  return (
    <section
      id="ecosystem"
      aria-label="Interactive VIDYUT product ecosystem"
      className="bg-[#09090B] text-[#F5F3EF] py-24 lg:py-32 border-t border-[#1E1E22]"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-[#1E1E22]">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D7BD83]">
              02 / Connected Architecture
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.3rem,4.4vw,3.75rem)] font-bold tracking-[-0.035em] leading-[1.02] text-[#F5F3EF]">
              <span className="block">One school.</span>
              <span className="block text-[#FFB547]">One connected system.</span>
            </h2>
          </div>

          <p className="max-w-md text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
            Select or hover any module around VIDYUT to see how admissions, roll call, fees,
            receipts, staff permissions, and SMS work from one shared record.
          </p>
        </div>

        {/* Interactive Split: Radial Ecosystem Hub Left + Live Inspector Right */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Radial Hub */}
          <div className="lg:col-span-6">
            {/* Desktop Radial SVG + Interactive Nodes */}
            <div className="hidden sm:block relative h-[460px] w-full border border-[#27272A] bg-[#111113] overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-40"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(255, 181, 71, 0.14) 1px, transparent 1px)',
                  backgroundSize: '28px 28px'
                }}
              />

              {/* Connection Lines */}
              <svg
                aria-hidden="true"
                viewBox="0 0 600 460"
                className="absolute inset-0 h-full w-full pointer-events-none"
                preserveAspectRatio="none"
              >
                {ECOSYSTEM_MODULES.map((mod) => {
                  const pos = NODE_POSITIONS[mod.id];
                  const px = (pos.x / 100) * 600;
                  const py = (pos.y / 100) * 460;
                  const isActive = mod.id === activeModule.id;
                  return (
                    <g key={mod.id}>
                      <line
                        x1={300}
                        y1={230}
                        x2={px}
                        y2={py}
                        stroke={isActive ? '#FFB547' : '#27272A'}
                        strokeWidth={isActive ? 2 : 1.25}
                        strokeDasharray={isActive ? 'none' : '4 4'}
                      />
                      {isActive && (
                        <circle cx={px} cy={py} r={4} fill="#FFB547" />
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Center Hub */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center justify-center rounded-[4px] border border-[#FFB547]/70 bg-[#09090B] px-6 py-4 shadow-[0_0_48px_-12px_rgba(255,181,71,0.35)]">
                <img
                  src="/vidyut-wordmark-white.png"
                  alt="VIDYUT Hub"
                  className="h-4.5 w-auto object-contain"
                />
                <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[#D7BD83]">
                  CORE RECORD
                </span>
              </div>

              {/* Interactive Module Nodes */}
              {ECOSYSTEM_MODULES.map((mod) => {
                const pos = NODE_POSITIONS[mod.id];
                const isActive = mod.id === activeModule.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onMouseEnter={() => setSelectedId(mod.id)}
                    onFocus={() => setSelectedId(mod.id)}
                    onClick={() => setSelectedId(mod.id)}
                    aria-pressed={isActive}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 rounded-[4px] border px-3.5 py-2 text-left transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB547] ${
                      isActive
                        ? 'border-[#FFB547] bg-[#FFB547] text-[#09090B] shadow-[0_8px_24px_-8px_rgba(255,181,71,0.5)]'
                        : 'border-[#27272A] bg-[#18181B] text-[#F5F3EF] hover:border-[#D7BD83]'
                    }`}
                  >
                    <span
                      className={`block font-mono text-[9px] uppercase tracking-[0.12em] ${
                        isActive ? 'text-[#09090B]/75' : 'text-[#D7BD83]'
                      }`}
                    >
                      {mod.code}
                    </span>
                    <span className="block font-display text-xs font-semibold whitespace-nowrap">
                      {mod.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Mobile Module Selector Tabs */}
            <div className="sm:hidden flex gap-2 overflow-x-auto pb-2">
              {ECOSYSTEM_MODULES.map((mod) => {
                const isActive = mod.id === activeModule.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setSelectedId(mod.id)}
                    aria-pressed={isActive}
                    className={`shrink-0 rounded-[4px] border px-3.5 py-2 text-xs font-semibold ${
                      isActive
                        ? 'border-[#FFB547] bg-[#FFB547] text-[#09090B]'
                        : 'border-[#27272A] bg-[#18181B] text-[#F5F3EF]'
                    }`}
                  >
                    {mod.code} · {mod.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Live Inspector Panel */}
          <div className="lg:col-span-6 flex flex-col justify-between border border-[#27272A] bg-[#111113] p-6 sm:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeModule.id}
                initial={reducedMotion ? false : { opacity: 0.35, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0.35 }}
                transition={{ duration: reducedMotion ? 0 : 0.2 }}
                className="flex flex-col justify-between h-full space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 border-b border-[#27272A] pb-4">
                    <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#FFB547]">
                      Module {activeModule.code} · {activeModule.roleOwner}
                    </span>
                    <span className="font-mono text-[11px] text-[#A1A1AA]">
                      {activeModule.previewRoute}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F3EF]">
                    {activeModule.name}
                  </h3>

                  <div className="space-y-3 text-sm leading-relaxed">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#D7BD83]">
                        What it does
                      </p>
                      <p className="mt-1 text-[#E4E4E7]">{activeModule.whatItDoes}</p>
                    </div>

                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#D7BD83]">
                        How it simplifies operations
                      </p>
                      <p className="mt-1 text-[#A1A1AA]">{activeModule.howItSimplifies}</p>
                    </div>

                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#D7BD83]">
                        Administrator benefit
                      </p>
                      <p className="mt-1 text-[#A1A1AA]">{activeModule.benefit}</p>
                    </div>
                  </div>
                </div>

                {/* Fictional Interface Fragment Preview */}
                <div className="border border-[#27272A] bg-[#09090B] p-4 space-y-2.5">
                  <div className="flex items-center justify-between border-b border-[#1E1E22] pb-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#FFB547]">
                      {activeModule.previewTitle}
                    </span>
                  </div>
                  <div className="divide-y divide-[#1A1A1E]">
                    {activeModule.previewItems.map((item) => (
                      <div
                        key={item.label}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-2 text-xs"
                      >
                        <span className="font-mono text-[11px] text-[#A1A1AA]">
                          {item.label}
                        </span>
                        <span
                          className={
                            item.highlight
                              ? 'font-semibold text-[#FFB547]'
                              : 'font-medium text-[#F5F3EF]'
                          }
                        >
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
