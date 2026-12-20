import React from 'react';
import { Shield } from 'lucide-react';

const TRUST_GUARANTEES = [
  {
    index: '01',
    title: 'Institution-Specific Access',
    description:
      'Every onboarded school receives its own institution code and login portal. Staff and administrators sign in strictly to their school account.'
  },
  {
    index: '02',
    title: 'Role-Based Permissions',
    description:
      'Administrators configure access for teachers, clerks, and accountants using 15 permission keys—limiting who can view, edit, collect fees, or send SMS.'
  },
  {
    index: '03',
    title: 'Separation of School Records',
    description:
      'Each school’s students, attendance logs, fee structures, payment receipts, and SMS records are kept separated per institution.'
  },
  {
    index: '04',
    title: 'Controlled Administrative Access',
    description:
      'Accounts can be toggled active or inactive anytime, and staff credentials remain isolated from master school settings.'
  }
] as const;

export const TrustSecuritySection: React.FC = () => {
  return (
    <section
      id="trust"
      aria-label="Institutional trust and data separation"
      className="bg-[#F5F3EF] text-[#09090B] py-24 lg:py-32 border-t border-[#E4E0D6]"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Headline */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#8A5A00]">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              <span>07 / Trust &amp; Data Control</span>
            </div>
            <h2 className="mt-5 font-display text-[clamp(2.4rem,4.5vw,3.9rem)] font-bold tracking-[-0.035em] leading-[1.0] text-[#09090B]">
              <span className="block">Your school.</span>
              <span className="block">Your data.</span>
              <span className="block text-[#8A5A00] mt-1">Your control.</span>
            </h2>
            <p className="mt-6 text-base sm:text-lg leading-[1.68] text-[#52525B] max-w-[44ch]">
              VIDYUT keeps institutional records organised and separated by school—using clear
              access controls that school owners can understand without technical guesswork.
            </p>
          </div>

          {/* Right Editorial List (No Generic Card Grid) */}
          <div className="lg:col-span-7 border-t border-[#D8D2C5]">
            {TRUST_GUARANTEES.map((item) => (
              <div
                key={item.index}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 border-b border-[#D8D2C5] py-7"
              >
                <div className="sm:col-span-2">
                  <span className="font-mono text-xs font-semibold tracking-[0.14em] text-[#8A5A00]">
                    {item.index}
                  </span>
                </div>
                <div className="sm:col-span-10">
                  <h3 className="font-display text-xl font-bold tracking-tight text-[#09090B]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#52525B]">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
