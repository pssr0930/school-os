import React from 'react';
import { Lock, Shield } from 'lucide-react';
import { SAAS_TRUST_POINTS } from '../../data/saasLandingContent';

export const SaasTrustSection: React.FC = () => {
  return (
    <section
      id="data-separation"
      aria-label="Multi-school trust and data separation"
      className="bg-[#14243A] text-[#F4F0E7] py-20 lg:py-24 border-t border-[#22354F]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#D7BD83]">
              <Shield className="h-3.5 w-3.5 text-[#F0A928]" aria-hidden="true" />
              <span>07 / Trust &amp; Data Management</span>
            </div>
            <h2 className="mt-4 font-sora text-[clamp(1.9rem,3.4vw,2.85rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#F4F0E7]">
              Your School&apos;s Data. Organised and Separated.
            </h2>
            <p className="mt-4 text-[15.5px] leading-[1.7] text-[#CBD5E1]">
              Each institution gets its own school account and authorised access to its records.
              School administrators manage their own institution&apos;s information, while VIDYUT
              manages the central platform.
            </p>
          </div>

          {/* Wide Unified Rounded Panel with Horizontal Rows (Zero Square Boxes) */}
          <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-[#253B59] bg-[#0F1B2D] divide-y divide-[#1E314B]">
            {SAAS_TRUST_POINTS.map((point) => (
              <div key={point.title} className="flex items-start gap-4 p-5 sm:p-6">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#2B4364] bg-[#14243A] text-[#F0A928] mt-0.5">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-sora text-base font-semibold text-[#F4F0E7]">
                    {point.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#B7C4D6]">
                    {point.description}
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
