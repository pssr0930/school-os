import React from 'react';
import { motion } from 'framer-motion';

export type CapabilityId =
  | 'students'
  | 'attendance'
  | 'fees'
  | 'payments'
  | 'staff'
  | 'analytics';

interface CapabilityVisualProps {
  id: CapabilityId;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export const CapabilityVisual: React.FC<CapabilityVisualProps> = ({ id }) => {
  return (
    <div className="relative h-64 sm:h-72 w-full overflow-hidden rounded-lg border border-[#303438] bg-[#111315] p-6 flex items-center justify-center">
      {/* Subtle architectural grid backdrop */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        aria-hidden="true"
      >
        <defs>
          <pattern id={`grid-${id}`} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#303438" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${id})`} />
      </svg>

      {id === 'students' && (
        <svg viewBox="0 0 360 180" className="relative z-10 h-full w-full max-w-md" aria-hidden="true">
          {[0, 1, 2].map((row) => (
            <motion.g
              key={row}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: row * 0.08, ease: EASE }}
            >
              <rect
                x="28"
                y={22 + row * 48}
                width="304"
                height="34"
                rx="4"
                fill="#191C1F"
                stroke={row === 0 ? '#F0A928' : '#303438'}
                strokeWidth="1.2"
              />
              <circle cx="50" cy={39 + row * 48} r="7" fill={row === 0 ? '#F0A928' : '#303438'} />
              <rect x="70" y={33 + row * 48} width="96" height="4" rx="2" fill="#F4F0E7" opacity="0.85" />
              <rect x="70" y={42 + row * 48} width="58" height="3" rx="1.5" fill="#F4F0E7" opacity="0.35" />
              <rect x="258" y={34 + row * 48} width="54" height="10" rx="2" fill="#303438" />
            </motion.g>
          ))}
        </svg>
      )}

      {id === 'attendance' && (
        <svg viewBox="0 0 360 180" className="relative z-10 h-full w-full max-w-md" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, idx) => {
            const col = idx % 6;
            const row = Math.floor(idx / 6);
            const active = idx % 5 !== 0;
            return (
              <motion.rect
                key={idx}
                x={46 + col * 46}
                y={26 + row * 44}
                width="32"
                height="32"
                rx="4"
                fill={active ? '#191C1F' : '#111315'}
                stroke={active ? '#F0A928' : '#303438'}
                strokeWidth={active ? '1.3' : '1'}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, delay: idx * 0.025, ease: EASE }}
              />
            );
          })}
        </svg>
      )}

      {id === 'fees' && (
        <svg viewBox="0 0 360 180" className="relative z-10 h-full w-full max-w-md" aria-hidden="true">
          {[0, 1, 2].map((layer) => (
            <motion.g
              key={layer}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: layer * 0.1, ease: EASE }}
            >
              <rect
                x={44 + layer * 16}
                y={28 + layer * 38}
                width={272 - layer * 32}
                height="28"
                rx="4"
                fill="#191C1F"
                stroke={layer === 0 ? '#F0A928' : '#303438'}
                strokeWidth="1.2"
              />
              <rect
                x={58 + layer * 16}
                y={39 + layer * 38}
                width="80"
                height="5"
                rx="2"
                fill="#F4F0E7"
                opacity={0.9 - layer * 0.2}
              />
              <rect
                x={244 - layer * 16}
                y={39 + layer * 38}
                width="44"
                height="5"
                rx="2"
                fill="#F0A928"
                opacity={0.95 - layer * 0.2}
              />
            </motion.g>
          ))}
        </svg>
      )}

      {id === 'payments' && (
        <svg viewBox="0 0 360 180" className="relative z-10 h-full w-full max-w-md" aria-hidden="true">
          <motion.path
            d="M 48 132 L 122 92 L 210 106 L 312 44"
            fill="none"
            stroke="#F0A928"
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.7, ease: EASE }}
          />
          {[
            [48, 132],
            [122, 92],
            [210, 106],
            [312, 44]
          ].map(([cx, cy], idx) => (
            <motion.circle
              key={idx}
              cx={cx}
              cy={cy}
              r="6"
              fill="#111315"
              stroke="#F0A928"
              strokeWidth="2"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3, delay: 0.15 + idx * 0.1 }}
            />
          ))}
        </svg>
      )}

      {id === 'staff' && (
        <svg viewBox="0 0 360 180" className="relative z-10 h-full w-full max-w-md" aria-hidden="true">
          <motion.circle
            cx="180"
            cy="90"
            r="58"
            fill="none"
            stroke="#303438"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            initial={{ opacity: 0, rotate: -20 }}
            animate={{ opacity: 1, rotate: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          />
          <motion.circle
            cx="180"
            cy="90"
            r="26"
            fill="#191C1F"
            stroke="#F0A928"
            strokeWidth="1.6"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: EASE }}
          />
          {[
            [92, 44],
            [268, 44],
            [92, 136],
            [268, 136]
          ].map(([x, y], idx) => (
            <motion.g
              key={idx}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.12 + idx * 0.08 }}
            >
              <line x1="180" y1="90" x2={x} y2={y} stroke="#303438" strokeWidth="1.1" />
              <rect
                x={x - 14}
                y={y - 10}
                width="28"
                height="20"
                rx="3"
                fill="#191C1F"
                stroke="#F4F0E7"
                strokeOpacity="0.35"
              />
            </motion.g>
          ))}
        </svg>
      )}

      {id === 'analytics' && (
        <svg viewBox="0 0 360 180" className="relative z-10 h-full w-full max-w-md" aria-hidden="true">
          {[58, 96, 74, 124, 108, 138].map((height, idx) => (
            <motion.rect
              key={idx}
              x={54 + idx * 44}
              y={152 - height}
              width="24"
              height={height}
              rx="3"
              fill={idx === 5 ? '#F0A928' : '#191C1F'}
              stroke={idx === 5 ? '#F0A928' : '#303438'}
              strokeWidth="1.2"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              style={{ transformOrigin: 'bottom' }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE }}
            />
          ))}
        </svg>
      )}
    </div>
  );
};
