import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { DemoMultiStepForm } from '../components/landing/DemoMultiStepForm';
import { VIDYUT_COPY } from '../data/marketingContent';
import { useTheme } from '../context/ThemeContext';

export const BookDemoPage: React.FC = () => {
  const { isLight, toggleTheme } = useTheme();
  const location = useLocation();
  const stateFrom = (location.state as { fromView?: string } | null)?.fromView;
  const queryFrom = new URLSearchParams(location.search).get('from');
  const originatingView =
    stateFrom === 'clean' || stateFrom === 'cinematic'
      ? stateFrom
      : queryFrom === 'clean' || queryFrom === 'cinematic'
        ? queryFrom
        : 'cinematic';

  const isFromClean = originatingView === 'clean';
  const returnPath = isFromClean ? '/overview' : '/';
  const returnLabel = isFromClean ? 'BACK TO CLEAN VIEW' : 'BACK TO CINEMATIC VIEW';
  const alternatePath = isFromClean ? '/' : '/overview';
  const alternateLabel = isFromClean ? 'CINEMATIC VIEW' : 'CLEAN VIEW';
  const wordmarkSrc = isLight ? '/vidyut-wordmark.png' : '/vidyut-wordmark-white.png';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[var(--mkt-bg)] text-[var(--mkt-text)] font-sans antialiased selection:bg-[#F0A928] selection:text-[#111315] transition-colors">
      <a
        href="#demo-form-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-[2px] focus:bg-[#F0A928] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-[#111315]"
      >
        Skip to demo form
      </a>

      {/* Minimal Header preserving originating view return path */}
      <header className="border-b border-[var(--mkt-border)] bg-[var(--mkt-bg)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-6 lg:px-[40px]">
          <Link
            to={returnPath}
            aria-label={`VIDYUT — ${returnLabel}`}
            className="inline-flex items-center shrink-0 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928]"
          >
            <img
              src={wordmarkSrc}
              alt="VIDYUT"
              width={556}
              height={132}
              className="h-5 sm:h-6 w-auto object-contain select-none"
            />
          </Link>

          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
              title={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-surface)] text-[var(--mkt-text)] transition-colors hover:border-[#F0A928] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928]"
            >
              {isLight ? <Moon className="h-4 w-4" aria-hidden="true" /> : <Sun className="h-4 w-4" aria-hidden="true" />}
            </button>

            <Link
              to={returnPath}
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-text)] transition-colors hover:text-[var(--mkt-amber-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{returnLabel}</span>
            </Link>

            <Link
              to={alternatePath}
              className="hidden md:inline-block border-l border-[var(--mkt-border)] pl-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-muted)] transition-colors hover:text-[var(--mkt-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928]"
            >
              {alternateLabel}
            </Link>

            <Link
              to="/portal"
              className="hidden sm:inline-block rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-surface)] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-text)] transition-colors hover:border-[#F0A928] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928]"
            >
              SCHOOL LOGIN
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="demo-form-main" className="flex-1 flex items-center py-12 md:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-6 lg:px-[40px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-12 lg:gap-16">
            {/* Left Intro Column */}
            <div className="lg:col-span-5">
              <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--mkt-amber-text)]">
                BOOK A DEMO
              </p>

              <h1 className="mt-4 font-sora font-semibold tracking-[-0.03em] leading-[0.96] text-[var(--mkt-text)] text-[clamp(2.35rem,4.8vw,4.5rem)]">
                {VIDYUT_COPY.demoHeading} <span className="text-[var(--mkt-amber-text)]">VIDYUT.</span>
              </h1>

              <p className="mt-6 max-w-[44ch] text-[17px] md:text-[18px] leading-[1.6] text-[var(--mkt-muted)]">
                {VIDYUT_COPY.demoIntro}
              </p>

              <dl className="mt-10 border-t border-[var(--mkt-border)] divide-y divide-[var(--mkt-border)] font-mono text-[12px]">
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="font-semibold text-[var(--mkt-amber-text)]">01</dt>
                  <dd className="text-[var(--mkt-text)] uppercase tracking-[0.1em]">
                    School Name, City &amp; Strength
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="font-semibold text-[var(--mkt-amber-text)]">02</dt>
                  <dd className="text-[var(--mkt-text)] uppercase tracking-[0.1em]">
                    Contact Person, Phone &amp; Email
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="font-semibold text-[var(--mkt-amber-text)]">03</dt>
                  <dd className="text-[var(--mkt-text)] uppercase tracking-[0.1em]">
                    Review &amp; Send Request
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right Multi-Step Enquiry Form */}
            <div className="lg:col-start-7 lg:col-span-6">
              <DemoMultiStepForm variant="panel" />
            </div>
          </div>
        </div>
      </main>

      {/* Minimal Footer Bar */}
      <footer className="border-t border-[var(--mkt-border)] bg-[var(--mkt-surface-2)]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-5 sm:px-6 lg:px-[40px] py-6 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-muted)]">
          <span>
            &copy; {year} VIDYUT · {VIDYUT_COPY.attribution}
          </span>
          <Link
            to={returnPath}
            className="text-[var(--mkt-text)] hover:text-[var(--mkt-amber-text)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928]"
          >
            {returnLabel}
          </Link>
        </div>
      </footer>
    </div>
  );
};
