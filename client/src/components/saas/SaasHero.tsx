import React, { useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  IndianRupee,
  Layers,
  ShieldCheck,
  Users
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

interface SaasHeroProps {
  onBookDemo: () => void;
  onExploreFeatures: () => void;
}

const HERO_VIEWS = [
  {
    id: 'dashboard',
    label: 'Dashboard Overview',
    route: 'app.vidyut.school/admin/dashboard',
    heading: 'Principal & Office Command View',
    summary: 'Student enrolment, attendance completion, and daily collections linked in one view.',
    highlights: [
      { title: 'Student Records', detail: 'Auto IDs & parent links', icon: Users },
      { title: 'Daily Attendance', detail: 'Class & section roll call', icon: CalendarCheck },
      { title: 'Fee Ledger', detail: 'Cash, UPI & A4 receipts', icon: IndianRupee }
    ],
    flow: [
      { step: 'Admission Saved', note: 'Creates profile, guardian record & class fee summary' },
      { step: 'Roll Call Marked', note: 'Tracks Present, Absent & Late with absentee SMS' },
      { step: 'Payment Logged', note: 'Updates student balance & issues REC-series receipt' }
    ]
  },
  {
    id: 'fees',
    label: 'Fee Collection',
    route: 'app.vidyut.school/admin/fee-dashboard',
    heading: 'Class Fee Structures & Payment Ledger',
    summary: '7 configurable fee heads, approved concessions, and duplicate-safe counter receipts.',
    highlights: [
      { title: '7 Fee Heads', detail: 'Tuition, exam, books & transport', icon: IndianRupee },
      { title: 'Concessions', detail: 'Reason-logged balance updates', icon: CheckCircle2 },
      { title: 'Dual-Copy A4', detail: 'School & Parent receipt print', icon: CreditCard }
    ],
    flow: [
      { step: 'Class Structure Sync', note: 'Applies updated package fees to enrolled students' },
      { step: 'Idempotency Check', note: 'Prevents duplicate entries on retried submissions' },
      { step: 'SMS Confirmation', note: 'Dispatches receipt notice to parent mobile number' }
    ]
  },
  {
    id: 'attendance',
    label: 'Class Attendance',
    route: 'app.vidyut.school/admin/attendance',
    heading: 'Daily Roll Call & Absentee SMS',
    summary: 'Teachers mark an entire class in bulk and notify parents of absences from one screen.',
    highlights: [
      { title: 'Scope Filter', detail: 'Class, section & attendance date', icon: Layers },
      { title: 'Bulk Roll Call', detail: 'Present, Absent & Late toggles', icon: CalendarCheck },
      { title: 'Absentee SMS', detail: 'One-click parent notifications', icon: Users }
    ],
    flow: [
      { step: 'Select Class & Section', note: 'Loads active student roster for the chosen date' },
      { step: 'Save Attendance', note: 'Stores one clean daily record per student' },
      { step: 'Notify Parents', note: 'Optional one-click SMS sent for absent students' }
    ]
  }
] as const;

const EASE = [0.16, 1, 0.3, 1] as const;

export const SaasHero: React.FC<SaasHeroProps> = ({ onBookDemo, onExploreFeatures }) => {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeViewId, setActiveViewId] = useState<(typeof HERO_VIEWS)[number]['id']>('dashboard');
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const currentView = HERO_VIEWS.find((v) => v.id === activeViewId) || HERO_VIEWS[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 4, y: ny * -3 });
  };

  return (
    <section
      id="home"
      aria-label="VIDYUT School Management Platform Introduction"
      className="relative overflow-hidden bg-[#0E1114] text-[#F4F0E7] pt-[108px] pb-20 sm:pt-[124px] sm:pb-24 lg:pt-[136px] lg:pb-28"
    >
      {/* Subtle Ambient Top Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-gradient-to-b from-[#14243A]/65 via-[#14243A]/20 to-transparent"
      />

      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.25, ease: EASE }}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#2A3544] bg-[#14243A]/85 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#D7BD83]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#F0A928]" aria-hidden="true" />
              <span>VIDYUT · Schools, Made Simpler</span>
            </motion.div>

            <motion.h1
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.3, delay: 0.04, ease: EASE }}
              className="mt-6 font-sora text-[clamp(2.5rem,5vw,4.35rem)] font-bold tracking-[-0.035em] leading-[1.03] text-[#F4F0E7]"
            >
              <span className="block">Run Your School.</span>
              <span className="block text-[#F0A928] mt-1">Not the Paperwork.</span>
            </motion.h1>

            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.3, delay: 0.08, ease: EASE }}
              className="mt-6 max-w-[46ch] text-base sm:text-[17.5px] leading-[1.68] text-[#B7BCC2]"
            >
              From student records and attendance to fee management and everyday administration,
              VIDYUT brings your school&apos;s operations together in one simple platform.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.3, delay: 0.12, ease: EASE }}
              className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5"
            >
              <button
                type="button"
                onClick={onBookDemo}
                className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl bg-[#F0A928] px-6 text-[14px] font-semibold text-[#111315] transition-colors hover:bg-[#FFBA3D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928]"
              >
                <span>Book a Free Demo</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onExploreFeatures}
                className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl border border-[#34383A] bg-[#161A1E] px-6 text-[14px] font-medium text-[#F4F0E7] transition-colors hover:border-[#D7BD83] hover:bg-[#1C2127] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928]"
              >
                <span>Explore Features</span>
              </button>
            </motion.div>

            <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#D7BD83]">
              One connected platform. Simpler school management.
            </p>

            {/* Clean Inline Operational Summary */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#222830] pt-6">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E959E]">
                  Operations
                </p>
                <p className="mt-1 text-xs font-medium text-[#E8E5DC]">
                  Students, Attendance &amp; Staff
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E959E]">
                  Finance
                </p>
                <p className="mt-1 text-xs font-medium text-[#E8E5DC]">
                  Fees, Concessions &amp; A4 Receipts
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E959E]">
                  Isolation
                </p>
                <p className="mt-1 text-xs font-medium text-[#E8E5DC]">
                  Dedicated School Portal Code
                </p>
              </div>
            </div>
          </div>

          {/* Right: Fluid, Rounded SaaS Workspace Preview (No Boxy Squares) */}
          <div
            className="lg:col-span-7 relative"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setTilt({ x: 0, y: 0 })}
          >
            <div
              aria-hidden="true"
              style={
                !reducedMotion
                  ? {
                      transform: `translate3d(${-tilt.x * 0.6}px, ${-tilt.y * 0.6}px, 0)`,
                      transition: 'transform 250ms ease-out'
                    }
                  : undefined
              }
              className="hidden sm:block absolute -inset-3 rounded-3xl border border-[#243245] bg-[#14243A]/35 -z-10"
            />

            <div
              style={
                !reducedMotion
                  ? {
                      transform: `translate3d(${tilt.x}px, ${tilt.y}px, 0)`,
                      transition: 'transform 250ms ease-out'
                    }
                  : undefined
              }
              className="overflow-hidden rounded-2xl border border-[#2B3646] bg-[#0B1528] shadow-[0_28px_70px_-20px_rgba(0,0,0,0.85)]"
            >
              {/* Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2A3C] bg-[#0F1724] px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#343E4D]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#343E4D]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F0A928]" />
                  <span className="ml-2 font-mono text-[11px] text-[#94A3B8] truncate max-w-[200px] sm:max-w-none">
                    {currentView.route}
                  </span>
                </div>

                {/* Pill Tab Switcher */}
                <div
                  className="flex items-center gap-1 rounded-full border border-[#1E2B3E] bg-[#0B1220] p-1"
                  role="tablist"
                  aria-label="Hero workspace views"
                >
                  {HERO_VIEWS.map((view) => {
                    const selected = activeViewId === view.id;
                    return (
                      <button
                        key={view.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveViewId(view.id)}
                        className={`px-3 py-1 rounded-full font-mono text-[10px] uppercase tracking-[0.06em] transition-colors ${
                          selected
                            ? 'bg-[#F0A928] text-[#111315] font-semibold'
                            : 'text-[#94A3B8] hover:text-[#F4F0E7]'
                        }`}
                      >
                        {view.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fluid Workspace Interior */}
              <div className="p-6 sm:p-7 space-y-6 bg-[#0B1528]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D7BD83]">
                      VIDYUT System Workspace
                    </p>
                    <h2 className="mt-1 font-sora text-lg sm:text-xl font-bold text-[#F4F0E7]">
                      {currentView.heading}
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#A9B5C7]">
                      {currentView.summary}
                    </p>
                  </div>
                  <span className="self-start rounded-full border border-[#2A3D58] bg-[#14243A] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#F0A928] shrink-0">
                    School Isolated
                  </span>
                </div>

                {/* Horizontal 3-Column Strip Inside Single Unified Bar (Zero Square Tiles) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#1E2E44] rounded-xl border border-[#1E2E44] bg-[#0F1B2E]">
                  {currentView.highlights.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.title} className="p-4 flex items-center gap-3">
                        <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#2A3C56] bg-[#14243A] text-[#F0A928]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-sora text-xs sm:text-[13px] font-semibold text-[#F4F0E7]">
                            {item.title}
                          </h3>
                          <p className="text-[11.5px] text-[#9AA8BC] leading-snug">{item.detail}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Wide Flowing Operational Sequence */}
                <div className="rounded-xl border border-[#1E2E44] bg-[#0E1726] px-5 py-4 space-y-3">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#D7BD83]">
                    Connected Workflow
                  </p>
                  <div className="divide-y divide-[#1A2638]">
                    {currentView.flow.map((item, idx) => (
                      <div
                        key={item.step}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 py-2.5 first:pt-0 last:pb-0 text-xs"
                      >
                        <span className="font-medium text-[#F4F0E7] shrink-0">
                          <span className="font-mono text-[#F0A928] mr-2">0{idx + 1}</span>
                          {item.step}
                        </span>
                        <span className="text-[#94A3B8] sm:text-right">{item.note}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E2A3C] bg-[#0F1724] px-5 py-3 text-xs text-[#A6B2C3]">
                <div className="flex items-center gap-2">
                  <Layers className="h-3.5 w-3.5 text-[#D7BD83]" aria-hidden="true" />
                  <span>Admin, Staff &amp; Teacher workspaces on one record</span>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#D7BD83]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#F0A928]" aria-hidden="true" />
                  Role-Scoped Access
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
