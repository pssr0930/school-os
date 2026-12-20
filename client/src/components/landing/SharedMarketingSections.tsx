import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  Database,
  Globe,
  Layers,
  Mail,
  MessageSquare,
  Phone,
  ShieldCheck,
  Sparkles,
  Wrench
} from 'lucide-react';
import {
  CUSTOM_REQUEST_CHIPS,
  FAQ_ITEMS,
  ONBOARDING_STEPS,
  PLATFORM_MODULES,
  PROBLEM_ROWS,
  SURFACE_MODULES,
  TRUST_STRIP_ITEMS,
  VIDYUT_COPY,
  WIDE_SMS_AI_TILE
} from '../../data/marketingContent';
import { useTheme } from '../../context/ThemeContext';
import { RequestPricingForm } from './RequestPricingForm';
import { DemoMultiStepForm } from './DemoMultiStepForm';

interface SharedMarketingSectionsProps {
  onScrollTo: (id: string) => void;
  afterFeaturesSlot?: React.ReactNode;
  enableMotionReveal?: boolean;
  viewMode?: 'clean' | 'cinematic';
}

const EASE = [0.16, 1, 0.3, 1] as const;

export const SharedMarketingSections: React.FC<SharedMarketingSectionsProps> = ({
  onScrollTo,
  afterFeaturesSlot,
  viewMode = 'cinematic'
}) => {
  const { isLight } = useTheme();
  const reducedMotion = Boolean(useReducedMotion());

  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);
  const [selectedChip, setSelectedChip] = useState<string | undefined>(undefined);

  const wordmarkSrc = isLight ? '/vidyut-wordmark.png' : '/vidyut-wordmark-white.png';

  const handleChipClick = (chip: string) => {
    setSelectedChip(chip);
    onScrollTo('pricing');
  };

  return (
    <>
      {/* 2. TRUST STRIP */}
      <section
        aria-label="Verified platform capabilities"
        className="border-y border-[var(--mkt-border)] bg-[var(--mkt-surface)]"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10 py-4">
          <ul className="flex flex-wrap items-center justify-center lg:justify-between gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--mkt-muted)]">
            {TRUST_STRIP_ITEMS.map((item) => (
              <li key={item} className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F0A928]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. PROBLEM -> SOLUTION (Unified 4-column hairline ledger) */}
      <section
        id="problem"
        aria-label="Problems Vidyut solves by role"
        className="scroll-mt-[72px] py-16 lg:py-20 bg-[var(--mkt-bg)]"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
                01 / Problem → Solution
              </p>
              <h2 className="mt-3 font-sora text-[clamp(1.85rem,3.4vw,2.75rem)] font-semibold tracking-[-0.03em] leading-[1.08] text-[var(--mkt-text)]">
                Every team stops chasing paper and group chats.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--mkt-muted)]">
              One operational record replaces separate registers across the principal’s desk, classrooms, office counter, and accounts.
            </p>
          </div>

          <div className="mt-10 rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-border)] grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-px overflow-hidden">
            {PROBLEM_ROWS.map((row) => (
              <article key={row.role} className="bg-[var(--mkt-surface)] p-6 flex flex-col justify-between gap-5">
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--mkt-amber-text)]">
                    {row.role}
                  </span>

                  <div className="mt-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--mkt-muted)]">
                      Pain today
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--mkt-muted)] line-through decoration-[var(--mkt-muted)]/60">
                      {row.before}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[var(--mkt-border)] pt-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--mkt-amber-text)]">
                    With Vidyut
                  </p>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-[var(--mkt-text)]">
                    {row.after}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CORE CAPABILITIES (Structured 3x2 Matrix + Integrated SMS & AI Strip) */}
      <section
        id="features"
        aria-label="Platform Features"
        className="scroll-mt-[72px] border-t border-[var(--mkt-border)] bg-[var(--mkt-surface-2)] py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
                02 / Core Capabilities
              </p>
              <h2 className="mt-3 font-sora text-[clamp(1.85rem,3.4vw,2.75rem)] font-semibold tracking-[-0.03em] leading-[1.08] text-[var(--mkt-text)]">
                Built around six operational records.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--mkt-muted)]">
              {VIDYUT_COPY.capabilitiesSummary}
            </p>
          </div>

          <div className="mt-10 rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-surface)] overflow-hidden">
            {/* Uniform 3x2 Module Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--mkt-border)]">
              {PLATFORM_MODULES.map((mod) => (
                <article
                  key={mod.id}
                  className="bg-[var(--mkt-surface)] flex flex-col justify-between p-6 sm:p-7 transition-colors hover:bg-[var(--mkt-surface-2)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[var(--mkt-amber-text)]">
                        {mod.index} · {mod.usedBy}
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#F0A928]" aria-hidden="true" />
                    </div>

                    <h3 className="mt-3 font-sora text-xl font-semibold tracking-[-0.02em] text-[var(--mkt-text)]">
                      {mod.name}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-[var(--mkt-muted)]">
                      {mod.bentoDetails}
                    </p>
                  </div>

                  <ul className="mt-5 border-t border-[var(--mkt-border)] pt-4 space-y-2">
                    {mod.capabilities.map((cap) => (
                      <li
                        key={cap}
                        className="flex items-center gap-2 text-xs font-medium text-[var(--mkt-text)]"
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-[#F0A928] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            {/* Integrated 7th Row: SMS & AI Assistance */}
            <div className="border-t border-[var(--mkt-border)] bg-[var(--mkt-bg)] p-6 sm:p-7">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6">
                <div className="lg:col-span-5">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-amber-text)]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {WIDE_SMS_AI_TILE.index} · {WIDE_SMS_AI_TILE.badge}
                    </span>
                  </div>
                  <h3 className="mt-2 font-sora text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--mkt-text)]">
                    {WIDE_SMS_AI_TILE.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--mkt-muted)]">
                    {WIDE_SMS_AI_TILE.sentence}
                  </p>
                </div>

                <ul className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t lg:border-t-0 lg:border-l border-[var(--mkt-border)] pt-4 lg:pt-0 lg:pl-6">
                  {WIDE_SMS_AI_TILE.capabilities.map((cap) => (
                    <li
                      key={cap}
                      className="text-xs leading-relaxed text-[var(--mkt-text)] flex items-start gap-2.5"
                    >
                      <MessageSquare
                        className="h-4 w-4 text-[#F0A928] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* View-Specific Interactive Visual (3D Campus Role Showcase on / or Isometric Hub on /overview) */}
      {afterFeaturesSlot}

      {/* 5. PORTALS & ARCHITECTURE (Unified container, 3 top + 2 bottom + data core footer bar) */}
      <section
        id="modules"
        aria-label="Portals and Architecture"
        className="mkt-section-defer scroll-mt-[72px] border-t border-[var(--mkt-border)] bg-[var(--mkt-bg)] py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
                04 / Portals &amp; Architecture
              </p>
              <h2 className="mt-3 font-sora text-[clamp(1.85rem,3.4vw,2.75rem)] font-semibold tracking-[-0.03em] leading-[1.08] text-[var(--mkt-text)]">
                Five web &amp; API surfaces. One school database.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--mkt-muted)]">
              Role-isolated web portals reading and writing through one tenant-scoped REST API.
            </p>
          </div>

          <div className="mt-10 rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-surface)] overflow-hidden">
            {/* Top 3 Portals */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-px bg-[var(--mkt-border)]">
              {SURFACE_MODULES.slice(0, 3).map((surface) => (
                <article key={surface.id} className="bg-[var(--mkt-surface)] flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--mkt-muted)]">
                        {surface.audience}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded border border-[var(--mkt-border)] bg-[var(--mkt-surface-2)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--mkt-amber-text)]">
                        <Globe className="h-3 w-3" aria-hidden="true" />
                        {surface.badge}
                      </span>
                    </div>

                    <h3 className="mt-3 font-sora text-xl font-semibold text-[var(--mkt-text)]">
                      {surface.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--mkt-muted)]">
                      {surface.summary}
                    </p>
                  </div>

                  <ul className="mt-5 border-t border-[var(--mkt-border)] pt-3.5 space-y-1.5">
                    {surface.actions.map((act) => (
                      <li key={act} className="flex items-center gap-2 text-xs text-[var(--mkt-text)]">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#F0A928] shrink-0" aria-hidden="true" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            {/* Bottom 2 Surfaces (50 / 50 split) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 border-t border-[var(--mkt-border)] gap-px bg-[var(--mkt-border)]">
              {SURFACE_MODULES.slice(3, 5).map((surface) => (
                <article key={surface.id} className="bg-[var(--mkt-surface)] flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--mkt-muted)]">
                        {surface.audience}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded border border-[var(--mkt-border)] bg-[var(--mkt-surface-2)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--mkt-amber-text)]">
                        {surface.badge === 'API' ? (
                          <Layers className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Globe className="h-3 w-3" aria-hidden="true" />
                        )}
                        {surface.badge}
                      </span>
                    </div>

                    <h3 className="mt-3 font-sora text-xl font-semibold text-[var(--mkt-text)]">
                      {surface.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--mkt-muted)]">
                      {surface.summary}
                    </p>
                  </div>

                  <ul className="mt-5 border-t border-[var(--mkt-border)] pt-3.5 space-y-1.5">
                    {surface.actions.map((act) => (
                      <li key={act} className="flex items-center gap-2 text-xs text-[var(--mkt-text)]">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#F0A928] shrink-0" aria-hidden="true" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            {/* Attached Data Core Connection Strip */}
            <div className="border-t border-[var(--mkt-border)] bg-[var(--mkt-surface-2)] px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Database className="h-4 w-4 text-[#F0A928] shrink-0" aria-hidden="true" />
                <p className="text-xs sm:text-sm font-medium text-[var(--mkt-text)]">
                  All web portals read and write to one tenant-isolated PostgreSQL core via REST API.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 shrink-0 font-mono text-[10px] uppercase tracking-[0.08em]">
                {['Admin', 'Staff', 'Gateway', 'Agent'].map((node) => (
                  <span
                    key={node}
                    className="rounded border border-[var(--mkt-border)] bg-[var(--mkt-bg)] px-2.5 py-1 text-[var(--mkt-text)]"
                  >
                    {node} ⇄ Core
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CUSTOM FIT + GUIDED ONBOARDING (Unified clean 2-column band) */}
      <section
        id="onboarding"
        aria-label="Custom fit and guided onboarding"
        className="mkt-section-defer scroll-mt-[72px] border-t border-[var(--mkt-border)] bg-[var(--mkt-surface-2)] py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left: Custom Requests */}
            <div id="custom-fit" className="lg:col-span-5 scroll-mt-[72px]">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
                05 / Built Around Your School
              </p>
              <h2 className="mt-3 font-sora text-[clamp(1.85rem,3.4vw,2.75rem)] font-semibold tracking-[-0.03em] leading-[1.08] text-[var(--mkt-text)]">
                Your school is not a template.
              </h2>
              <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[var(--mkt-muted)]">
                Tell us how your school operates. Alongside our core modules, we scope and build the workflows your campus needs.
              </p>

              <div className="mt-7">
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-muted)]">
                  Tell us what your school needs
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {CUSTOM_REQUEST_CHIPS.map((chip) => {
                    const active = selectedChip === chip;
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => handleChipClick(chip)}
                        className={`inline-flex items-center gap-1.5 rounded-[2px] border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928] ${
                          active
                            ? 'border-[#F0A928] bg-[#F0A928] text-[#111315] font-semibold'
                            : 'border-[var(--mkt-border)] bg-[var(--mkt-surface)] text-[var(--mkt-text)] hover:border-[#F0A928]'
                        }`}
                      >
                        <Wrench className="h-3 w-3" aria-hidden="true" />
                        <span>{chip}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: 4-Step Guided Onboarding List */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
                  How Onboarding Works
                </p>
                <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--mkt-muted)]">
                  Provisioned by our team · Not self-serve signup
                </p>
              </div>

              <ol className="rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-surface)] divide-y divide-[var(--mkt-border)]">
                {ONBOARDING_STEPS.map((item) => (
                  <li key={item.step} className="p-5 flex items-start gap-4">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] bg-[#F0A928] font-mono text-xs font-semibold text-[#111315] shrink-0 mt-0.5">
                      {item.step}
                    </span>
                    <div>
                      <h3 className="font-sora text-base font-semibold text-[var(--mkt-text)]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--mkt-muted)]">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PRICING */}
      <section
        id="pricing"
        aria-label="Request school pricing"
        className="mkt-section-defer scroll-mt-[72px] border-t border-[var(--mkt-border)] bg-[var(--mkt-bg)] py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
                  06 / Pricing
                </p>
                <h2 className="mt-3 font-sora text-[clamp(1.85rem,3.4vw,2.75rem)] font-semibold tracking-[-0.03em] leading-[1.08] text-[var(--mkt-text)]">
                  Pricing that fits your school.
                </h2>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[var(--mkt-muted)]">
                  Every school is different. Share a few details and we&apos;ll send a detailed, transparent quote.
                </p>
              </div>

              <ol className="rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-surface)] divide-y divide-[var(--mkt-border)]">
                {[
                  {
                    step: '01',
                    title: 'Tell us about your school',
                    body: 'Student count, branches, and workflows.'
                  },
                  {
                    step: '02',
                    title: 'Get a detailed quote',
                    body: 'Clear pricing matched to your campus setup.'
                  },
                  {
                    step: '03',
                    title: 'Start with a guided setup',
                    body: 'Our team provisions your portal with you.'
                  }
                ].map((item) => (
                  <li key={item.step} className="p-4 flex items-baseline gap-4">
                    <span className="font-mono text-xs font-semibold text-[var(--mkt-amber-text)] shrink-0">
                      {item.step}
                    </span>
                    <div>
                      <p className="font-sora text-sm font-semibold text-[var(--mkt-text)]">
                        {item.title}
                      </p>
                      <p className="text-xs text-[var(--mkt-muted)] mt-0.5">{item.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="lg:col-span-7">
              <RequestPricingForm selectedFeatureTag={selectedChip} />
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ ACCORDION (Single unified hairline container) */}
      <section
        id="faq"
        aria-label="Frequently Asked Questions"
        className="mkt-section-defer scroll-mt-[72px] border-t border-[var(--mkt-border)] bg-[var(--mkt-surface-2)] py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
                07 / FAQ
              </p>
              <h2 className="mt-3 font-sora text-[clamp(1.85rem,3.2vw,2.5rem)] font-semibold tracking-[-0.03em] leading-[1.08] text-[var(--mkt-text)]">
                Plain answers.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--mkt-muted)]">
                What Vidyut handles today, how permissions work, and how schools get onboarded.
              </p>
            </div>

            <div className="lg:col-span-8 rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-surface)] divide-y divide-[var(--mkt-border)] overflow-hidden">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaqId === item.id;
                const panelId = `${item.id}-panel`;
                const btnId = `${item.id}-btn`;
                return (
                  <div key={item.id}>
                    <h3 className="m-0">
                      <button
                        id={btnId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                        className="flex w-full min-h-[56px] items-center justify-between gap-4 px-5 py-4 text-left font-sora text-[15px] sm:text-base font-semibold text-[var(--mkt-text)] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#F0A928]"
                      >
                        <span>{item.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[var(--mkt-muted)] transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#F0A928]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={btnId}
                          initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
                          transition={{ duration: reducedMotion ? 0 : 0.2, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 text-sm leading-relaxed text-[var(--mkt-muted)]">
                            {item.answer}
                          </div>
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

      {/* 9. CONTACT + 3-STEP DEMO FORM */}
      <section
        id="contact"
        aria-label="Contact and Book a Demo"
        className="mkt-section-defer scroll-mt-[72px] border-t border-[var(--mkt-border)] bg-[var(--mkt-bg)] py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
                  08 / Contact &amp; Demo
                </p>
                <h2 className="mt-3 font-sora text-[clamp(2rem,4vw,3.25rem)] font-semibold tracking-[-0.03em] leading-[1.04] text-[var(--mkt-text)]">
                  See your school on <span className="text-[var(--mkt-amber-text)]">VIDYUT.</span>
                </h2>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[var(--mkt-muted)]">
                  {VIDYUT_COPY.demoIntro}
                </p>
              </div>

              <dl className="rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-surface)] divide-y divide-[var(--mkt-border)] text-sm">
                <div className="flex items-center justify-between gap-4 p-4">
                  <dt className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--mkt-muted)]">
                    <Mail className="h-4 w-4 text-[#F0A928]" aria-hidden="true" />
                    <span>Email</span>
                  </dt>
                  <dd>
                    <a
                      href={`mailto:${VIDYUT_COPY.contactEmail}`}
                      className="font-medium text-[var(--mkt-text)] hover:text-[#F0A928] transition-colors"
                    >
                      {VIDYUT_COPY.contactEmail}
                    </a>
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 p-4">
                  <dt className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--mkt-muted)]">
                    <Globe className="h-4 w-4 text-[#F0A928]" aria-hidden="true" />
                    <span>School Access</span>
                  </dt>
                  <dd>
                    <Link
                      to="/login" target="_blank" rel="noopener noreferrer"
                      className="font-medium text-[var(--mkt-text)] hover:text-[#F0A928] transition-colors"
                    >
                      Login →
                    </Link>
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 p-4">
                  <dt className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--mkt-muted)]">
                    <ShieldCheck className="h-4 w-4 text-[#F0A928]" aria-hidden="true" />
                    <span>Setup</span>
                  </dt>
                  <dd className="text-right text-xs font-medium text-[var(--mkt-muted)]">
                    Guided school provisioning by our team
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 p-4">
                  <dt className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--mkt-muted)]">
                    <Phone className="h-4 w-4 text-[#F0A928]" aria-hidden="true" />
                    <span>Walkthroughs</span>
                  </dt>
                  <dd className="text-right text-xs font-medium text-[var(--mkt-muted)]">
                    Scheduled directly on request
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7">
              <DemoMultiStepForm />
            </div>
          </div>
        </div>
      </section>

      {/* 10. FOOTER */}
      <footer
        aria-label="Site footer"
        className="mkt-section-defer border-t border-[var(--mkt-border)] bg-[var(--mkt-surface)] text-[var(--mkt-text)]"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5">
              <img src={wordmarkSrc} alt="VIDYUT" width={556} height={132} className="h-6 w-auto object-contain select-none" />
              <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-[var(--mkt-muted)]">
                {VIDYUT_COPY.tagline} A multi-tenant school operating system uniting admissions,
                attendance, fees, payment receipts, staff permissions, and parent SMS alerts.
              </p>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-muted)]">
                {VIDYUT_COPY.attribution}
              </p>
            </div>

            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mkt-muted)]">
                  Product
                </h3>
                <ul className="mt-3.5 space-y-2.5 text-sm">
                  <li>
                    <button
                      type="button"
                      onClick={() => onScrollTo('features')}
                      className="text-[var(--mkt-text)] hover:text-[#F0A928] transition-colors"
                    >
                      Features
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onScrollTo('modules')}
                      className="text-[var(--mkt-text)] hover:text-[#F0A928] transition-colors"
                    >
                      Modules
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onScrollTo('onboarding')}
                      className="text-[var(--mkt-text)] hover:text-[#F0A928] transition-colors"
                    >
                      How it works
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onScrollTo('pricing')}
                      className="text-[var(--mkt-text)] hover:text-[#F0A928] transition-colors"
                    >
                      Pricing
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onScrollTo('faq')}
                      className="text-[var(--mkt-text)] hover:text-[#F0A928] transition-colors"
                    >
                      FAQ
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mkt-muted)]">
                  Explore
                </h3>
                <ul className="mt-3.5 space-y-2.5 text-sm">
                  <li>
                    <Link
                      to="/overview"
                      className="text-[var(--mkt-text)] hover:text-[#F0A928] transition-colors"
                    >
                      Clean View (/overview)
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/"
                      className="text-[var(--mkt-text)] hover:text-[#F0A928] transition-colors"
                    >
                      Cinematic View (/)
                    </Link>
                  </li>
                  <li>
                    <Link
                      to={`/book-demo?from=${viewMode}`}
                      state={{ fromView: viewMode }}
                      className="text-[var(--mkt-text)] hover:text-[#F0A928] transition-colors"
                    >
                      Book a Demo
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/login" target="_blank" rel="noopener noreferrer"
                      className="text-[var(--mkt-text)] hover:text-[#F0A928] transition-colors"
                    >
                      Login
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mkt-muted)]">
                  System
                </h3>
                <ul className="mt-3.5 space-y-2.5 text-sm">
                  <li>
                    <button
                      type="button"
                      onClick={() => onScrollTo('contact')}
                      className="text-[var(--mkt-text)] hover:text-[#F0A928] transition-colors"
                    >
                      Contact
                    </button>
                  </li>
                  <li>
                    <Link
                      to="/design-tokens"
                      className="text-[var(--mkt-text)] hover:text-[#F0A928] transition-colors"
                    >
                      Design Tokens
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-[var(--mkt-border)] pt-6 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-muted)]">
            <span>&copy; 2026 VIDYUT · {VIDYUT_COPY.attribution}</span>
            <a
              href={`mailto:${VIDYUT_COPY.contactEmail}`}
              className="text-[var(--mkt-text)] hover:text-[#F0A928]"
            >
              {VIDYUT_COPY.contactEmail}
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};
