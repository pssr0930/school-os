import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { CINEMATIC_NAV_LINKS } from '../../data/cinematicContent';

interface CinematicNavbarProps {
  activeSection: string;
  onNavigate: (id: string) => void;
}

export const CinematicNavbar: React.FC<CinematicNavbarProps> = ({
  activeSection,
  onNavigate
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      setScrolled(window.scrollY > 24);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        menuBtnRef.current?.focus();
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])'
        );
        if (!focusables.length) return;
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
    onNavigate(id);
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded-[4px] focus:bg-[#FFB547] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-[#09090B]"
      >
        Skip to content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b border-[#27272A] bg-[#09090B]/95 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          {/* Left: Authentic VIDYUT Logo */}
          <button
            type="button"
            onClick={() => handleLink('hero')}
            aria-label="VIDYUT — Back to top"
            className="inline-flex items-center shrink-0 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFB547]"
          >
            <img
              src="/vidyut-wordmark-white.png"
              alt="VIDYUT"
              width={556}
              height={132}
              className="h-5 sm:h-6 w-auto object-contain select-none"
            />
          </button>

          {/* Center Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8">
            {CINEMATIC_NAV_LINKS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLink(item.id)}
                  className={`relative py-2 text-[13px] font-medium tracking-[0.01em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFB547] ${
                    active ? 'text-[#F5F3EF]' : 'text-[#A1A1AA] hover:text-[#F5F3EF]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#FFB547]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Login & Book a Demo (Minimal corner radius rectangular buttons) */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <Link
              to="/portal"
              className="inline-flex h-10 items-center rounded-[4px] border border-[#27272A] bg-[#111113]/80 px-4 text-[13px] font-medium text-[#F5F3EF] transition-colors hover:border-[#D7BD83] hover:text-[#D7BD83] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB547]"
            >
              Login
            </Link>
            <button
              type="button"
              onClick={() => handleLink('contact')}
              className="inline-flex h-10 items-center gap-2 rounded-[4px] bg-[#FFB547] px-5 text-[13px] font-semibold text-[#09090B] transition-colors hover:bg-[#FFC46B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB547]"
            >
              <span>Book a Demo</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleLink('contact')}
              className="inline-flex h-9 items-center rounded-[4px] bg-[#FFB547] px-3.5 text-xs font-semibold text-[#09090B]"
            >
              Book a Demo
            </button>
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#27272A] bg-[#111113] text-[#F5F3EF]"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-[60] flex flex-col justify-between bg-[#09090B] px-6 py-5 text-[#F5F3EF] lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-[#27272A] pb-4">
            <img
              src="/vidyut-wordmark-white.png"
              alt="VIDYUT"
              className="h-5 w-auto object-contain"
            />
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                menuBtnRef.current?.focus();
              }}
              aria-label="Close navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#27272A] bg-[#18181B] text-[#F5F3EF]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile navigation links" className="my-auto flex flex-col divide-y divide-[#1E1E22]">
            {CINEMATIC_NAV_LINKS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLink(item.id)}
                className="flex items-center justify-between py-4 text-left font-display text-2xl font-semibold tracking-tight text-[#F5F3EF] hover:text-[#FFB547]"
              >
                <span>{item.label}</span>
                <span className="font-mono text-xs text-[#D7BD83]">
                  0{idx + 1}
                </span>
              </button>
            ))}
          </nav>

          <div className="grid grid-cols-1 gap-3 border-t border-[#27272A] pt-5">
            <button
              type="button"
              onClick={() => handleLink('contact')}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[4px] bg-[#FFB547] text-sm font-semibold text-[#09090B]"
            >
              <span>Book a Personal Demo</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <Link
              to="/portal"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-11 w-full items-center justify-center rounded-[4px] border border-[#27272A] bg-[#18181B] text-sm font-medium text-[#F5F3EF]"
            >
              School Login
            </Link>
          </div>
        </div>
      )}
    </>
  );
};
