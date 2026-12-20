import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { CINEMATIC_CONTACT, CINEMATIC_NAV_LINKS } from '../../data/cinematicContent';

interface CinematicFooterProps {
  onNavigate: (id: string) => void;
}

export const CinematicFooter: React.FC<CinematicFooterProps> = ({ onNavigate }) => {
  const [legalDoc, setLegalDoc] = useState<'privacy' | 'terms' | null>(null);
  const year = new Date().getFullYear();

  return (
    <>
      <footer className="bg-[#09090B] text-[#F5F3EF] border-t border-[#1E1E22] pt-16 pb-10 overflow-hidden">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-14 border-b border-[#1E1E22]">
            {/* Brand Column */}
            <div className="lg:col-span-5 space-y-4">
              <img
                src="/vidyut-wordmark-white.png"
                alt="VIDYUT"
                width={556}
                height={132}
                className="h-6 w-auto object-contain"
              />
              <p className="font-display text-lg font-medium text-[#D7BD83]">
                {CINEMATIC_CONTACT.tagline}
              </p>
              <p className="max-w-sm text-sm leading-relaxed text-[#A1A1AA]">
                School management infrastructure uniting student admissions, daily attendance,
                fee ledgers, dual-copy payment receipts, staff access, and parent SMS.
              </p>
              <div className="pt-2 space-y-1 text-xs text-[#A1A1AA]">
                <p>Built by {CINEMATIC_CONTACT.company}</p>
                <p>
                  Email:{' '}
                  <a
                    href={`mailto:${CINEMATIC_CONTACT.email}`}
                    className="text-[#F5F3EF] hover:text-[#FFB547] transition-colors"
                  >
                    {CINEMATIC_CONTACT.email}
                  </a>
                </p>
              </div>
            </div>

            {/* Links Columns */}
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#71717A]">
                  Product
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {CINEMATIC_NAV_LINKS.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onNavigate(item.id)}
                        className="text-[#E4E4E7] hover:text-[#FFB547] transition-colors"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#71717A]">
                  Access
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li>
                    <Link
                      to="/portal"
                      className="text-[#E4E4E7] hover:text-[#FFB547] transition-colors"
                    >
                      Login (School Portal)
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/book-demo"
                      className="text-[#E4E4E7] hover:text-[#FFB547] transition-colors"
                    >
                      Book a Demo Page
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/overview"
                      className="text-[#E4E4E7] hover:text-[#FFB547] transition-colors"
                    >
                      Clean Overview
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#71717A]">
                  Legal
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li>
                    <button
                      type="button"
                      onClick={() => setLegalDoc('privacy')}
                      className="text-[#E4E4E7] hover:text-[#FFB547] transition-colors"
                    >
                      Privacy Policy
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setLegalDoc('terms')}
                      className="text-[#E4E4E7] hover:text-[#FFB547] transition-colors"
                    >
                      Terms &amp; Conditions
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Oversized Closing Brand Statement */}
          <div className="pt-10 pb-4 select-none" aria-hidden="true">
            <p className="font-display font-bold tracking-[-0.05em] leading-[0.82] text-[clamp(4rem,16vw,13.5rem)] text-[#18181B] text-center">
              VIDYUT
            </p>
          </div>

          <div className="border-t border-[#1E1E22] pt-6 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#71717A]">
            <span>&copy; {year} VIDYUT · {CINEMATIC_CONTACT.company}</span>
            <span>Schools, Made Simpler.</span>
          </div>
        </div>
      </footer>

      {/* Privacy & Terms Dialog */}
      {legalDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={legalDoc === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4"
        >
          <div className="w-full max-w-xl border border-[#27272A] bg-[#111113] p-6 sm:p-8 text-[#F5F3EF]">
            <div className="flex items-center justify-between border-b border-[#27272A] pb-4">
              <h2 className="font-display text-xl font-bold">
                {legalDoc === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
              </h2>
              <button
                type="button"
                onClick={() => setLegalDoc(null)}
                aria-label="Close dialog"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#27272A] text-[#A1A1AA] hover:text-[#F5F3EF]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {legalDoc === 'privacy' ? (
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#A1A1AA]">
                <p>
                  VIDYUT collects only the contact details submitted through our demo and quote
                  request forms so {CINEMATIC_CONTACT.company} can follow up with your institution.
                </p>
                <p>
                  Within the application, school records (students, staff, attendance, fees,
                  payments, and SMS logs) remain separated per institution and restricted to
                  authorised accounts belonging to that school.
                </p>
                <p>
                  Contact{' '}
                  <a href={`mailto:${CINEMATIC_CONTACT.email}`} className="text-[#FFB547] underline">
                    {CINEMATIC_CONTACT.email}
                  </a>{' '}
                  for questions.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#A1A1AA]">
                <p>
                  VIDYUT is provided by {CINEMATIC_CONTACT.company} as a school administration web
                  platform for authorised administrators, teachers, and office staff.
                </p>
                <p>
                  Pricing quotes, SMS usage charges, onboarding support, and any custom feature
                  requirements are confirmed directly with each institution prior to activation.
                </p>
                <p>
                  Direct legal or onboarding enquiries to{' '}
                  <a href={`mailto:${CINEMATIC_CONTACT.email}`} className="text-[#FFB547] underline">
                    {CINEMATIC_CONTACT.email}
                  </a>
                  .
                </p>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalDoc(null)}
                className="rounded-[4px] bg-[#FFB547] px-4 py-2 text-xs font-semibold text-[#09090B]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
