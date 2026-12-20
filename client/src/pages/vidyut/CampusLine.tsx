import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

// A continuous veranda with a clock tower at the centre, drawn in the hero's colours.
export function CampusLine() {
  const frame = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'end 93%'] });
  const sunrise = useTransform(scrollYProgress, [0, 1], [90, 0]);
  const glow = useTransform(scrollYProgress, [0, 1], [.2, 1]);

  return (
    <div className="vh-campus" aria-hidden="true" ref={frame}>
      <svg viewBox="0 0 1440 252" fill="none" stroke="currentColor" strokeWidth="1.2"
        strokeLinecap="round" strokeLinejoin="round">
        <defs>
          <radialGradient id="vh-halo">
            <stop stopColor="#ffbf69" stopOpacity=".23" />
            <stop offset="1" stopColor="#ffbf69" stopOpacity="0" />
          </radialGradient>
          <g id="vh-bay">
            <path d="M0 56V6h4v50m1-1V34a22 22 0 0 1 44 0v21m1 1V6h4v50M3 33h5m38 0h5M0 4h54" />
            <path opacity=".55" d="M15 55V34a12 12 0 0 1 24 0v21m-24-20h24m-12-13v33m-6-19v19m12-19v19" />
          </g>
          <g id="vh-wing" fill="var(--ink)">
            <path d="M0 0h378v115H0zM-6 0l17-17h367V0z" />
            {Array.from({ length: 7 }, (_, index) => (
              <g key={index} transform={`translate(${index * 54} 0)`} fill="none">
                <use href="#vh-bay" />
                <use href="#vh-bay" y="57" />
              </g>
            ))}
            <path d="M-6 0h384M0 57h378M0 113h378M-5 116h383M-9 120h387" />
          </g>
          <g id="vh-tree" fill="var(--ink)">
            <path d="M-3 0l-2-28-13-19 4-2L0-34l9-24 3 2-8 28L3 0" />
            <path d="M-14-35c-9 6-20 3-24-3-22 2-30-23-13-31-5-11 1-19 12-20 1-12 10-17 19-15 12-18 37-14 42 1 11-3 23 5 22 17 18-2 25 19 13 29 4 14-12 23-24 18-8 10-22 8-28 2" />
            <path opacity=".6" d="M-46-51q0-9 9-9 1-11 13-11m14-25q8-6 17 2m18 43q14 3 15-11M-4-30l-3-26-16-16m17 17 6-18m8 32 12-18 14-9" fill="none" />
          </g>
          <g id="vh-ground">
            <path d="M0 229h720M44 234h490M226 239h138m39 0h214M99 244h140" opacity=".65" />
            <use href="#vh-tree" transform="translate(68 229) scale(1.45)" />
            <use href="#vh-tree" transform="translate(180 229) scale(.94)" />
            <use href="#vh-wing" x="280" y="109" />
            <use href="#vh-tree" transform="translate(266 229) scale(1.31)" />
            <path d="M95 228q0-17 20-14 10-16 26-3 17-3 19 17m29 0q3-14 17-12 10-18 26-11 14-13 27 4 17-8 25 6 12-3 15 13" fill="var(--ink)" />
          </g>
        </defs>
        <motion.g style={reduced ? undefined : { y: sunrise, opacity: glow }}>
          <ellipse cx="720" cy="176" rx="420" ry="175" stroke="none" fill="url(#vh-halo)" />
          <circle cx="720" cy="177" r="148" opacity=".55" />
          <circle cx="720" cy="177" r="158" opacity=".2" strokeDasharray="1 6" />
        </motion.g>
        <path d="M424 59q9-1 14 6 2-7 12-10m19-18q6 0 10 5 3-6 9-6m-27 39q6-2 10 3 2-5 8-6m478-13q7 0 10 5 4-8 12-7m24-17q7 0 10 6 4-7 10-8" />
        <use href="#vh-ground" />
        <use href="#vh-ground" transform="translate(1440) scale(-1 1)" />
        <g fill="var(--ink)">
          <path d="M684 104V46l36-26 36 26v58zM676 49l44-34 44 34zM720 15V5" />
          <circle cx="720" cy="71" r="17" />
          <path d="M720 59v12l9 5M655 224V109h130v115zM644 109l76-26 76 26zM655 114h130" />
          <path d="M670 224V118h10v106m80 0V118h10v106m-82 0v-63a32 32 0 0 1 64 0v63m-57 0v-63a25 25 0 0 1 50 0v63m-50-63h50m-25-25v88m-32-63h64" />
          <path d="M648 224h144v5H648zM640 229h160v5H640zM632 234h176v5H632z" />
        </g>
      </svg>
    </div>
  );
}
