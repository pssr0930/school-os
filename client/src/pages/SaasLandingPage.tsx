import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Mail,
  MapPin,
  Menu,
  X
} from 'lucide-react';
import api from '../services/api';
import { HeroCanvas3D } from '../components/landing/HeroCanvas3D';
import { BrandStorySection } from '../components/landing/BrandStorySection';
import { CapabilityId, CapabilityVisual } from '../components/landing/CapabilityVisual';
import { DemoMultiStepForm } from '../components/landing/DemoMultiStepForm';
import { MagneticButton } from '../components/landing/MagneticButton';

interface PublicSchool {
  id: string;
  name: string;
  schoolCode: string;
  city?: string;
  state?: string;
  logoUrl?: string;
}

interface CapabilityItem {
  id: CapabilityId;
  code: string;
  label: string;
  heading: string;
  description: string;
  details: string[];
}

const CAPABILITIES: CapabilityItem[] = [
  {
    id: 'students',
    code: '01',
    label: 'Students',
    heading: 'Structured Student Directory & Admissions',
    description:
      'Maintain complete admission profiles, class and section assignments, and guardian contact records in a unified institutional directory.',
    details: [
      'Centralised student records searchable by name, admission ID, or class',
      'Direct mapping between student profiles, attendance, and fee ledgers',
      'Clean editing and archive workflows for administrative staff'
    ]
  },
  {
    id: 'attendance',
    code: '02',
    label: 'Attendance',
    heading: 'Daily Class Attendance & Parent Alerts',
    description:
      'Teachers record class-wise attendance in seconds while school leadership gains immediate visibility into daily presence and absence logs.',
    details: [
      'Fast class and section daily attendance marking for teachers and admins',
      'Optional automated SMS notifications to parents when a student is absent',
      'Historical attendance records organised for administrative review'
    ]
  },
  {
    id: 'fees',
    code: '03',
    label: 'Fees',
    heading: 'Academic-Year Fee Structures',
    description:
      'Define clear class-wise fee schedules and charge heads for each academic year without maintaining manual spreadsheet tables.',
    details: [
      'Configurable fee structures mapped to classes and academic terms',
      'Consistent fee calculation across student enrolments',
      'Transparent fee breakdowns for office and accounts teams'
    ]
  },
  {
    id: 'payments',
    code: '04',
    label: 'Payments',
    heading: 'Precision Payment Tracking & Receipts',
    description:
      'Record fee collections, monitor pending balances by student or class, and generate clean receipts with transaction references.',
    details: [
      'Real-time pending balance updates as payments are recorded',
      'Printable receipts for parents and institutional accounting',
      'Clear visibility into paid, partial, and pending fee accounts'
    ]
  },
  {
    id: 'staff',
    code: '05',
    label: 'Staff',
    heading: 'Role-Based Staff Portal & Permissions',
    description:
      'Provide teachers and administrative staff with dedicated portal logins governed by granular module permissions.',
    details: [
      'Separate Staff Portal experience focused on daily classroom tasks',
      'Granular permissions per staff account controlled by school leadership',
      'Centralised staff directory with active and inactive account controls'
    ]
  },
  {
    id: 'analytics',
    code: '06',
    label: 'Analytics',
    heading: 'Operational Overview & Institutional Clarity',
    description:
      'Review live enrolment totals, daily attendance summaries, and fee collection progress from a single executive command view.',
    details: [
      'Real-time operational metrics across students, staff, and fee ledgers',
      'Immediate visibility into attendance and collection trends',
      'Structured institutional reporting ready for leadership reviews'
    ]
  }
];

const CONNECTED_FLOW = [
  {
    step: '01',
    title: 'Admission Record Created',
    summary: 'Student profile, class, and guardian contacts are entered once.',
    connectsTo: 'Automatically links to class rosters and fee schedules.'
  },
  {
    step: '02',
    title: 'Daily Attendance Marked',
    summary: 'Teachers mark class presence directly inside the Staff Portal.',
    connectsTo: 'Updates leadership summaries and triggers optional parent SMS alerts.'
  },
  {
    step: '03',
    title: 'Fees & Payments Recorded',
    summary: 'Accounts staff log payments against the student’s active fee structure.',
    connectsTo: 'Balances recalculate immediately with printable receipts.'
  },
  {
    step: '04',
    title: 'Leadership Oversight',
    summary: 'Principals review enrolment, attendance, and collections in real time.',
    connectsTo: 'Every office desk and classroom operates from one shared truth.'
  }
];

const EASE = [0.22, 1, 0.36, 1] as const;

export const SaasLandingPage: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState<'problem' | 'philosophy' | 'capabilities' | 'why' | 'demo'>('philosophy');
  const [platformMenuOpen, setPlatformMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCapability, setSelectedCapability] = useState<CapabilityId>('students');
  const [activeFlowIndex, setActiveFlowIndex] = useState<number>(0);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  const [publicSchools, setPublicSchools] = useState<PublicSchool[]>([]);
  const [schoolsLoaded, setSchoolsLoaded] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const sections: Array<{
        id: string;
        key: 'problem' | 'philosophy' | 'capabilities' | 'why' | 'demo';
      }> = [
        { id: 'problem', key: 'problem' },
        { id: 'philosophy', key: 'philosophy' },
        { id: 'capabilities', key: 'capabilities' },
        { id: 'why-vidyut', key: 'why' },
        { id: 'demo', key: 'demo' }
      ];
      const offset = window.scrollY + 180;
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(sections[i].id);
        if (el && el.offsetTop <= offset) {
          setActiveNav(sections[i].key);
          break;
        }
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPlatformMenuOpen(false);
        setMobileMenuOpen(false);
        setLegalModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    let mounted = true;
    api
      .get('/schools/public-list')
      .then((res) => {
        if (!mounted) return;
        setPublicSchools(Array.isArray(res.data?.data) ? res.data.data : []);
      })
      .catch(() => {
        if (mounted) setPublicSchools([]);
      })
      .finally(() => {
        if (mounted) setSchoolsLoaded(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    setPlatformMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCapabilityKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedCapability(CAPABILITIES[(index + 1) % CAPABILITIES.length].id);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedCapability(
        CAPABILITIES[(index - 1 + CAPABILITIES.length) % CAPABILITIES.length].id
      );
    }
  };

  const activeCapability =
    CAPABILITIES.find((c) => c.id === selectedCapability) || CAPABILITIES[0];

  return (
    <div className="min-h-screen bg-[#111315] text-[#F4F0E7] font-sans antialiased selection:bg-[#F0A928] selection:text-[#111315]">
      {/* NAVIGATION */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#111315]/95 border-b border-[#34383A] backdrop-blur-md'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between px-6 lg:px-12">
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
            aria-label="VIDYUT Home"
          >
            <img
              src="/vidyut-wordmark-white.png"
              alt="VIDYUT"
              className="h-6 w-auto object-contain"
            />
          </a>

          <nav className="hidden lg:flex items-center gap-8" aria-label="Primary navigation">
            <div
              className="relative"
              onMouseEnter={() => setPlatformMenuOpen(true)}
              onMouseLeave={() => setPlatformMenuOpen(false)}
            >
              <button
                type="button"
                aria-expanded={platformMenuOpen}
                onClick={() => scrollTo('philosophy')}
                onFocus={() => setPlatformMenuOpen(true)}
                className={`relative inline-flex items-center gap-1 py-1 text-xs font-medium uppercase tracking-[0.14em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928] ${
                  activeNav === 'philosophy' || activeNav === 'problem'
                    ? 'text-[#F4F0E7]'
                    : 'text-[#A6A7A3] hover:text-[#F4F0E7]'
                }`}
              >
                <span>Platform</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    platformMenuOpen ? 'rotate-180 text-[#F0A928]' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {platformMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.18, ease: EASE }}
                    className="absolute left-0 top-full pt-3 w-[320px]"
                  >
                    <div className="border border-[#34383A] bg-[#191C1F] p-2 shadow-2xl">
                      <button
                        type="button"
                        onClick={() => scrollTo('problem')}
                        className="w-full p-3 text-left transition-colors hover:bg-[#111315]"
                      >
                        <p className="font-display text-xs font-medium text-[#F4F0E7]">
                          01 · The Administrative Problem
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#A6A7A3]">
                          Why manual school operations break down at scale.
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollTo('philosophy')}
                        className="w-full p-3 text-left transition-colors hover:bg-[#111315]"
                      >
                        <p className="font-display text-xs font-medium text-[#F4F0E7]">
                          02 · VIDYUT Philosophy
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#A6A7A3]">
                          Connected architecture designed for clarity.
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollTo('experience')}
                        className="w-full p-3 text-left transition-colors hover:bg-[#111315]"
                      >
                        <p className="font-display text-xs font-medium text-[#F0A928]">
                          04 · Connected Operations Flow
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#A6A7A3]">
                          How admissions, attendance, and fees connect.
                        </p>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {(
              [
                { label: 'Capabilities', id: 'capabilities', key: 'capabilities' },
                { label: 'Why VIDYUT', id: 'why-vidyut', key: 'why' },
                { label: 'Contact', id: 'demo', key: 'demo' }
              ] as const
            ).map((item) => {
              const isActive = activeNav === item.key;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollTo(item.id)}
                  className={`relative py-1 text-xs font-medium uppercase tracking-[0.14em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928] ${
                    isActive ? 'text-[#F4F0E7]' : 'text-[#A6A7A3] hover:text-[#F4F0E7]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="vidyut-nav-underline"
                      className="absolute inset-x-0 -bottom-1 h-[2px] bg-[#F0A928]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-5">
            <Link
              to="/portal"
              className="whitespace-nowrap text-xs font-medium uppercase tracking-[0.14em] text-[#F4F0E7]/85 transition-colors hover:text-[#F0A928] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928] px-1 py-1"
            >
              School Login
            </Link>
            <MagneticButton
              type="button"
              onClick={() => scrollTo('demo')}
              className="inline-flex h-9 shrink-0 whitespace-nowrap items-center bg-[#F0A928] px-4 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111315] transition-colors hover:bg-[#f4b747] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928]"
            >
              <span>Book a Demo</span>
            </MagneticButton>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 text-[#F4F0E7] hover:bg-[#191C1F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: EASE }}
              className="lg:hidden overflow-hidden border-b border-[#34383A] bg-[#111315] px-6 pb-6 pt-3"
            >
              <nav className="flex flex-col space-y-3" aria-label="Mobile navigation">
                {[
                  { label: 'The Problem', id: 'problem' },
                  { label: 'Philosophy', id: 'philosophy' },
                  { label: 'Capabilities', id: 'capabilities' },
                  { label: 'Why VIDYUT', id: 'why-vidyut' },
                  { label: 'Contact', id: 'demo' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollTo(item.id)}
                    className="py-1.5 text-left text-xs font-medium uppercase tracking-[0.14em] text-[#A6A7A3] hover:text-[#F0A928]"
                  >
                    {item.label}
                  </button>
                ))}
                <div className="pt-3 border-t border-[#34383A] flex flex-col gap-2.5">
                  <Link
                    to="/portal"
                    className="inline-flex h-10 items-center justify-center border border-[#34383A] text-xs font-medium uppercase tracking-[0.14em] text-[#F4F0E7]"
                  >
                    School Login
                  </Link>
                  <button
                    type="button"
                    onClick={() => scrollTo('demo')}
                    className="inline-flex h-10 items-center justify-center bg-[#F0A928] font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#111315]"
                  >
                    Book a Demo
                  </button>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main>
        {/* 1. HERO — EDITORIAL ARCHITECTURAL COMPOSITION */}
        <section
          id="hero"
          className="relative flex min-h-[90vh] items-center border-b border-[#34383A] bg-[#111315] pt-24 pb-14 lg:pt-28 lg:pb-20"
        >
          <div className="mx-auto w-full max-w-[1320px] px-6 lg:px-12">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-8">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="flex items-center gap-3"
                >
                  <span className="h-px w-8 bg-[#F0A928]" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#F0A928]">
                    VIDYUT · Schools, Made Simpler.
                  </span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.08, ease: EASE }}
                  className="font-display text-5xl font-semibold tracking-[-0.04em] text-[#F4F0E7] sm:text-7xl lg:text-[84px] lg:leading-[0.96]"
                >
                  SCHOOLS.
                  <br />
                  <span className="text-[#F0A928]">MADE SIMPLER.</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.16, ease: EASE }}
                  className="max-w-xl text-lg leading-relaxed text-[#A6A7A3] sm:text-xl"
                >
                  One intelligent platform to bring the everyday operations of your school
                  together.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.24, ease: EASE }}
                  className="flex flex-wrap items-center gap-4 pt-2"
                >
                  <MagneticButton
                    type="button"
                    onClick={() => scrollTo('demo')}
                    className="inline-flex h-12 items-center gap-3 bg-[#F0A928] px-7 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#111315] transition-colors hover:bg-[#f4b747] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0A928]"
                  >
                    <span>BOOK A DEMO</span>
                    <ArrowRight className="h-4 w-4" />
                  </MagneticButton>

                  <button
                    type="button"
                    onClick={() => scrollTo('philosophy')}
                    className="inline-flex h-12 items-center gap-2 border border-[#34383A] bg-[#191C1F] px-7 font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#F4F0E7] transition-colors hover:border-[#F0A928] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928]"
                  >
                    <span>EXPLORE THE PLATFORM</span>
                  </button>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.85, delay: 0.14, ease: EASE }}
                className="lg:col-span-5"
              >
                <HeroCanvas3D />
              </motion.div>
            </div>

            <div className="mt-12 flex items-center justify-between border-t border-[#34383A] pt-6">
              <button
                type="button"
                onClick={() => scrollTo('problem')}
                className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#A6A7A3] transition-colors hover:text-[#F0A928]"
              >
                <ArrowDown className="h-3.5 w-3.5" />
                <span>Scroll to explore</span>
              </button>
              <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-[0.18em] text-[#A6A7A3]">
                Education Operations Architecture
              </span>
            </div>
          </div>
        </section>

        {/* 2. THE PROBLEM (Warm Ivory Full-Bleed Contrast) */}
        <section
          id="problem"
          className="border-b border-[#111315]/15 bg-[#F4F0E7] py-24 lg:py-36 text-[#111315]"
        >
          <div className="mx-auto max-w-[1320px] px-6 lg:px-12">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 pb-14 border-b border-[#111315]/15">
              <div className="lg:col-span-7">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9A6708]">
                  01 / The Problem
                </p>
                <h2 className="mt-5 font-display text-4xl font-semibold tracking-[-0.03em] text-[#111315] sm:text-5xl lg:text-6xl lg:leading-[1.04]">
                  Everyday school administration
                  <br />
                  should not require six tools.
                </h2>
              </div>
              <div className="lg:col-span-5 lg:self-end">
                <p className="text-base leading-relaxed text-[#34383A]">
                  As enrolment grows, schools often accumulate paper registers, disconnected
                  spreadsheets, and informal messaging groups. Important institutional records drift
                  out of sync.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#111315]/15 border-b border-[#111315]/15">
              {[
                {
                  num: '01',
                  title: 'Fragmented Student Records',
                  body: 'Admission details live in one file, attendance in another, and fee balances in a third—forcing office teams to verify every update manually.'
                },
                {
                  num: '02',
                  title: 'Delayed Daily Visibility',
                  body: 'When class attendance stays on paper registers, school leadership lacks immediate clarity on daily presence and parent communication.'
                },
                {
                  num: '03',
                  title: 'Manual Fee Reconciliation',
                  body: 'Tracking term charges, partial payments, and pending dues across hundreds of students consumes hours at the end of every month.'
                }
              ].map((item) => (
                <div key={item.num} className="py-10 md:px-8 first:md:pl-0 last:md:pr-0">
                  <span className="font-mono text-xs font-semibold text-[#9A6708]">{item.num}</span>
                  <h3 className="mt-5 font-display text-xl font-semibold text-[#111315]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#34383A]">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. VIDYUT PHILOSOPHY (GSAP ScrollTrigger Convergence) */}
        <BrandStorySection />

        {/* 4. PLATFORM CAPABILITIES (Interactive Split Architecture) */}
        <section
          id="capabilities"
          className="border-b border-[#34383A] bg-[#191C1F] py-24 lg:py-36 text-[#F4F0E7]"
        >
          <div className="mx-auto max-w-[1320px] px-6 lg:px-12">
            <div className="mb-14 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between border-b border-[#34383A] pb-12">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[#F0A928]">
                  03 / Platform Capabilities
                </p>
                <h2 className="mt-5 font-display text-4xl font-semibold tracking-[-0.03em] text-[#F4F0E7] sm:text-5xl">
                  Six core disciplines.
                  <br />
                  One unified workspace.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#A6A7A3]">
                Select any module below to inspect how VIDYUT structures daily school operations.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
              {/* Left Keyboard-Accessible Index */}
              <div
                className="lg:col-span-4 border-t border-[#34383A]"
                role="tablist"
                aria-label="Platform capabilities"
                aria-orientation="vertical"
              >
                {CAPABILITIES.map((cap, index) => {
                  const isSelected = cap.id === activeCapability.id;
                  return (
                    <button
                      key={cap.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-controls={`cap-panel-${cap.id}`}
                      onClick={() => setSelectedCapability(cap.id)}
                      onKeyDown={(e) => handleCapabilityKeyDown(e, index)}
                      className={`group relative flex w-full items-center justify-between border-b border-[#34383A] px-4 py-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928] ${
                        isSelected
                          ? 'bg-[#111315] text-[#F4F0E7]'
                          : 'text-[#A6A7A3] hover:bg-[#111315]/50 hover:text-[#F4F0E7]'
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="cap-active-bar"
                          className="absolute inset-y-0 left-0 w-[2px] bg-[#F0A928]"
                        />
                      )}
                      <span className="flex items-center gap-4">
                        <span
                          className={`font-mono text-xs ${
                            isSelected ? 'text-[#F0A928]' : 'text-[#A6A7A3]/60'
                          }`}
                        >
                          {cap.code}
                        </span>
                        <span className="font-display text-base font-medium">{cap.label}</span>
                      </span>
                      <ArrowRight
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isSelected
                            ? 'translate-x-0 text-[#F0A928]'
                            : '-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-60'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Right Dynamic Content Area */}
              <div className="lg:col-span-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCapability.id}
                    id={`cap-panel-${activeCapability.id}`}
                    role="tabpanel"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25, ease: EASE }}
                    className="border border-[#34383A] bg-[#111315] p-6 sm:p-10 space-y-7"
                  >
                    <div className="space-y-3">
                      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#F0A928]">
                        {activeCapability.code} · {activeCapability.label}
                      </span>
                      <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#F4F0E7] sm:text-3xl">
                        {activeCapability.heading}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#A6A7A3] sm:text-base">
                        {activeCapability.description}
                      </p>
                    </div>

                    <CapabilityVisual id={activeCapability.id} />

                    <ul className="grid grid-cols-1 gap-4 border-t border-[#34383A] pt-6 sm:grid-cols-3">
                      {activeCapability.details.map((detail) => (
                        <li
                          key={detail}
                          className="flex items-start gap-2.5 text-xs leading-relaxed text-[#F4F0E7]/85"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F0A928]" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* 5. PLATFORM EXPERIENCE — CONNECTED OPERATIONS FLOW */}
        <section
          id="experience"
          className="border-b border-[#34383A] bg-[#111315] py-24 lg:py-32 text-[#F4F0E7]"
        >
          <div className="mx-auto max-w-[1320px] px-6 lg:px-12">
            <div className="max-w-2xl mb-12">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[#F0A928]">
                04 / Platform Experience
              </p>
              <h2 className="mt-5 font-display text-3xl font-semibold tracking-[-0.025em] text-[#F4F0E7] sm:text-5xl lg:leading-[1.08]">
                How everyday operations connect.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 border-t border-l border-[#34383A]">
              {CONNECTED_FLOW.map((stage, idx) => {
                const active = activeFlowIndex === idx;
                return (
                  <button
                    key={stage.step}
                    type="button"
                    onClick={() => setActiveFlowIndex(idx)}
                    onMouseEnter={() => setActiveFlowIndex(idx)}
                    className={`border-r border-b border-[#34383A] p-6 sm:p-8 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0A928] ${
                      active ? 'bg-[#191C1F]' : 'bg-[#111315] hover:bg-[#191C1F]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[#F0A928]">{stage.step}</span>
                      <span
                        className={`h-2 w-2 ${active ? 'bg-[#F0A928]' : 'bg-[#34383A]'}`}
                      />
                    </div>
                    <h3 className="mt-6 font-display text-lg font-medium text-[#F4F0E7]">
                      {stage.title}
                    </h3>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#A6A7A3]">
                      {stage.summary}
                    </p>
                    <p
                      className={`mt-5 border-t border-[#34383A] pt-3 text-[11px] leading-relaxed ${
                        active ? 'text-[#F0A928]' : 'text-[#A6A7A3]/70'
                      }`}
                    >
                      {stage.connectsTo}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. WHY VIDYUT & VERIFIED PARTNERING SCHOOLS (Warm Ivory) */}
        <section
          id="why-vidyut"
          className="border-b border-[#111315]/15 bg-[#F4F0E7] py-24 lg:py-32 text-[#111315]"
        >
          <div className="mx-auto max-w-[1320px] px-6 lg:px-12">
            <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-6">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9A6708]">
                  05 / Why VIDYUT
                </p>
                <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#111315] sm:text-4xl lg:text-5xl lg:leading-[1.08]">
                  Practical value for school leadership and office teams.
                </h2>
                <p className="text-sm leading-relaxed text-[#34383A] sm:text-base">
                  Every institution provisioned on VIDYUT receives a dedicated school workspace
                  with its own school code, separate Admin and Staff portals, and direct onboarding
                  support from our team.
                </p>

                <div className="border-t border-[#111315]/15 pt-6 space-y-3 text-xs text-[#34383A]">
                  <p>
                    <strong className="text-[#111315]">Isolated School Workspaces:</strong> Each
                    institution operates with dedicated credentials and portal access.
                  </p>
                  <p>
                    <strong className="text-[#111315]">Direct Implementation Support:</strong>{' '}
                    Contact{' '}
                    <a
                      href="mailto:support@pssrtech.com"
                      className="underline decoration-[#9A6708]/60 hover:text-[#9A6708]"
                    >
                      support@pssrtech.com
                    </a>
                    .
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="border border-[#111315]/15 bg-white p-6 sm:p-8">
                  <div className="flex items-center justify-between border-b border-[#111315]/12 pb-4">
                    <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#111315]">
                      Verified Partnering Schools
                    </h3>
                    <Link
                      to="/portal"
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9A6708] hover:underline"
                    >
                      <span>School Login</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {!schoolsLoaded ? (
                    <p className="py-8 text-sm text-[#34383A]">
                      Loading verified partnering schools...
                    </p>
                  ) : publicSchools.length > 0 ? (
                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {publicSchools.map((school) => (
                        <Link
                          key={school.id}
                          to={`/school/${school.schoolCode}`}
                          className="flex items-center gap-3.5 border border-[#111315]/12 bg-[#F4F0E7]/50 p-3.5 transition-colors hover:border-[#111315]/35 hover:bg-[#F4F0E7]"
                        >
                          {school.logoUrl ? (
                            <img
                              src={school.logoUrl}
                              alt={`${school.name} logo`}
                              className="h-10 w-10 object-contain bg-white border border-[#111315]/10 p-1 shrink-0"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#111315] font-mono text-xs font-semibold text-[#F0A928]">
                              {school.schoolCode.slice(0, 3)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#111315]">
                              {school.name}
                            </p>
                            <p className="truncate text-xs text-[#34383A]">
                              {[school.city, school.state].filter(Boolean).join(', ') ||
                                `Portal Code: ${school.schoolCode}`}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="py-8 space-y-2">
                      <p className="font-display text-base font-semibold text-[#111315]">
                        Ready for your institution
                      </p>
                      <p className="text-sm leading-relaxed text-[#34383A]">
                        Publicly listed partnering schools appear here once published. Request a
                        personalised demonstration below to preview VIDYUT configured for your
                        school.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. DEMO CONVERSION EXPERIENCE */}
        <section id="demo" className="bg-[#191C1F] py-24 lg:py-32 text-[#F4F0E7]">
          <div className="mx-auto max-w-[1320px] px-6 lg:px-12">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5 space-y-6">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[#F0A928]">
                  06 / Schedule a Walkthrough
                </p>
                <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#F4F0E7] sm:text-5xl lg:leading-[1.06]">
                  Let&apos;s make school management simpler.
                </h2>
                <p className="text-base leading-relaxed text-[#A6A7A3]">
                  Complete the four-step enquiry to schedule a personalised demonstration tailored to
                  your school&apos;s structure and daily operational workflows.
                </p>

                <div className="border-t border-[#34383A] pt-6 space-y-3 text-sm text-[#A6A7A3]">
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 text-[#F0A928]" />
                    <a href="mailto:support@pssrtech.com" className="hover:text-[#F4F0E7]">
                      support@pssrtech.com
                    </a>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 text-[#F0A928]" />
                    <span>Hyderabad, India</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <DemoMultiStepForm />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 8. FOOTER */}
      <footer className="border-t border-[#34383A] bg-[#111315] py-14 text-[#A6A7A3]">
        <div className="mx-auto max-w-[1320px] px-6 lg:px-12">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div className="space-y-2">
              <img
                src="/vidyut-wordmark-white.png"
                alt="VIDYUT"
                className="h-6 w-auto object-contain"
              />
              <p className="text-xs font-medium text-[#F4F0E7]">Schools, Made Simpler.</p>
            </div>

            <div className="flex flex-wrap items-center gap-6 font-mono text-[11px] uppercase tracking-[0.14em]">
              <button type="button" onClick={() => scrollTo('problem')} className="hover:text-[#F4F0E7]">
                Problem
              </button>
              <button type="button" onClick={() => scrollTo('philosophy')} className="hover:text-[#F4F0E7]">
                Philosophy
              </button>
              <button type="button" onClick={() => scrollTo('capabilities')} className="hover:text-[#F4F0E7]">
                Capabilities
              </button>
              <button type="button" onClick={() => scrollTo('why-vidyut')} className="hover:text-[#F4F0E7]">
                Why VIDYUT
              </button>
              <button type="button" onClick={() => scrollTo('demo')} className="hover:text-[#F4F0E7]">
                Book a Demo
              </button>
              <Link to="/portal" className="text-[#F0A928] hover:underline">
                School Login
              </Link>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-4 border-t border-[#34383A] pt-6 text-xs sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} VIDYUT · PSSR Technologies. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <button type="button" onClick={() => setLegalModal('privacy')} className="hover:text-[#F4F0E7]">
                Privacy Policy
              </button>
              <button type="button" onClick={() => setLegalModal('terms')} className="hover:text-[#F4F0E7]">
                Terms and Conditions
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* LEGAL MODAL */}
      <AnimatePresence>
        {legalModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLegalModal(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111315]/85 p-4"
            role="dialog"
            aria-modal="true"
            aria-label={legalModal === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl border border-[#34383A] bg-[#191C1F] p-6 sm:p-8 text-[#F4F0E7]"
            >
              <div className="flex items-center justify-between border-b border-[#34383A] pb-4">
                <h3 className="font-display text-lg font-semibold">
                  {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
                </h3>
                <button
                  type="button"
                  onClick={() => setLegalModal(null)}
                  aria-label="Close dialog"
                  className="p-1 text-[#A6A7A3] hover:text-[#F4F0E7]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-5 space-y-3 text-sm leading-relaxed text-[#A6A7A3]">
                {legalModal === 'privacy' ? (
                  <>
                    <p>
                      VIDYUT (operated by PSSR Technologies) collects demonstration enquiry details
                      — school name, contact person, phone number, email address, city, and
                      approximate student strength — solely to schedule and conduct product
                      demonstrations.
                    </p>
                    <p>
                      School workspace data is isolated per institution. For questions, contact{' '}
                      <a href="mailto:support@pssrtech.com" className="text-[#F0A928] underline">
                        support@pssrtech.com
                      </a>
                      .
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      Access to the VIDYUT School Management System is provided to authorised
                      educational institutions under their onboarding agreements with PSSR
                      Technologies.
                    </p>
                    <p>
                      Each institution manages its own staff accounts, role permissions, and
                      academic records. Contact{' '}
                      <a href="mailto:support@pssrtech.com" className="text-[#F0A928] underline">
                        support@pssrtech.com
                      </a>{' '}
                      for support.
                    </p>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SaasLandingPage;
