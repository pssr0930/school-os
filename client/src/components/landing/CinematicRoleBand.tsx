import React, { useRef, useState } from 'react';
import { CampusStage } from './CampusStage';
import { ROLE_CHAPTERS } from '../../scene/roleChaptersData';

export const CinematicRoleBand: React.FC = () => {
  const [selectedIdx, setSelectedIdx] = useState(1); // Start on Teacher with classrooms highlighted
  const progressRef = useRef<number>(0.25);
  const active = ROLE_CHAPTERS[selectedIdx];

  const handleSelect = (idx: number) => {
    setSelectedIdx(idx);
    progressRef.current = idx / Math.max(1, ROLE_CHAPTERS.length - 1);
  };

  return (
    <section
      id="campus-walkthrough"
      aria-label="Interactive 3D school campus walkthrough"
      className="mkt-section-defer border-t border-[var(--mkt-border)] bg-[var(--mkt-bg)] py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
              03 / CAMPUS MODEL
            </p>
            <h2 className="mt-3 font-sora text-[clamp(1.85rem,3.4vw,2.75rem)] font-semibold tracking-[-0.03em] leading-[1.08] text-[var(--mkt-text)]">
              Inspect how operations map across your campus.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--mkt-muted)]">
            Switch perspective to see each team’s workflow linked to a single school record.
          </p>
        </div>

        <div className="mt-10 rounded-[2px] border border-[var(--mkt-border)] bg-[#111315] overflow-hidden">
          {/* Integrated 6-column role switcher rail */}
          <div
            role="tablist"
            aria-label="Campus role perspectives"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-b border-[#34383A] gap-px bg-[#34383A]"
          >
            {ROLE_CHAPTERS.map((ch) => {
              const isSelected = ch.index === selectedIdx;
              return (
                <button
                  key={ch.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(ch.index)}
                  className={`px-3 py-3.5 text-center font-mono text-[11px] uppercase tracking-[0.08em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#F0A928] ${
                    isSelected
                      ? 'bg-[#F0A928] font-semibold text-[#111315]'
                      : 'bg-[#16191D] text-[#A6A7A3] hover:bg-[#191C1F] hover:text-[#F4F0E7]'
                  }`}
                >
                  {ch.shortMobileLabel} · {ch.tabLabel}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Full-height 3D Architectural Viewport */}
            <div className="relative h-[320px] sm:h-[380px] lg:h-auto lg:min-h-[430px] lg:col-span-7 overflow-hidden bg-[#111315]">
              <CampusStage
                progressRef={progressRef}
                activeChapterIdx={selectedIdx}
                inStage
                zonesLit
                accountantBridge={active.id === 'accountant'}
                principalExpanded={active.id === 'principal' || active.id === 'close'}
                roleLabel={active.roleLabel}
                className="absolute inset-0 h-full w-full pointer-events-none"
              />
              <div className="pointer-events-none absolute top-4 left-4 rounded-[2px] border border-[#34383A] bg-[#111315]/90 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F4F0E7]">
                {active.counter} · {active.roleLabel}
              </div>
            </div>

            {/* Role Detail Panel */}
            <div className="lg:col-span-5 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-[#34383A] bg-[#191C1F] p-6 sm:p-8 text-[#F4F0E7]">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#F0A928]">
                  {active.readoutTitle || active.roleLabel}
                </p>
                <h3 className="mt-2 font-sora text-2xl font-semibold tracking-[-0.02em]">
                  {active.statement}
                </h3>

                {active.beforeSteps.length > 0 && (
                  <div className="mt-6 space-y-5">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#A6A7A3]">
                        Before Vidyut
                      </p>
                      <ul className="mt-2 space-y-1.5 text-sm text-[#A6A7A3]">
                        {active.beforeSteps.map((st) => (
                          <li key={st} className="line-through decoration-[#A6A7A3]/60">
                            {st}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="border-t border-[#34383A] pt-4">
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#F0A928]">
                        With Vidyut
                      </p>
                      <ul className="mt-2 space-y-1.5 text-sm font-medium text-[#F4F0E7]">
                        {active.afterSteps.map((st) => (
                          <li key={st} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#F0A928] shrink-0" />
                            <span>{st}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {active.beforeSteps.length === 0 && active.subline && (
                  <p className="mt-4 text-sm leading-relaxed text-[#A6A7A3]">{active.subline}</p>
                )}
              </div>

              {active.readout && (
                <div className="mt-6 rounded-[2px] border border-[#34383A] bg-[#111315] px-4 py-3 font-mono text-xs uppercase tracking-[0.12em] text-[#F0A928]">
                  STATUS: {active.readout}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
