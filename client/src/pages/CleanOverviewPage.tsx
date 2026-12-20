import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { MarketingHeader, MARKETING_NAV_LINKS } from '../components/landing/MarketingHeader';
import { HeroDashboardMockup } from '../components/landing/HeroDashboardMockup';
import { SharedMarketingSections } from '../components/landing/SharedMarketingSections';
import { HubDrawing } from '../clean/drawings';
import { CONNECTED_WORKFLOWS, VIDYUT_COPY } from '../data/marketingContent';
import { useTheme } from '../context/ThemeContext';

export const CleanOverviewPage: React.FC = () => {
  const { isLight } = useTheme();
  const [activeSection, setActiveSection] = useState('');
  const [activeConnIdx, setActiveConnIdx] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    let raf = 0;
    const ids = MARKETING_NAV_LINKS.map((l) => l.id);

    const updateActive = () => {
      raf = 0;
      const anchor = window.innerHeight * 0.35;
      let next = '';
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i]);
        if (el && el.getBoundingClientRect().top <= anchor) {
          next = ids[i];
          break;
        }
      }
      setActiveSection(next);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateActive);
    };

    raf = requestAnimationFrame(updateActive);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  const isometricShowcase = (
    <section
      id="connected-architecture"
      aria-label="How Vidyut modules connect"
      className="border-t border-[var(--mkt-border)] bg-[var(--mkt-bg)] py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[var(--mkt-border)] pb-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
              03 / SYSTEM MAP
            </p>
            <h2 className="mt-3 font-sora text-[clamp(1.85rem,3.4vw,2.75rem)] font-semibold tracking-[-0.03em] leading-[1.08] text-[var(--mkt-text)]">
              Everything stays in step.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--mkt-muted)]">
            Hover or select any operational trigger to trace its effect across the school database.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 items-stretch border border-[var(--mkt-border)] bg-[var(--mkt-surface)]">
          <div className="lg:col-span-6 p-6 border-b lg:border-b-0 lg:border-r border-[var(--mkt-border)] flex items-center justify-center">
            <HubDrawing
              immediate
              theme={isLight ? 'light' : 'dark'}
              surfaceBg={isLight ? '#FFFFFF' : '#191C1F'}
              activeLinkIdx={activeConnIdx}
              caption="FIG. 07 CONNECTED RECORD"
            />
          </div>

          <div className="lg:col-span-6 divide-y divide-[var(--mkt-border)] flex flex-col justify-between">
            {CONNECTED_WORKFLOWS.map((item, idx) => {
              const isActive = idx === activeConnIdx;
              return (
                <button
                  key={item.index}
                  type="button"
                  onMouseEnter={() => setActiveConnIdx(idx)}
                  onFocus={() => setActiveConnIdx(idx)}
                  onClick={() => setActiveConnIdx(idx)}
                  className={`w-full flex-1 text-left px-6 py-4 flex items-baseline gap-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928] ${
                    isActive
                      ? 'bg-[var(--mkt-surface-2)] text-[var(--mkt-text)] border-l-2 border-l-[#F0A928]'
                      : 'text-[var(--mkt-muted)] hover:text-[var(--mkt-text)]'
                  }`}
                >
                  <span
                    className={`font-mono text-xs uppercase tracking-[0.12em] shrink-0 ${
                      isActive ? 'text-[var(--mkt-amber-text)] font-semibold' : ''
                    }`}
                  >
                    {item.index}
                  </span>
                  <span className="text-sm sm:text-[15px] leading-relaxed">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );

  return (
    <div className="clean-surface min-h-screen bg-[var(--mkt-bg)] text-[var(--mkt-text)] font-sans antialiased selection:bg-[#F0A928] selection:text-[#111315]">
      <MarketingHeader
        mode="clean"
        links={MARKETING_NAV_LINKS}
        activeSection={activeSection}
        onScrollTo={scrollToSection}
        skipTargetId="overview-main"
      />

      <main id="overview-main">
        {/* CALM EDITORIAL HERO (Zero 3D WebGL, Zero Parallax) */}
        <section
          id="hero"
          aria-label="Vidyut Clean View Introduction"
          className="relative pt-[112px] pb-16 sm:pt-[128px] sm:pb-20 lg:pt-[136px] lg:pb-24"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-10">
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2.5 border border-[var(--mkt-border)] bg-[var(--mkt-surface)] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mkt-amber-text)] rounded-[2px]">
                  <span className="h-1.5 w-1.5 bg-[#F0A928]" aria-hidden="true" />
                  <span>School operating system</span>
                </div>

                <h1 className="mt-6 font-sora font-semibold uppercase tracking-[-0.04em] leading-[0.92] text-[clamp(2.75rem,5.5vw,4.9rem)] text-[var(--mkt-text)]">
                  <span className="block">Schools,</span>
                  <span className="block">
                    made <em className="text-[var(--mkt-amber-text)]">simpler.</em>
                  </span>
                </h1>

                <p className="mt-6 max-w-[52ch] text-base sm:text-[18px] leading-[1.65] text-[var(--mkt-muted)]">
                  {VIDYUT_COPY.heroSubline}
                </p>

                <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => scrollToSection('contact')}
                    className="vidyut-btn flex w-full sm:w-auto items-center justify-center gap-3 bg-[#F0A928] px-7 font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-[#111315] whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928]"
                  >
                    <span className="vidyut-btn-solid-wipe" aria-hidden="true" />
                    <span className="relative z-10">Book a Demo</span>
                    <ArrowRight className="vidyut-btn-arrow relative z-10 h-4 w-4 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('features')}
                    className="vidyut-btn flex w-full sm:w-auto items-center justify-center gap-3 border border-[var(--mkt-border)] bg-[var(--mkt-surface)] px-7 font-mono text-[12px] font-medium uppercase tracking-[0.12em] text-[var(--mkt-text)] hover:text-[#111315] hover:border-[#F0A928] whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928]"
                  >
                    <span className="vidyut-btn-wipe" aria-hidden="true" />
                    <span className="relative z-10">Explore Modules</span>
                    <ArrowRight className="vidyut-btn-arrow relative z-10 h-4 w-4 shrink-0" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <HeroDashboardMockup enableParallax={false} />
              </div>
            </div>
          </div>
        </section>

        {/* Sections 2-10 + Calm Isometric System Map */}
        <SharedMarketingSections
          onScrollTo={scrollToSection}
          enableMotionReveal={false}
          viewMode="clean"
          afterFeaturesSlot={isometricShowcase}
        />
      </main>
    </div>
  );
};

export default CleanOverviewPage;
