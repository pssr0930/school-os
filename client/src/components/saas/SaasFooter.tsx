import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { SAAS_CONTACT_INFO } from '../../data/saasLandingContent';

interface SaasFooterProps {
  onNavigate: (id: string) => void;
}

export const SaasFooter: React.FC<SaasFooterProps> = ({ onNavigate }) => {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const currentYear = new Date().getFullYear();

  return (
    <>
      <footer className="bg-[#090B0D] text-[#F4F0E7] border-t border-[#1F242C] py-14">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Brand Column */}
            <div className="lg:col-span-5 space-y-4">
              <img
                src="/vidyut-wordmark-white.png"
                alt="VIDYUT"
                width={556}
                height={132}
                className="h-6 w-auto object-contain"
              />
              <p className="font-sora text-base font-medium text-[#D7BD83]">
                {SAAS_CONTACT_INFO.tagline}
              </p>
              <p className="max-w-sm text-sm leading-relaxed text-[#949BA4]">
                A multi-school management platform uniting student admissions, attendance, fee
                structures, payment receipts, staff permissions, and parent SMS communication.
              </p>
              <div className="pt-2 text-xs text-[#A6ACB5] space-y-1">
                <p>Built by {SAAS_CONTACT_INFO.company}</p>
                <p>
                  Contact:{' '}
                  <a
                    href={`mailto:${SAAS_CONTACT_INFO.email}`}
                    className="text-[#F4F0E7] hover:text-[#F0A928] transition-colors"
                  >
                    {SAAS_CONTACT_INFO.email}
                  </a>
                </p>
              </div>
            </div>

            {/* Links Columns */}
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8E959E]">
                  Navigation
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li>
                    <button
                      type="button"
                      onClick={() => onNavigate('home')}
                      className="text-[#D4D8DE] hover:text-[#F0A928] transition-colors"
                    >
                      Home
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onNavigate('features')}
                      className="text-[#D4D8DE] hover:text-[#F0A928] transition-colors"
                    >
                      Features
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onNavigate('how-it-works')}
                      className="text-[#D4D8DE] hover:text-[#F0A928] transition-colors"
                    >
                      How It Works
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onNavigate('pricing')}
                      className="text-[#D4D8DE] hover:text-[#F0A928] transition-colors"
                    >
                      Pricing
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onNavigate('contact')}
                      className="text-[#D4D8DE] hover:text-[#F0A928] transition-colors"
                    >
                      Contact
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8E959E]">
                  Platform Access
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li>
                    <Link
                      to="/portal"
                      className="text-[#D4D8DE] hover:text-[#F0A928] transition-colors"
                    >
                      School Login
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/book-demo"
                      className="text-[#D4D8DE] hover:text-[#F0A928] transition-colors"
                    >
                      Dedicated Demo Page
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/overview"
                      className="text-[#D4D8DE] hover:text-[#F0A928] transition-colors"
                    >
                      Product Overview
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8E959E]">
                  Legal
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li>
                    <button
                      type="button"
                      onClick={() => setLegalModal('privacy')}
                      className="text-[#D4D8DE] hover:text-[#F0A928] transition-colors"
                    >
                      Privacy Policy
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setLegalModal('terms')}
                      className="text-[#D4D8DE] hover:text-[#F0A928] transition-colors"
                    >
                      Terms &amp; Conditions
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-[#1C2128] pt-6 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.1em] text-[#7D8590]">
            <span>
              &copy; {currentYear} VIDYUT · {SAAS_CONTACT_INFO.company}
            </span>
            <span>Schools, Made Simpler.</span>
          </div>
        </div>
      </footer>

      {/* Accessible Privacy Policy & Terms Dialog */}
      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={legalModal === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-xl rounded-2xl border border-[#2C333C] bg-[#16191D] p-6 sm:p-7 text-[#F4F0E7]">
            <div className="flex items-center justify-between border-b border-[#262D37] pb-4">
              <h2 className="font-sora text-xl font-bold">
                {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
              </h2>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close legal dialog"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#2C333C] text-[#A6ACB5] hover:text-[#F4F0E7]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {legalModal === 'privacy' ? (
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#B2B7BF]">
                <p>
                  VIDYUT collects only the contact information you submit when requesting a product
                  demonstration (school name, contact name, phone number, email, city, student
                  strength, and notes) so our onboarding team at PSSR Technologies can respond.
                </p>
                <p>
                  Within the VIDYUT application, each onboarded school maintains separate student,
                  staff, attendance, fee, payment, and SMS records accessible only to authorised
                  users belonging to that school account.
                </p>
                <p>
                  For data inquiries, contact{' '}
                  <a href={`mailto:${SAAS_CONTACT_INFO.email}`} className="text-[#F0A928] underline">
                    {SAAS_CONTACT_INFO.email}
                  </a>
                  .
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#B2B7BF]">
                <p>
                  VIDYUT is provided by PSSR Technologies as a school administration platform for
                  authorised school administrators, teachers, and office staff.
                </p>
                <p>
                  Pricing tiers listed on this website represent proposed per-student subscription
                  rates. Final onboarding scope, optional SMS usage, third-party gateway fees, and
                  custom setup requests are confirmed with each school prior to activation.
                </p>
                <p>
                  Questions regarding service terms may be directed to{' '}
                  <a href={`mailto:${SAAS_CONTACT_INFO.email}`} className="text-[#F0A928] underline">
                    {SAAS_CONTACT_INFO.email}
                  </a>
                  .
                </p>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="rounded-lg bg-[#F0A928] px-4 py-2 text-xs font-semibold text-[#111315]"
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
