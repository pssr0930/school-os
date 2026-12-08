import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const PILLARS = [
  { code: '01', title: 'Single Source of Truth', detail: 'Student, class, attendance, and fee records live in one institutional database.' },
  { code: '02', title: 'Role-Defined Portals', detail: 'Dedicated workspaces for School Administrators and Teachers without overlap.' },
  { code: '03', title: 'Calm Daily Execution', detail: 'Every workflow is stripped down to essential actions—zero administrative clutter.' },
  { code: '04', title: 'Built for Continuity', detail: 'Academic years, fee ledgers, and attendance history remain structured year after year.' }
];

const NODES = [
  { code: '01', label: 'Admissions', x: -46, y: -28, rot: -8 },
  { code: '02', label: 'Attendance', x: 52, y: -32, rot: 7 },
  { code: '03', label: 'Fee Structure', x: -54, y: 22, rot: 6 },
  { code: '04', label: 'Payments', x: 48, y: 30, rot: -9 },
  { code: '05', label: 'Staff Roles', x: -24, y: 40, rot: 5 },
  { code: '06', label: 'Analytics', x: 30, y: -14, rot: -5 }
];

export const BrandStorySection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          '.philosophy-reveal',
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.05,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              once: true
            }
          }
        );

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: '.philosophy-matrix',
            start: 'top 84%',
            end: 'center 45%',
            scrub: 0.8
          }
        });

        tl.fromTo(
          '.philosophy-node',
          {
            x: (i: number) => NODES[i]?.x || 0,
            y: (i: number) => NODES[i]?.y || 0,
            rotation: (i: number) => NODES[i]?.rot || 0,
            opacity: 0.4
          },
          {
            x: 0,
            y: 0,
            rotation: 0,
            opacity: 1,
            stagger: 0.05,
            ease: 'power2.out'
          }
        );
      }, el);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="philosophy"
      ref={sectionRef}
      className="border-b border-[#34383A] bg-[#111315] py-24 lg:py-36 text-[#F4F0E7]"
    >
      <div className="mx-auto max-w-[1320px] px-6 lg:px-12">
        {/* Editorial Top Header */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 border-b border-[#34383A] pb-14">
          <div className="lg:col-span-7">
            <p className="philosophy-reveal font-mono text-[11px] uppercase tracking-[0.24em] text-[#F0A928]">
              02 / VIDYUT Philosophy
            </p>
            <h2 className="philosophy-reveal mt-5 font-display text-4xl font-semibold tracking-[-0.03em] text-[#F4F0E7] sm:text-5xl lg:text-6xl lg:leading-[1.04]">
              Simplicity is an
              <br />
              architectural decision.
            </h2>
          </div>

          <div className="lg:col-span-5 lg:self-end">
            <p className="philosophy-reveal text-base leading-relaxed text-[#A6A7A3]">
              Technology inside a school should never demand a dedicated IT department to operate.
              VIDYUT is engineered so principals, accountants, and teachers see only what matters
              to their daily work.
            </p>
          </div>
        </div>

        {/* Lower Split: 4 Editorial Principles + Scroll-Aligned Matrix */}
        <div className="mt-14 grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 divide-y divide-[#34383A] border-t border-b border-[#34383A]">
            {PILLARS.map((pillar) => (
              <div key={pillar.code} className="philosophy-reveal py-5 flex gap-5">
                <span className="font-mono text-xs text-[#F0A928] pt-0.5">{pillar.code}</span>
                <div>
                  <h3 className="font-display text-base font-medium text-[#F4F0E7]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A6A7A3]">{pillar.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-7">
            <div className="philosophy-matrix border border-[#34383A] bg-[#191C1F] p-6 sm:p-10">
              <div className="mb-6 flex items-center justify-between border-b border-[#34383A] pb-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#A6A7A3]">
                  System Convergence
                </span>
                <span className="font-mono text-[11px] text-[#F0A928]">6 Core Modules</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 border-t border-l border-[#34383A]">
                {NODES.map((node) => (
                  <div
                    key={node.code}
                    className="philosophy-node border-r border-b border-[#34383A] bg-[#111315] p-5 sm:p-6"
                  >
                    <span className="font-mono text-[11px] text-[#F0A928]">{node.code}</span>
                    <p className="mt-6 font-display text-sm font-medium text-[#F4F0E7]">
                      {node.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
