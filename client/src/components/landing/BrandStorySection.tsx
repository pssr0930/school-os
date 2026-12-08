import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const FRAGMENTS = [
  { label: 'Admissions', code: '01', x: -58, y: -36, rot: -11 },
  { label: 'Attendance', code: '02', x: 64, y: -44, rot: 9 },
  { label: 'Fee Ledgers', code: '03', x: -72, y: 24, rot: 8 },
  { label: 'Payments', code: '04', x: 56, y: 38, rot: -12 },
  { label: 'Staff Access', code: '05', x: -34, y: 58, rot: 6 },
  { label: 'Analytics', code: '06', x: 42, y: -12, rot: -7 }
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
          '.story-reveal',
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 78%',
              once: true
            }
          }
        );

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: '.story-canvas',
            start: 'top 82%',
            end: 'center 42%',
            scrub: 0.9
          }
        });

        tl.fromTo(
          '.story-node',
          {
            x: (index: number) => FRAGMENTS[index]?.x || 0,
            y: (index: number) => FRAGMENTS[index]?.y || 0,
            rotation: (index: number) => FRAGMENTS[index]?.rot || 0,
            opacity: 0.45
          },
          {
            x: 0,
            y: 0,
            rotation: 0,
            opacity: 1,
            stagger: 0.05,
            ease: 'power2.out'
          }
        ).fromTo(
          '.story-connector',
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, stagger: 0.06, ease: 'power2.out' },
          '<0.15'
        );
      }, el);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="platform"
      ref={sectionRef}
      className="relative border-b border-[#303438] bg-[#191C1F] py-24 lg:py-36 text-[#F4F0E7]"
    >
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-center">
          {/* Narrative Copy */}
          <div className="lg:col-span-5 space-y-6">
            <p className="story-reveal text-xs font-semibold uppercase tracking-[0.22em] text-[#F0A928]">
              From Fragmented to Connected
            </p>
            <h2 className="story-reveal text-3xl font-semibold tracking-[-0.025em] text-[#F4F0E7] sm:text-5xl lg:leading-[1.08]">
              Every school operation, aligned in one architecture.
            </h2>
            <p className="story-reveal text-base leading-relaxed text-[#F4F0E7]/72">
              Most institutions operate across disconnected registers, spreadsheets, and ad-hoc
              messages. As your school grows, administrative friction multiplies.
            </p>
            <p className="story-reveal text-base leading-relaxed text-[#F4F0E7]/72">
              VIDYUT brings student records, daily attendance, fee structures, payment tracking, and
              staff permissions into a single coherent system — giving leadership clarity without
              complexity.
            </p>
          </div>

          {/* Scroll-Driven Geometric Convergence */}
          <div className="lg:col-span-7">
            <div className="story-canvas relative rounded-lg border border-[#303438] bg-[#111315] p-6 sm:p-10">
              <div className="mb-6 flex items-center justify-between border-b border-[#303438] pb-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F4F0E7]/60">
                  Operational Architecture
                </span>
                <span className="font-mono text-[11px] text-[#F0A928]">Unified Workspace</span>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {FRAGMENTS.map((item) => (
                  <div
                    key={item.code}
                    className="story-node relative rounded-md border border-[#303438] bg-[#191C1F] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-semibold text-[#F0A928]">
                        {item.code}
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#F0A928]" />
                    </div>
                    <p className="mt-5 text-sm font-medium text-[#F4F0E7]">{item.label}</p>
                    <div className="story-connector mt-3 h-px w-full origin-left bg-[#F0A928]/45" />
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#303438] pt-4 text-xs text-[#F4F0E7]/60">
                <span>Single institutional database</span>
                <span className="font-mono text-[#F4F0E7]/85">Admin + Staff Portals</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
