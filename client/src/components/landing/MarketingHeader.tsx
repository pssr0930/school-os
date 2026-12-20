import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

export type MarketingViewMode = 'clean' | 'cinematic';

export interface MarketingNavLink {
  id: string;
  label: string;
}

export const MARKETING_NAV_LINKS: MarketingNavLink[] = [
  { id: 'features', label: 'Features' },
  { id: 'modules', label: 'Modules' },
  { id: 'onboarding', label: 'How it works' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'faq', label: 'FAQ' },
  { id: 'contact', label: 'Contact' }
];

interface MarketingHeaderProps {
  mode: MarketingViewMode;
  links?: MarketingNavLink[];
  activeSection?: string;
  onScrollTo: (id: string) => void;
  scrollThreshold?: number;
  skipTargetId?: string;
}

export const MarketingHeader: React.FC<MarketingHeaderProps> = ({
  mode,
  links = MARKETING_NAV_LINKS,
  activeSection,
  onScrollTo,
  scrollThreshold = 20,
  skipTargetId = 'main-content'
}) => {
  const { isLight, toggleTheme } = useTheme();
  const reducedMotion = Boolean(useReducedMotion());
  const [scrolledPast, setScrolledPast] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let raf = 0;
    let lastState: boolean | null = null;

    const update = () => {
      raf = 0;
      const next = window.scrollY > scrollThreshold;
      if (next !== lastState) {
        lastState = next;
        setScrolledPast(next);
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [scrollThreshold]);

  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = '';
      return;
    }

    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleLink = (id: string) => {
    setMobileOpen(false);
    onScrollTo(id);
  };

  const scrollToTop = (e: React.MouseEvent) => {
    e.preventDefault();
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const wordmarkSrc = isLight ? '/vidyut-wordmark.png' : '/vidyut-wordmark-white.png';

  return (
    <>
      <a
        href={`#${skipTargetId}`}
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded-[2px] focus:bg-[#F0A928] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-[#111315]"
      >
        Skip to content
      </a>

      <header
        style={
          scrolledPast
            ? {
                backgroundColor: isLight
                  ? 'rgba(244, 240, 231, 0.96)'
                  : 'rgba(17, 19, 21, 0.95)'
              }
            : undefined
        }
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-200 ${
          scrolledPast
            ? 'backdrop-blur-md border-b border-[var(--mkt-border)]'
            : 'bg-transparent border-b border-transparent'
        } text-[var(--mkt-text)]`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-2 xl:gap-4 px-4 sm:px-6 xl:px-10">
          {/* Left: Official VIDYUT Wordmark */}
          <a
            href="#top"
            onClick={scrollToTop}
            aria-label="VIDYUT Home"
            className="inline-flex items-center shrink-0 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928]"
          >
            <img
              src={wordmarkSrc}
              alt="VIDYUT"
              width={556}
              height={132}
              className="h-5 xl:h-6 w-auto object-contain select-none"
            />
          </a>

          {/* Center: Desktop Section Links */}
          <nav
            className="hidden lg:flex items-center gap-3.5 xl:gap-6"
            aria-label="Primary marketing navigation"
          >
            {links.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLink(item.id)}
                  className={`relative py-2 font-mono text-[11px] xl:text-[12px] uppercase tracking-[0.08em] whitespace-nowrap transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928] ${
                    isActive
                      ? 'text-[var(--mkt-text)]'
                      : 'text-[var(--mkt-muted)] hover:text-[var(--mkt-text)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#F0A928]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: View Switch + Theme Toggle + Login + Book a Demo */}
          <div className="hidden lg:flex items-center gap-1.5 xl:gap-2.5 shrink-0">
            <div
              className="inline-flex items-center rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-surface)] p-0.5"
              role="group"
              aria-label="Presentation view"
            >
              {mode === 'clean' ? (
                <span
                  aria-current="page"
                  className="inline-flex items-center gap-1 rounded-[1px] bg-[#F0A928] px-2 xl:px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#111315]"
                >
                  <span className="h-1.5 w-1.5 bg-[#111315]" aria-hidden="true" />
                  <span>Clean</span>
                </span>
              ) : (
                <Link
                  to="/overview"
                  className="rounded-[1px] px-2 xl:px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--mkt-muted)] hover:text-[var(--mkt-text)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
                >
                  Clean
                </Link>
              )}

              {mode === 'cinematic' ? (
                <span
                  aria-current="page"
                  className="inline-flex items-center gap-1 rounded-[1px] bg-[#F0A928] px-2 xl:px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#111315]"
                >
                  <span className="h-1.5 w-1.5 bg-[#111315]" aria-hidden="true" />
                  <span>Cinematic</span>
                </span>
              ) : (
                <Link
                  to="/"
                  className="rounded-[1px] px-2 xl:px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--mkt-muted)] hover:text-[var(--mkt-text)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
                >
                  Cinematic
                </Link>
              )}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isLight ? 'Switch to dark Graphite theme' : 'Switch to light Ivory theme'}
              title={isLight ? 'Dark Graphite theme' : 'Light Ivory theme'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-surface)] text-[var(--mkt-text)] hover:border-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
            >
              {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4 text-[#F0A928]" />}
            </button>

            <Link
              to="/login" target="_blank" rel="noopener noreferrer"
              className="inline-flex h-9 items-center rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-surface)] px-2.5 xl:px-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--mkt-text)] hover:border-[#F0A928] transition-colors whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
            >
              Login
            </Link>

            <button
              type="button"
              onClick={() => handleLink('contact')}
              className="vidyut-btn inline-flex !h-9 items-center gap-1.5 rounded-[2px] bg-[#F0A928] hover:bg-[#FFBE45] px-3 xl:px-4 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#111315] whitespace-nowrap transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928]"
            >
              <span>Book a Demo</span>
              <ArrowRight className="vidyut-btn-arrow h-3.5 w-3.5" />
            </button>
          </div>

          {/* Mobile Action Bar */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-surface)] text-[var(--mkt-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
            >
              {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4 text-[#F0A928]" />}
            </button>
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-surface)] text-[var(--mkt-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen Accessible Mobile Sheet */}
      {mobileOpen && (
        <div
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[var(--mkt-bg)] text-[var(--mkt-text)] px-6 py-5 lg:hidden overflow-y-auto"
        >
          <div className="flex items-center justify-between border-b border-[var(--mkt-border)] pb-4">
            <img src={wordmarkSrc} alt="VIDYUT" width={556} height={132} className="h-5 w-auto object-contain" />
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-surface)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="my-auto py-6 flex flex-col gap-2" aria-label="Mobile menu links">
            {links.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLink(item.id)}
                className="min-h-[48px] text-left font-sora text-2xl font-semibold tracking-[-0.02em] text-[var(--mkt-text)] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
              >
                {item.label}
              </button>
            ))}

            <Link
              to="/login" target="_blank" rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="min-h-[48px] inline-flex items-center font-sora text-2xl font-semibold tracking-[-0.02em] text-[var(--mkt-muted)] hover:text-[var(--mkt-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
            >
              Login
            </Link>

            <div className="mt-4 border-t border-[var(--mkt-border)] pt-5 flex flex-col gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-muted)] mb-2">
                  Presentation View
                </p>
                <div
                  className="grid grid-cols-2 rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-surface)] p-1"
                  role="group"
                  aria-label="Mobile presentation view"
                >
                  {mode === 'clean' ? (
                    <span
                      aria-current="page"
                      className="min-h-[44px] inline-flex items-center justify-center rounded-[1px] bg-[#F0A928] font-mono text-xs font-semibold uppercase text-[#111315]"
                    >
                      Clean View
                    </span>
                  ) : (
                    <Link
                      to="/overview"
                      onClick={() => setMobileOpen(false)}
                      className="min-h-[44px] inline-flex items-center justify-center rounded-[1px] font-mono text-xs uppercase text-[var(--mkt-muted)] hover:text-[var(--mkt-text)]"
                    >
                      Clean View
                    </Link>
                  )}
                  {mode === 'cinematic' ? (
                    <span
                      aria-current="page"
                      className="min-h-[44px] inline-flex items-center justify-center rounded-[1px] bg-[#F0A928] font-mono text-xs font-semibold uppercase text-[#111315]"
                    >
                      Cinematic View
                    </span>
                  ) : (
                    <Link
                      to="/"
                      onClick={() => setMobileOpen(false)}
                      className="min-h-[44px] inline-flex items-center justify-center rounded-[1px] font-mono text-xs uppercase text-[var(--mkt-muted)] hover:text-[var(--mkt-text)]"
                    >
                      Cinematic View
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </nav>

          <div className="border-t border-[var(--mkt-border)] pt-5 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => handleLink('contact')}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[2px] bg-[#F0A928] font-mono font-semibold text-xs uppercase tracking-[0.12em] text-[#111315] hover:bg-[#FFBE45] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
            >
              <span>Book a Demo</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
