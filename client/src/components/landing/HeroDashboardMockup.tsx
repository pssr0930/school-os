import React, { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { CheckCircle2, GraduationCap, IndianRupee, Users } from 'lucide-react';

interface HeroDashboardMockupProps {
  enableParallax?: boolean;
}

const ATTENDANCE_SAMPLE_ROWS = [
  { cls: 'Class 1 · Sec A', total: 38, present: 36, absent: 2 },
  { cls: 'Class 4 · Sec B', total: 42, present: 41, absent: 1 },
  { cls: 'Class 8 · Sec A', total: 40, present: 38, absent: 2 }
];

/**
 * Architectural, layered dashboard preview depicting Vidyut's verified
 * summary metrics: enrolment, today's cash/UPI breakdown, and class attendance.
 * Uses only illustrative layout matching GET /api/dashboard/summary & /attendance.
 */
export const HeroDashboardMockup: React.FC<HeroDashboardMockupProps> = ({
  enableParallax = true
}) => {
  const reducedMotion = Boolean(useReducedMotion());
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableParallax || reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 8, y: ny * -8 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      className="relative w-full"
      aria-label="Illustrative Vidyut school dashboard layout"
    >
      {/* Back depth card */}
      <div
        aria-hidden="true"
        style={
          enableParallax && !reducedMotion
            ? {
                transform: `translate3d(${-tilt.x * 0.6}px, ${-tilt.y * 0.6}px, 0)`,
                transition: 'transform 220ms ease-out'
              }
            : undefined
        }
        className="hidden sm:block absolute -inset-3 rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-surface-2)] opacity-75 -z-10"
      />

      {/* Primary UI Shell */}
      <div
        style={
          enableParallax && !reducedMotion
            ? {
                transform: `perspective(1100px) rotateY(${tilt.x * 0.35}deg) rotateX(${tilt.y * 0.35}deg)`,
                transition: 'transform 220ms ease-out'
              }
            : undefined
        }
        className="rounded-[2px] border border-[var(--mkt-border)] border-t-2 border-t-[#F0A928] bg-[var(--mkt-surface)] overflow-hidden"
      >
        {/* Mockup Top Chrome */}
        <div className="flex items-center justify-between border-b border-[var(--mkt-border)] bg-[var(--mkt-surface-2)] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#F0A928]" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mkt-text)]">
              ADMIN OVERVIEW · CODE: DEMO
            </span>
          </div>
          <span className="rounded-[2px] border border-[var(--mkt-border)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--mkt-muted)]">
            Live Structure
          </span>
        </div>

        {/* Summary Metric Row (Enrolment + Collections) */}
        <div className="p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-bg)] p-3.5">
              <div className="flex items-center justify-between gap-2 text-[var(--mkt-muted)]">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] whitespace-nowrap">
                  Students
                </span>
                <GraduationCap className="h-3.5 w-3.5 text-[#F0A928] shrink-0" aria-hidden="true" />
              </div>
              <p className="mt-2 font-sora text-base sm:text-[17px] font-semibold tracking-tight text-[var(--mkt-text)] whitespace-nowrap">
                Enrolled Roster
              </p>
              <p className="mt-1 text-[11px] text-[var(--mkt-muted)] truncate">
                Linked to fee ledgers
              </p>
            </div>

            <div className="rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-bg)] p-3.5">
              <div className="flex items-center justify-between gap-2 text-[var(--mkt-muted)]">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] whitespace-nowrap">
                  Faculty
                </span>
                <Users className="h-3.5 w-3.5 text-[#0EA5E9] shrink-0" aria-hidden="true" />
              </div>
              <p className="mt-2 font-sora text-base sm:text-[17px] font-semibold tracking-tight text-[var(--mkt-text)] whitespace-nowrap">
                Scoped Staff
              </p>
              <p className="mt-1 text-[11px] text-[var(--mkt-muted)] truncate">
                15 permission keys
              </p>
            </div>

            <div className="rounded-[2px] border border-[#F0A928]/45 bg-[var(--mkt-bg)] p-3.5">
              <div className="flex items-center justify-between gap-2 text-[var(--mkt-muted)]">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] whitespace-nowrap">
                  Collections
                </span>
                <IndianRupee className="h-3.5 w-3.5 text-[var(--sem-success-text)] shrink-0" aria-hidden="true" />
              </div>
              <p className="mt-2 font-sora text-base sm:text-[17px] font-semibold tracking-tight text-[var(--mkt-text)] whitespace-nowrap">
                Cash &amp; UPI
              </p>
              <p className="mt-1 text-[11px] text-[var(--mkt-muted)] truncate">
                Auto receipts &amp; SMS
              </p>
            </div>
          </div>

          {/* Class-wise Attendance Preview Table */}
          <div className="rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-bg)] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--mkt-border)] px-3.5 py-2.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--mkt-text)]">
                Class-Wise Daily Attendance
              </span>
                <span className="inline-flex items-center gap-1 rounded-[2px] bg-[var(--sem-success-soft)] px-2 py-0.5 font-mono text-[10px] text-[var(--sem-success-text)]">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                <span>SMS Cutoff Ready</span>
              </span>
            </div>

            <div className="divide-y divide-[var(--mkt-border)]">
              {ATTENDANCE_SAMPLE_ROWS.map((row) => (
                <div
                  key={row.cls}
                  className="grid grid-cols-12 items-center px-3.5 py-2.5 text-xs"
                >
                  <span className="col-span-5 font-medium text-[var(--mkt-text)]">
                    {row.cls}
                  </span>
                  <div className="col-span-4">
                    <div className="h-1.5 w-full rounded-full bg-[var(--mkt-surface-2)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#F0A928]"
                        style={{ width: `${Math.round((row.present / row.total) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <span className="col-span-3 text-right font-mono text-[11px] text-[var(--mkt-muted)]">
                    {row.present}/{row.total} · {row.absent} abs
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Layered floating receipt confirmation chip */}
          <div
            style={
              enableParallax && !reducedMotion
                ? {
                    transform: `translate3d(${tilt.x * 0.8}px, ${tilt.y * 0.8}px, 0)`,
                    transition: 'transform 220ms ease-out'
                  }
                : undefined
            }
            className="flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[var(--mkt-border)] bg-[var(--mkt-surface-2)] px-3.5 py-2.5 text-xs"
          >
            <span className="font-mono text-[11px] text-[var(--mkt-text)]">
              Receipt <strong className="text-[var(--mkt-amber-text)]">REC-00001</strong> · Dual-copy A4 PDF
            </span>
            <span className="rounded-[2px] bg-[var(--sem-info-soft)] px-2 py-0.5 font-mono text-[10px] text-[var(--sem-info-text)]">
              Idempotency Guarded
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
