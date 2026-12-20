import React, { useState } from 'react';
import { Check, Monitor } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { SAAS_SHOWCASE_TABS } from '../../data/saasLandingContent';

export const SaasProductShowcase: React.FC = () => {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeTabId, setActiveTabId] = useState<string>(SAAS_SHOWCASE_TABS[0].id);

  const activeTab =
    SAAS_SHOWCASE_TABS.find((t) => t.id === activeTabId) || SAAS_SHOWCASE_TABS[0];

  return (
    <section
      id="showcase"
      aria-label="Interactive VIDYUT product showcase"
      className="bg-[#14243A] text-[#F4F0E7] py-20 lg:py-28 border-t border-[#22354F]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D7BD83]">
              03 / Product Showcase
            </p>
            <h2 className="mt-4 font-sora text-[clamp(2rem,3.6vw,3.1rem)] font-bold tracking-[-0.03em] leading-[1.06] text-[#F4F0E7]">
              See Your School Come Together.
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-[15px] leading-relaxed text-[#CBD5E1]">
            Explore how each workspace connects inside the VIDYUT web application. Select a module
            to inspect its workflow and operational controls.
          </p>
        </div>

        {/* Pill Tab Bar */}
        <div
          role="tablist"
          aria-label="VIDYUT application modules"
          className="mt-10 flex items-center gap-2 overflow-x-auto pb-3"
        >
          {SAAS_SHOWCASE_TABS.map((tab) => {
            const isSelected = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`showcase-panel-${tab.id}`}
                onClick={() => setActiveTabId(tab.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-[13px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928] ${
                  isSelected
                    ? 'bg-[#F0A928] text-[#111315] font-semibold'
                    : 'bg-[#0F1B2D] text-[#CBD5E1] border border-[#253A57] hover:border-[#D7BD83] hover:text-[#F4F0E7]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Unified Rounded Workspace Shell */}
        <div
          id={`showcase-panel-${activeTab.id}`}
          role="tabpanel"
          className="mt-6 overflow-hidden rounded-2xl border border-[#2B4160] bg-[#0B1528] shadow-[0_24px_64px_-18px_rgba(0,0,0,0.55)]"
        >
          {/* Frame Top Bar */}
          <div className="flex items-center justify-between gap-4 border-b border-[#1E2E45] bg-[#0E1829] px-5 py-3.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#334155]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#334155]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#F0A928]" />
            </div>
            <div className="rounded-full border border-[#1E2E45] bg-[#0B1528] px-4 py-1 font-mono text-[11px] text-[#94A3B8] truncate max-w-[230px] sm:max-w-md">
              {activeTab.routeLabel}
            </div>
            <span className="hidden sm:inline-block font-mono text-[10px] uppercase tracking-[0.1em] text-[#D7BD83]">
              {activeTab.previewTag}
            </span>
          </div>

          {/* Interior Split Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Explanation Column */}
            <div className="lg:col-span-5 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#1E2E45] bg-[#0F1B2D] p-6 sm:p-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#D7BD83]">
                  <Monitor className="h-3.5 w-3.5 text-[#F0A928]" aria-hidden="true" />
                  <span>{activeTab.label}</span>
                </div>

                <h3 className="font-sora text-2xl font-bold tracking-tight leading-snug text-[#F4F0E7]">
                  {activeTab.title}
                </h3>

                <p className="text-sm sm:text-[15px] leading-relaxed text-[#CBD5E1]">
                  {activeTab.description}
                </p>
              </div>

              <ul className="mt-8 space-y-3 border-t border-[#22354F] pt-5">
                {activeTab.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-[#E2E8F0]">
                    <Check
                      className="h-4 w-4 shrink-0 text-[#F0A928] mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Wide Interactive Breakdown */}
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab.id}
                  initial={reducedMotion ? false : { opacity: 0.35, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0.35 }}
                  transition={{ duration: reducedMotion ? 0 : 0.18 }}
                  className="divide-y divide-[#1D2D44] rounded-xl border border-[#1E2E44] bg-[#0E182A]"
                >
                  {activeTab.previewRows.map((row, idx) => (
                    <div
                      key={row.label}
                      className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                        row.accent ? 'bg-[#14243A]/75 first:rounded-t-xl' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs text-[#F0A928]">
                          0{idx + 1}
                        </span>
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#D7BD83]">
                          {row.label}
                        </p>
                      </div>
                      <p className="text-sm font-medium text-[#F4F0E7] sm:text-right">
                        {row.value}
                      </p>
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
