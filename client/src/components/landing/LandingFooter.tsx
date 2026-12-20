import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { VIDYUT_COPY } from '../../data/marketingContent';

interface LandingFooterProps {
  onNavigate: (id: string) => void;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({ onNavigate }) => {
  const year = new Date().getFullYear();

  return (
    <footer
      aria-label="Site footer"
      className="relative z-10 bg-[#111315] text-[#F4F0E7] border-t border-[#34383A]"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-6 md:px-12 pt-14 md:pt-20 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
          {/* Left summary */}
          <div className="md:col-span-5 flex flex-col justify-between gap-4">
            <div>
              <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-[#F0A928]">
                {VIDYUT_COPY.eyebrow}
              </p>
              <p className="mt-3 max-w-[36ch] text-[16px] leading-[1.6] text-[#A6A7A3]">
                {VIDYUT_COPY.tagline} Everyday school administration brought together in one connected
                system.
              </p>
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[#A6A7A3]/80">
                {VIDYUT_COPY.attribution}
              </p>
            </div>
          </div>

          {/* Right 3 Columns: Platform / Access / Contact */}
          <div className="md:col-start-7 md:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div>
              <h3 className="font-mono text-[12px] uppercase tracking-[0.14em] text-[#A6A7A3]">
                PLATFORM
              </h3>
              <ul className="mt-4 space-y-3 text-[14px]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('hero')}
                    className="text-[#F4F0E7] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
                  >
                    Overview
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('story')}
                    className="text-[#F4F0E7] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
                  >
                    Role Workflow
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('capabilities')}
                    className="text-[#F4F0E7] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
                  >
                    Capabilities
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[12px] uppercase tracking-[0.14em] text-[#A6A7A3]">
                ACCESS
              </h3>
              <ul className="mt-4 space-y-3 text-[14px]">
                <li>
                  <Link
                    to="/overview"
                    className="text-[#F4F0E7] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
                  >
                    Clean View
                  </Link>
                </li>
                <li>
                  <Link
                    to="/book-demo?from=cinematic"
                    state={{ fromView: 'cinematic' }}
                    className="text-[#F4F0E7] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
                  >
                    Book a Demo
                  </Link>
                </li>
                <li>
                  <Link
                    to="/portal"
                    className="text-[#F4F0E7] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
                  >
                    School Login
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[12px] uppercase tracking-[0.14em] text-[#A6A7A3]">
                CONTACT
              </h3>
              <ul className="mt-4 space-y-3 text-[14px]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('demo')}
                    className="text-[#F4F0E7] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
                  >
                    Request Walkthrough
                  </button>
                </li>
                <li>
                  <a
                    href={`mailto:${VIDYUT_COPY.contactEmail}`}
                    className="text-[#F4F0E7] hover:text-[#F0A928] transition-colors break-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
                  >
                    {VIDYUT_COPY.contactEmail}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Hairline + Copyright Row */}
        <div className="mt-14 pt-6 border-t border-[#34383A] flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#A6A7A3]">
          <span>&copy; {year} VIDYUT. ALL RIGHTS RESERVED.</span>
          <button
            type="button"
            onClick={() => onNavigate('hero')}
            className="inline-flex items-center gap-2 text-[#F4F0E7] hover:text-[#F0A928] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
          >
            <span>BACK TO TOP</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Giant 40%-cropped VIDYUT wordmark */}
      <div
        className="w-full overflow-hidden border-t border-[#34383A] select-none pointer-events-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1200 165"
          role="presentation"
          aria-hidden="true"
          className="mx-auto block w-full max-w-[1440px] h-auto"
        >
          <text
            x="600"
            y="222"
            textAnchor="middle"
            fill="rgba(244, 240, 231, 0.08)"
            style={{
              fontFamily: "'Sora', sans-serif",
              fontWeight: 700,
              fontSize: '245px',
              letterSpacing: '-0.05em'
            }}
          >
            VIDYUT
          </text>
        </svg>
      </div>
    </footer>
  );
};
