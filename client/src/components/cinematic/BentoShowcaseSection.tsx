import React from 'react';

export const BentoShowcaseSection: React.FC = () => {
  return (
    <section
      id="features"
      aria-label="Core VIDYUT features in asymmetric editorial layout"
      className="scroll-mt-[72px] bg-[#09090B] text-[#F5F3EF] py-24 lg:py-32 border-t border-[#1E1E22]"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-[#27272A]">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D7BD83]">
              04 / Feature Highlights
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.2rem,4vw,3.5rem)] font-bold tracking-[-0.035em] leading-[1.04] text-[#F5F3EF]">
              Built for clarity across every department.
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-base text-[#A1A1AA]">
            Illustrative demonstration data shown below—every capability reflects real workflows
            inside VIDYUT.
          </p>
        </div>

        {/* Asymmetric Editorial Bento Composition (Zero Uniform Square Grid) */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-px bg-[#27272A] border border-[#27272A]">
          {/* Feature 1 (Wide 7 cols): Every student. Every detail. */}
          <article className="lg:col-span-7 bg-[#111113] p-8 sm:p-10 flex flex-col justify-between gap-8">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FFB547]">
                01 · Student Directory
              </span>
              <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F3EF]">
                Every student. Every detail.
              </h3>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#A1A1AA] max-w-[52ch]">
                Admission creates the student profile, sequential registration ID, parent mobile
                links, and initial class fee ledger together. Filter by grade, promote classes in
                bulk, or archive outgoing records cleanly.
              </p>
            </div>

            {/* Fictional Dossier Visual */}
            <div className="border border-[#27272A] bg-[#09090B] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E1E22] pb-3 font-mono text-[11px]">
                <span className="text-[#FFB547]">DEMO STUDENT DOSSIER</span>
                <span className="text-[#A1A1AA]">REG-0104 · CLASS 6 · SEC A</span>
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="font-mono text-[10px] text-[#71717A] uppercase">Student Name</p>
                  <p className="mt-1 font-semibold text-[#F5F3EF]">Aarav Sharma (Demo)</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] text-[#71717A] uppercase">Guardian Link</p>
                  <p className="mt-1 font-medium text-[#E4E4E7]">Raghav Sharma · Parent</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] text-[#71717A] uppercase">Academic Action</p>
                  <p className="mt-1 font-medium text-[#D7BD83]">Cohort Promotion Ready</p>
                </div>
              </div>
            </div>
          </article>

          {/* Feature 2 (Narrow 5 cols): Attendance without the paperwork. */}
          <article className="lg:col-span-5 bg-[#09090B] p-8 sm:p-10 flex flex-col justify-between gap-8">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FFB547]">
                02 · Attendance &amp; SMS
              </span>
              <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F3EF]">
                Attendance without the paperwork.
              </h3>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
                Mark Present, Absent, or Late by class and section in bulk, then notify parents of
                absences by SMS directly from the roll-call screen.
              </p>
            </div>

            <div className="border border-[#27272A] bg-[#111113] p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#D7BD83]">CLASS 4 · SEC B</span>
                <span className="text-[#A1A1AA]">MARKED TODAY</span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-[11px] text-center">
                <div className="border border-[#27272A] bg-[#09090B] py-2.5 text-[#F5F3EF]">
                  PRESENT
                </div>
                <div className="border border-[#FFB547]/60 bg-[#FFB547]/10 py-2.5 text-[#FFB547]">
                  ABSENT → SMS
                </div>
                <div className="border border-[#27272A] bg-[#09090B] py-2.5 text-[#A1A1AA]">
                  LATE
                </div>
              </div>
            </div>
          </article>

          {/* Feature 3 (5 cols): Fee management, finally simplified. */}
          <article className="lg:col-span-5 bg-[#09090B] p-8 sm:p-10 flex flex-col justify-between gap-8">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FFB547]">
                03 · Fee Structures
              </span>
              <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F3EF]">
                Fee management, finally simplified.
              </h3>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
                Define 7 configurable class fee heads, track previous-year dues, and apply
                reason-logged concessions without manual spreadsheet calculations.
              </p>
            </div>

            <div className="border border-[#27272A] bg-[#111113] divide-y divide-[#1E1E22] font-mono text-xs">
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-[#A1A1AA]">Class Package (7 Heads)</span>
                <span className="text-[#F5F3EF]">Auto-Synced</span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-[#A1A1AA]">Approved Concession</span>
                <span className="text-[#D7BD83]">Reason Logged</span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-[#A1A1AA]">Pending Defaulter List</span>
                <span className="text-[#FFB547]">Updated Live</span>
              </div>
            </div>
          </article>

          {/* Feature 4 (7 cols): Payments that stay organized. */}
          <article className="lg:col-span-7 bg-[#111113] p-8 sm:p-10 flex flex-col justify-between gap-8">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FFB547]">
                04 · Receipts &amp; Payments
              </span>
              <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F3EF]">
                Payments that stay organized.
              </h3>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#A1A1AA] max-w-[52ch]">
                Log Cash, UPI, Cheque, and Bank Transfer payments once with idempotency protection,
                generate numbered dual-copy A4 PDF receipts, and trigger instant SMS confirmation.
              </p>
            </div>

            {/* Dual-Copy Receipt Architectural Fragment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="border border-[#27272A] bg-[#09090B] p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#D7BD83]">
                  School Copy · REC-00042
                </p>
                <p className="mt-2 text-xs text-[#A1A1AA]">
                  Counter mode recorded with transaction reference &amp; staff audit user.
                </p>
              </div>
              <div className="border border-[#FFB547]/50 bg-[#09090B] p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#FFB547]">
                  Parent Copy · REC-00042
                </p>
                <p className="mt-2 text-xs text-[#E4E4E7]">
                  Formatted A4 receipt print + parent SMS confirmation status &amp; retry.
                </p>
              </div>
            </div>
          </article>

          {/* Feature 5 (Full 12-col Horizontal Span): Your school's information, connected. */}
          <article className="lg:col-span-12 bg-[#141418] p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FFB547]">
                05 · Connected Ecosystem
              </span>
              <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F3EF]">
                Your school&apos;s information, connected.
              </h3>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
                15 granular role permissions, multi-school isolation by institution code, and live
                principal dashboards ensure every staff member sees exactly what their desk needs.
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-2.5 font-mono text-[11px]">
              {[
                'students.view',
                'students.manage',
                'attendance.mark',
                'fees.view',
                'fees.manage',
                'payments.record',
                'staff.view',
                'staff.manage',
                'sms.send'
              ].map((perm) => (
                <div
                  key={perm}
                  className="border border-[#27272A] bg-[#09090B] px-3 py-2 text-[#D7BD83]"
                >
                  {perm}
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
