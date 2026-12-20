import React from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarCheck,
  CreditCard,
  IndianRupee,
  MessageSquare,
  UserCheck,
  Users,
  type LucideIcon
} from 'lucide-react';
import { SAAS_FEATURES } from '../../data/saasLandingContent';

const FEATURE_ICONS: Record<string, LucideIcon> = {
  'student-management': Users,
  'attendance-management': CalendarCheck,
  'fee-management': IndianRupee,
  'payment-tracking': CreditCard,
  'staff-management': UserCheck,
  'academic-class-management': BookOpen,
  'reports-records': BarChart3,
  'bulk-sms': MessageSquare
};

export const SaasFeaturesSection: React.FC = () => {
  return (
    <section
      id="features"
      aria-label="What is VIDYUT and implemented platform features"
      className="scroll-mt-[84px] bg-[#111315] text-[#F4F0E7] py-20 lg:py-28 border-t border-[#242A32]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-10">
        {/* Section Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D7BD83]">
              02 / What Is VIDYUT
            </p>
            <h2 className="mt-4 font-sora text-[clamp(2rem,3.6vw,3.1rem)] font-bold tracking-[-0.03em] leading-[1.06] text-[#F4F0E7]">
              Everything Your School Needs.{' '}
              <span className="text-[#F0A928]">In One Place.</span>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-[15.5px] leading-[1.7] text-[#A9AFB7]">
              VIDYUT is a school management platform that brings essential school operations into one
              organised digital system. It helps school administrators manage students, staff,
              attendance, fees, and everyday activities without switching between disconnected tools.
            </p>
          </div>
        </div>

        {/* Wide 2-Column Horizontal Capability Strips (Zero Square Brick Grids) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-5">
          {SAAS_FEATURES.map((feature) => {
            const Icon = FEATURE_ICONS[feature.id] || Users;

            return (
              <article
                key={feature.id}
                className="group flex items-start gap-4 sm:gap-5 rounded-2xl border border-[#242B34] bg-[#16191D] p-5 sm:p-6 transition-colors hover:border-[#D7BD83]/60 hover:bg-[#191D23]"
              >
                <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#2B3748] bg-[#14243A] text-[#F0A928] mt-0.5">
                  <Icon className="h-4.5 w-4.5" aria-hidden={true} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-sora text-lg font-semibold tracking-tight text-[#F4F0E7]">
                      {feature.title}
                    </h3>
                    <span className="font-mono text-[11px] tracking-[0.12em] text-[#D7BD83] shrink-0">
                      {feature.index}
                    </span>
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-[#B2B7BF]">
                    {feature.description}
                  </p>

                  <p className="mt-3 inline-flex items-center gap-2 font-mono text-[11px] text-[#D7BD83]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F0A928]" aria-hidden="true" />
                    <span>{feature.highlight}</span>
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
