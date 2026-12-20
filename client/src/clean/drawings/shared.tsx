import React, { useEffect, useId, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export const DRAWING_VIEWBOX = '0 0 640 480';

const COS30 = Math.sqrt(3) / 2;
const SIN30 = 0.5;

export type Point2D = [number, number];

/**
 * Exact 30-degree isometric projection used across every CLEAN VIEW drawing.
 * +x = front-right (+30 deg), +y = front-left (+150 deg), +z = vertical up.
 */
export function iso(
  x: number,
  y: number,
  z = 0,
  ox = 320,
  oy = 260
): Point2D {
  return [
    Number((ox + (x - y) * COS30).toFixed(1)),
    Number((oy + (x + y) * SIN30 - z).toFixed(1))
  ];
}

export function isoPoints(pts: Point2D[]): string {
  return pts.map(([px, py]) => `${px},${py}`).join(' ');
}

export function isoBoxGeometry(
  cx: number,
  cy: number,
  cz: number,
  sx: number,
  sy: number,
  sz: number,
  ox = 320,
  oy = 260
) {
  const hx = sx / 2;
  const hy = sy / 2;
  const topZ = cz + sz;

  const p000 = iso(cx - hx, cy - hy, cz, ox, oy);
  const p100 = iso(cx + hx, cy - hy, cz, ox, oy);
  const p110 = iso(cx + hx, cy + hy, cz, ox, oy);
  const p010 = iso(cx - hx, cy + hy, cz, ox, oy);

  const p001 = iso(cx - hx, cy - hy, topZ, ox, oy);
  const p101 = iso(cx + hx, cy - hy, topZ, ox, oy);
  const p111 = iso(cx + hx, cy + hy, topZ, ox, oy);
  const p011 = iso(cx - hx, cy + hy, topZ, ox, oy);

  const topFace = isoPoints([p001, p101, p111, p011]);
  const rightFace = isoPoints([p101, p111, p110, p100]);
  const leftFace = isoPoints([p011, p111, p110, p010]);
  const hullPolygon = isoPoints([p001, p101, p100, p110, p010, p011]);

  const edges = [
    `M ${p001[0]} ${p001[1]} L ${p101[0]} ${p101[1]} L ${p111[0]} ${p111[1]} L ${p011[0]} ${p011[1]} Z`,
    `M ${p101[0]} ${p101[1]} L ${p100[0]} ${p100[1]} L ${p110[0]} ${p110[1]} L ${p010[0]} ${p010[1]} L ${p011[0]} ${p011[1]}`,
    `M ${p111[0]} ${p111[1]} L ${p110[0]} ${p110[1]}`
  ];

  return {
    topFace,
    rightFace,
    leftFace,
    hullPolygon,
    edges,
    corners: { p000, p100, p110, p010, p001, p101, p111, p011 }
  };
}

export function useDrawOnView(immediate = false) {
  const ref = useRef<SVGSVGElement | null>(null);
  const reducedMotion = Boolean(useReducedMotion());
  const [drawn, setDrawn] = useState(immediate || reducedMotion);

  useEffect(() => {
    if (immediate || reducedMotion) {
      setDrawn(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setDrawn(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { threshold: 0.02, rootMargin: '140px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [immediate, reducedMotion]);

  return { ref, drawn, reducedMotion };
}

interface DrawPathProps {
  d: string;
  drawn: boolean;
  reducedMotion: boolean;
  staggerIdx?: number;
  stroke: string;
  strokeDasharray?: string;
}

export const DrawPath: React.FC<DrawPathProps> = ({
  d,
  drawn,
  reducedMotion,
  staggerIdx = 0,
  stroke,
  strokeDasharray
}) => {
  if (strokeDasharray) {
    return (
      <path
        d={d}
        stroke={stroke}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        strokeDasharray={strokeDasharray}
        style={{
          opacity: drawn ? 1 : 0,
          transition: reducedMotion
            ? 'none'
            : `opacity 600ms ease-out ${staggerIdx * 60}ms`
        }}
      />
    );
  }

  return (
    <path
      d={d}
      pathLength={1}
      stroke={stroke}
      strokeWidth={1}
      vectorEffect="non-scaling-stroke"
      strokeDasharray={1}
      strokeDashoffset={drawn ? 0 : 1}
      style={{
        transition: reducedMotion
          ? 'none'
          : `stroke-dashoffset 900ms cubic-bezier(0.16, 1, 0.3, 1) ${staggerIdx * 60}ms`
      }}
    />
  );
};

interface DrawingFrameProps {
  caption: string;
  theme?: 'light' | 'dark';
  surfaceBg?: string;
  className?: string;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  children: (ctx: {
    baseStroke: string;
    amberStroke: string;
    occludeFill: string;
  }) => React.ReactNode;
}

export const DrawingFrame: React.FC<DrawingFrameProps> = ({
  caption,
  theme = 'light',
  surfaceBg,
  className = '',
  svgRef,
  children
}) => {
  const patternId = useId().replace(/:/g, '');
  const baseStroke =
    theme === 'light' ? 'rgba(17, 19, 21, 0.78)' : 'rgba(244, 240, 231, 0.78)';
  const gridDotColor = theme === 'light' ? '#111315' : '#F4F0E7';
  const occludeFill = surfaceBg || (theme === 'light' ? '#F4F0E7' : '#111315');
  const amberStroke = '#F0A928';
  const captionColor = theme === 'light' ? 'text-[#5E605C]' : 'text-[#A6A7A3]';

  return (
    <figure className={`w-full ${className}`}>
      <svg
        ref={svgRef as React.RefObject<SVGSVGElement>}
        viewBox={DRAWING_VIEWBOX}
        fill="none"
        className="w-full h-auto aspect-[4/3] block overflow-visible select-none"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={`dot-grid-${patternId}`}
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r="0.65" fill={gridDotColor} fillOpacity="0.08" />
          </pattern>
        </defs>

        {/* Faint 8px dot-grid construction layer at 8% opacity */}
        <rect x="24" y="24" width="592" height="432" fill={`url(#dot-grid-${patternId})`} />

        {/* Registration (+) ticks at the four corners */}
        <g stroke={baseStroke} strokeOpacity="0.45" strokeWidth={1}>
          <path d="M 18 24 H 30 M 24 18 V 30" vectorEffect="non-scaling-stroke" />
          <path d="M 610 24 H 622 M 616 18 V 30" vectorEffect="non-scaling-stroke" />
          <path d="M 18 456 H 30 M 24 450 V 462" vectorEffect="non-scaling-stroke" />
          <path d="M 610 456 H 622 M 616 450 V 462" vectorEffect="non-scaling-stroke" />
        </g>

        {children({ baseStroke, amberStroke, occludeFill })}
      </svg>

      <figcaption
        className={`mt-2 font-mono text-[11px] uppercase tracking-[0.14em] ${captionColor}`}
      >
        {caption}
      </figcaption>
    </figure>
  );
};
