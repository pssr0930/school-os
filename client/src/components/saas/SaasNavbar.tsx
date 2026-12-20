import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { SAAS_NAV_ITEMS } from '../../data/saasLandingContent';

interface SaasNavbarProps {
  activeSection: string;
  onNavigate: (id: string) => void;
}

export const SaasNavbar: React.FC<SaasNavbarProps> = ({ activeSection, onNavigate }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 18);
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
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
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

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:bg-[#F0A928] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-[#111315]"
      >
        Skip to main content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-200 ${
          scrolled
            ? 'border-b border-[#242A32] bg-[#0E1114]/95 backdrop-blur-md'
            : 'border-b border-transparent bg-[#0E1114]/85 backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-6 lg:px-10">
          {/* Left: VIDYUT Logo + Wordmark */}
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            aria-label="VIDYUT — Go to top"
            className="inline-flex items-center gap-3 shrink-0 py-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0A928]"
          >
            <img
              src="/vidyut-wordmark-white.png"
              alt="VIDYUT"
              width={556}
              height={132}
              className="h-5 sm:h-6 w-auto object-contain select-none"
            />
          </button>

          {/* Center / Right Desktop Links */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
            {SAAS_NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`relative py-2 text-[13px] font-medium tracking-[0.01em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0A928] ${
                    isActive ? 'text-[#F4F0E7]' : 'text-[#A6A7A3] hover:text-[#F4F0E7]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#F0A928]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <Link
              to="/portal"
              className="px-3.5 py-2 text-[13px] font-medium text-[#D7BD83] hover:text-[#F4F0E7] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0A928]"
            >
              School Login
            </Link>
            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#F0A928] px-5 text-[13px] font-semibold text-[#111315] transition-colors hover:bg-[#FFBA3D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928]"
            >
              <span>Book a Demo</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className="inline-flex h-9 items-center rounded-lg bg-[#F0A928] px-3.5 text-xs font-semibold text-[#111315]"
            >
              Book a Demo
            </button>
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2C333C] bg-[#161A1E] text-[#F4F0E7]"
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
          className="fixed inset-0 z-[60] flex flex-col justify-between bg-[#0E1114] px-6 py-5 text-[#F4F0E7] lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-[#242A32] pb-4">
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-[3px] border border-[#2C333C] bg-[#161A1E] text-[#F4F0E7]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile menu links" className="my-auto flex flex-col divide-y divide-[#1D2229]">
            {SAAS_NAV_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className="flex items-center justify-between py-4 text-left font-sora text-xl font-semibold tracking-tight text-[#F4F0E7] hover:text-[#F0A928]"
              >
                <span>{item.label}</span>
                <span className="font-mono text-xs text-[#D7BD83]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </button>
            ))}
          </nav>

          <div className="grid grid-cols-1 gap-3 border-t border-[#242A32] pt-5">
            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#F0A928] text-sm font-semibold text-[#111315]"
            >
              <span>Book a Free Demo</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <Link
              to="/portal"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-[#2C333C] bg-[#161A1E] text-sm font-medium text-[#F4F0E7]"
            >
              School Login Portal
            </Link>
          </div>
        </div>
      )}
    </>
  );
};
