import React from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

interface CinematicHeroProps {
  onBookDemo: () => void;
  onExplore: () => void;
}

const EASE = [0.16, 1, 0.3, 1] as const;

const SYSTEM_NODES = [
  { id: 'admissions', label: 'Admissions', sub: 'Student Records', x: 14, y: 22 },
  { id: 'attendance', label: 'Attendance', sub: 'Daily Roll Call', x: 50, y: 12 },
  { id: 'fees', label: 'Fee Ledger', sub: '7 Fee Heads', x: 86, y: 22 },
  { id: 'payments', label: 'Receipts', sub: 'Cash · UPI · A4 PDF', x: 14, y: 78 },
  { id: 'staff', label: 'Staff Access', sub: '15 Permissions', x: 50, y: 88 },
  { id: 'sms', label: 'Parent SMS', sub: 'Alerts & Notices', x: 86, y: 78 }
] as const;

export const CinematicHero: React.FC<CinematicHeroProps> = ({ onBookDemo, onExplore }) => {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <section
      id="hero"
      aria-label="VIDYUT — Schools, Made Simpler"
      className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#09090B] text-[#F5F3EF] pt-28 pb-12 sm:pt-32 sm:pb-16"
    >
      {/* Architectural Grid + Controlled Warm Amber Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
          backgroundSize: '72px 72px'
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[28%] h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFB547]/[0.07] blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#09090B] to-transparent"
      />

      {/* Full-Screen Centered Editorial Composition */}
      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12 flex-1 flex flex-col items-center justify-center text-center">
        {/* Eyebrow */}
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.35, ease: EASE }}
          className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[#D7BD83]"
        >
          THE MODERN SCHOOL MANAGEMENT PLATFORM
        </motion.p>

        {/* Line-by-Line Oversized Editorial Headline */}
        <h1 className="mt-6 font-display text-[clamp(2.75rem,7vw,6.25rem)] font-bold tracking-[-0.04em] leading-[0.94] text-[#F5F3EF]">
          <span className="block overflow-hidden pb-1">
            <motion.span
              className="block"
              initial={reducedMotion ? false : { y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.45, delay: 0.08, ease: EASE }}
            >
              Great schools deserve.
            </motion.span>
          </span>
          <span className="block overflow-hidden pb-2">
            <motion.span
              className="block text-[#FFB547]"
              initial={reducedMotion ? false : { y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.45, delay: 0.18, ease: EASE }}
            >
              Simpler systems.
            </motion.span>
          </span>
        </h1>

        {/* Supporting Copy */}
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.45, delay: 0.28, ease: EASE }}
          className="mt-6 max-w-[58ch] text-base sm:text-lg leading-[1.68] text-[#A1A1AA]"
        >
          From student records and attendance to fee collection and everyday administration, VIDYUT
          brings your school&apos;s essential operations together in one connected platform.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.4, delay: 0.36, ease: EASE }}
          className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 w-full sm:w-auto"
        >
          <button
            type="button"
            onClick={onBookDemo}
            className="inline-flex h-12 items-center justify-center gap-2.5 rounded-[4px] bg-[#FFB547] px-7 text-sm font-semibold text-[#09090B] transition-colors hover:bg-[#FFC46B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB547]"
          >
            <span>Book a Personal Demo</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onExplore}
            className="inline-flex h-12 items-center justify-center gap-2.5 rounded-[4px] border border-[#27272A] bg-[#111113] px-7 text-sm font-medium text-[#F5F3EF] transition-colors hover:border-[#D7BD83] hover:bg-[#18181B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB547]"
          >
            <span>Explore VIDYUT</span>
          </button>
        </motion.div>

        {/* Custom Architectural Signal Centerpiece: Fragmented Operations -> One VIDYUT Core */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.55, delay: 0.44, ease: EASE }}
          className="mt-14 w-full max-w-[960px]"
          aria-label="VIDYUT connected school operations diagram"
        >
          {/* Desktop / Tablet Connected Circuit Architecture */}
          <div className="hidden md:block relative h-[280px] w-full rounded-[6px] border border-[#27272A] bg-[#111113]/85 overflow-hidden">
            {/* Subtle Inner Grid */}
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-50"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(215, 189, 131, 0.14) 1px, transparent 1px)',
                backgroundSize: '24px 24px'
              }}
            />

            {/* Animated SVG Signal Paths */}
            <svg
              aria-hidden="true"
              viewBox="0 0 960 280"
              className="absolute inset-0 h-full w-full pointer-events-none"
              preserveAspectRatio="none"
            >
              {SYSTEM_NODES.map((node, idx) => {
                const startX = (node.x / 100) * 960;
                const startY = (node.y / 100) * 280;
                const cx = 480;
                const cy = 140;
                return (
                  <g key={node.id}>
                    <line
                      x1={startX}
                      y1={startY}
                      x2={cx}
                      y2={cy}
                      stroke="#27272A"
                      strokeWidth="1.25"
                    />
                    <motion.line
                      x1={startX}
                      y1={startY}
                      x2={cx}
                      y2={cy}
                      stroke="#FFB547"
                      strokeOpacity="0.65"
                      strokeWidth="1.5"
                      strokeDasharray="6 6"
                      initial={reducedMotion ? false : { pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 0.7 }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.9,
                        delay: reducedMotion ? 0 : 0.5 + idx * 0.08,
                        ease: EASE
                      }}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Central VIDYUT Core */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center justify-center rounded-[4px] border border-[#FFB547]/70 bg-[#09090B] px-7 py-4 shadow-[0_0_40px_-10px_rgba(255,181,71,0.35)]">
              <img
                src="/vidyut-wordmark-white.png"
                alt="VIDYUT Core"
                className="h-5 w-auto object-contain"
              />
              <span className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#D7BD83]">
                ONE CONNECTED RECORD
              </span>
            </div>

            {/* Perimeter Operation Nodes */}
            {SYSTEM_NODES.map((node) => (
              <div
                key={node.id}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10 min-w-[148px] rounded-[4px] border border-[#27272A] bg-[#18181B] px-3.5 py-2 text-left"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-semibold text-[#F5F3EF]">
                    {node.label}
                  </span>
                  <span className="h-1.5 w-1.5 bg-[#FFB547]" aria-hidden="true" />
                </div>
                <span className="block font-mono text-[10px] text-[#A1A1AA] mt-0.5">
                  {node.sub}
                </span>
              </div>
            ))}
          </div>

          {/* Mobile Compact Signal Strip */}
          <div className="md:hidden rounded-[4px] border border-[#27272A] bg-[#111113] p-4 text-left space-y-3">
            <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
              <img
                src="/vidyut-wordmark-white.png"
                alt="VIDYUT"
                className="h-4 w-auto object-contain"
              />
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#FFB547]">
                Connected Core
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {SYSTEM_NODES.map((node) => (
                <div
                  key={node.id}
                  className="border-l-2 border-[#FFB547]/70 bg-[#18181B] px-3 py-2"
                >
                  <p className="text-xs font-semibold text-[#F5F3EF]">{node.label}</p>
                  <p className="font-mono text-[10px] text-[#A1A1AA]">{node.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Scroll Cue */}
      <div className="relative z-10 mx-auto mt-10 flex items-center justify-center">
        <button
          type="button"
          onClick={onExplore}
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#A1A1AA] hover:text-[#FFB547] transition-colors"
        >
          <span>Scroll to explore</span>
          <ArrowDown className="h-3.5 w-3.5 text-[#FFB547]" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};
