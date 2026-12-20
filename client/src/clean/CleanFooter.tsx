import React from 'react';
import { Link } from 'react-router-dom';
import { VIDYUT_COPY } from '../data/marketingContent';

interface CleanFooterProps {
  onScrollTo: (id: string) => void;
}

export const CleanFooter: React.FC<CleanFooterProps> = ({ onScrollTo }) => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#111315] text-[#F4F0E7] border-t border-[#34383A]">
      <div className="mx-auto max-w-[1280px] px-[24px] md:px-[40px] pt-[72px] md:pt-[112px] pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A7A3]">
              {VIDYUT_COPY.eyebrow}
            </p>
            <p className="mt-4 max-w-[34ch] text-[18px] font-normal leading-[1.65] text-[#A6A7A3]">
              {VIDYUT_COPY.tagline} Everyday school administration in one connected system.
            </p>
            <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#A6A7A3]/80">
              {VIDYUT_COPY.attribution}
            </p>
          </div>

          <div className="md:col-start-6 md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A7A3]">
                PLATFORM
              </h3>
              <ul className="mt-4 space-y-3 text-[18px] font-normal">
                <li>
                  <button
                    type="button"
                    onClick={() => onScrollTo('overview-problem')}
                    className="min-h-[48px] sm:min-h-0 text-left text-[#F4F0E7] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928]"
                  >
                    Problem
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onScrollTo('overview-modules')}
                    className="min-h-[48px] sm:min-h-0 text-left text-[#F4F0E7] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928]"
                  >
                    Modules
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onScrollTo('overview-connected')}
                    className="min-h-[48px] sm:min-h-0 text-left text-[#F4F0E7] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928]"
                  >
                    Connected
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A7A3]">
                ACCESS
              </h3>
              <ul className="mt-4 space-y-3 text-[18px] font-normal">
                <li>
                  <button
                    type="button"
                    onClick={() => onScrollTo('overview-why')}
                    className="min-h-[48px] sm:min-h-0 text-left text-[#F4F0E7] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928]"
                  >
                    Why VIDYUT
                  </button>
                </li>
                <li>
                  <Link
                    to="/"
                    className="inline-flex min-h-[48px] sm:min-h-0 items-center text-[#F4F0E7] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928]"
                  >
                    Cinematic View
                  </Link>
                </li>
                <li>
                  <Link
                    to="/login" target="_blank" rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] sm:min-h-0 items-center text-[#F4F0E7] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928]"
                  >
                    Login
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A7A3]">
                CONTACT
              </h3>
              <ul className="mt-4 space-y-3 text-[18px] font-normal">
                <li>
                  <Link
                    to="/book-demo?from=clean"
                    state={{ fromView: 'clean' }}
                    className="inline-flex min-h-[48px] sm:min-h-0 items-center text-[#F4F0E7] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928]"
                  >
                    Book a Demo
                  </Link>
                </li>
                <li>
                  <a
                    href={`mailto:${VIDYUT_COPY.contactEmail}`}
                    className="inline-flex min-h-[48px] sm:min-h-0 items-center text-[#F4F0E7] hover:text-[#F0A928] transition-colors break-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928]"
                  >
                    {VIDYUT_COPY.contactEmail}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Hairline + Copyright */}
        <div className="mt-16 pt-6 border-t border-[#34383A] flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A7A3]">
          <span>&copy; {year} VIDYUT. ALL RIGHTS RESERVED.</span>
          <button
            type="button"
            onClick={() => onScrollTo('overview-hero')}
            className="text-[#F4F0E7] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#F0A928]"
          >
            BACK TO TOP
          </button>
        </div>
      </div>

      {/* Giant VIDYUT wordmark in #1F2326 cropped 35% at bottom */}
      <div
        className="w-full overflow-hidden border-t border-[#34383A] select-none pointer-events-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1200 160"
          role="presentation"
          aria-hidden="true"
          className="mx-auto block w-full max-w-[1280px] h-auto"
        >
          <text
            x="600"
            y="222"
            textAnchor="middle"
            fill="#1F2326"
            style={{
              fontFamily: "'Sora', sans-serif",
              fontWeight: 600,
              fontSize: '245px',
              letterSpacing: '-0.04em'
            }}
          >
            VIDYUT
          </text>
        </svg>
      </div>
    </footer>
  );
};
