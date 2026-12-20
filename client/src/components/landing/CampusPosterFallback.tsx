import React from 'react';

interface CampusPosterFallbackProps {
  roleLabel?: string;
  className?: string;
}

/**
 * Clean static architectural campus poster shown when WebGL fails,
 * prefers-reduced-motion is active, Save-Data mode is enabled, or prior to
 * interactive mobile WebGL hydration.
 */
export const CampusPosterFallback: React.FC<CampusPosterFallbackProps> = ({
  roleLabel = 'THE PROBLEM',
  className = 'fixed inset-0 z-0 pointer-events-none flex items-center justify-center bg-[#111315] overflow-hidden'
}) => {
  return (
    <div
      className={`${className} flex items-center justify-center bg-[#111315] overflow-hidden`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 760"
        className="w-full h-full max-w-[1440px]"
        fill="none"
      >
        <line x1="80" y1="540" x2="1120" y2="540" stroke="#474E57" strokeWidth="1.2" />

        <g stroke="#F4F0E7" strokeWidth="1.25" strokeOpacity="0.62">
          <path d="M 280 510 L 600 660 L 920 510 L 600 360 Z" fill="#181D24" />
          <path d="M 290 480 L 290 365 L 430 295 L 430 410 Z" fill="#202630" />
          <path d="M 290 365 L 405 425 L 545 355 L 430 295 Z" fill="#28303D" />
          <path d="M 655 355 L 795 425 L 910 365 L 770 295 Z" fill="#28303D" />
          <path d="M 795 425 L 910 365 L 910 480 L 795 540 Z" fill="#202630" />
          <path d="M 435 390 L 435 255 L 600 175 L 765 255 L 765 390 L 600 475 Z" fill="#232A35" />
          <path d="M 435 255 L 600 340 L 765 255" />
          <path d="M 555 240 L 555 110 L 600 86 L 645 110 L 645 240" fill="#2C3544" />
          <circle cx="600" cy="145" r="14" stroke="#F0A928" strokeOpacity="0.95" />
          <rect x="530" y="545" width="12" height="44" fill="#202630" />
          <rect x="658" y="545" width="12" height="44" fill="#202630" />
        </g>

        <g fill="#F0A928" fillOpacity="0.9">
          <rect x="475" y="295" width="28" height="10" />
          <rect x="520" y="318" width="28" height="10" />
          <rect x="650" y="318" width="28" height="10" />
          <rect x="695" y="295" width="28" height="10" />
          <rect x="330" y="400" width="22" height="8" />
          <rect x="835" y="400" width="22" height="8" />
          <rect x="533" y="540" width="6" height="6" />
        </g>
      </svg>

      <span className="sr-only">Campus architectural view for {roleLabel}</span>
    </div>
  );
};
