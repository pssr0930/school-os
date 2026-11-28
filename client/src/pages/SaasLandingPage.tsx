import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  ArrowRight,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  LogIn,
  Building2,
  Menu
} from 'lucide-react';

interface ShowcaseItem {
  number: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  highlights: string[];
}

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    number: '01',
    title: 'School Dashboard',
    description:
      "Get a clear overview of your school's activities and important information.",
    image: '/screenshots/dashboard.png',
    alt: 'School OS Admin Dashboard showing student headcount, teaching staff, daily fee collection, attendance rate, and executive insights',
    highlights: [
      'Real-time student, staff, and daily collection metrics',
      'School-wide attendance progress and unmarked register alerts',
      'Executive insights synthesized from attendance and fee ledgers'
    ]
  },
  {
    number: '02',
    title: 'Student Management',
    description:
      'Maintain and manage student information in one organized place.',
    image: '/screenshots/students.png',
    alt: 'School OS Student Management directory with class filters, parent contact details, attendance percentage, and fee status',
    highlights: [
      'Instant search by student name, registration number, or parent details',
      'Class-wise filtering from LKG through Class 10',
      'At-a-glance attendance percentage and fee payment status'
    ]
  },
  {
    number: '03',
    title: 'Attendance Management',
    description:
      'Record and monitor student attendance efficiently.',
    image: '/screenshots/attendance.png',
    alt: 'School OS Attendance Management view with class and section selectors, bulk attendance controls, and absence SMS',
    highlights: [
      'Filter by class, section, and date with live roster counts',
      'One-click Present, Absent, or Late status toggles',
      'Bulk marking tools and instant parent absence SMS alerts'
    ]
  },
  {
    number: '04',
    title: 'Fee Management',
    description:
      'Manage student fee records and payment information with ease.',
    image: '/screenshots/fees.png',
    alt: 'School OS Fee Dashboard showing total revenue collected, outstanding dues, payment method distribution, and class-wise breakdown',
    highlights: [
      'Track total revenue collected, outstanding dues, and fee targets',
      'Monitor payment method distribution across UPI, digital, and cash',
      'Record fee payments and review class-wise collection progress'
    ]
  },
  {
    number: '05',
    title: 'Staff Management',
    description:
      'Keep staff information organized and accessible.',
    image: '/screenshots/staff.png',
    alt: 'School OS Staff and Teacher Directory showing employee IDs, roles, active status, credentials, and permissions',
    highlights: [
      'Centralized directory for teaching and non-teaching staff',
      'Manage employee IDs, designations, and active statuses',
      'Granular role-based credentials and permission controls'
    ]
  }
];

export const SaasLandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoSubmitted, setDemoSubmitted] = useState(false);
  const [demoForm, setDemoForm] = useState({
    name: '',
    schoolName: '',
    role: 'Principal / Management',
    phoneOrEmail: '',
    studentCount: '250 - 1,000 students'
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % SHOWCASE_ITEMS.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + SHOWCASE_ITEMS.length) % SHOWCASE_ITEMS.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex]);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDemoSubmitted(true);
  };

  const resetDemoModal = () => {
    setIsDemoModalOpen(false);
    setTimeout(() => {
      setDemoSubmitted(false);
      setDemoForm({
        name: '',
        schoolName: '',
        role: 'Principal / Management',
        phoneOrEmail: '',
        studentCount: '250 - 1,000 students'
      });
    }, 200);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans antialiased">
      {/* NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-[#0A1628]/95 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Brand */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 text-left focus:outline-none"
          >
            <div className="w-9 h-9 rounded-md bg-blue-600 flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-white block leading-none">
                School OS
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                School Management Platform
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <button
              type="button"
              onClick={() => scrollToSection('showcase')}
              className="hover:text-white transition-colors"
            >
              Product Tour
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('module-01')}
              className="hover:text-white transition-colors"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('module-02')}
              className="hover:text-white transition-colors"
            >
              Students & Attendance
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('module-04')}
              className="hover:text-white transition-colors"
            >
              Fees & Staff
            </button>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/portal')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-200 hover:text-white border border-slate-700 hover:border-slate-500 rounded-md transition-colors"
            >
              <LogIn className="w-4 h-4 text-blue-400" />
              <span>School Login</span>
            </button>
            <button
              type="button"
              onClick={() => setIsDemoModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-md transition-colors shadow-sm"
            >
              <span>Request a Demo</span>
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 text-slate-300 hover:text-white"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-800 bg-[#0A1628] px-6 py-4 space-y-3">
            <button
              type="button"
              onClick={() => scrollToSection('showcase')}
              className="block w-full text-left py-2 text-sm font-medium text-slate-200 hover:text-white"
            >
              Product Tour
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('module-01')}
              className="block w-full text-left py-2 text-sm font-medium text-slate-200 hover:text-white"
            >
              Modules
            </button>
            <div className="pt-2 flex flex-col gap-2.5 border-t border-slate-800">
              <button
                type="button"
                onClick={() => navigate('/portal')}
                className="w-full py-2.5 px-4 text-sm font-medium text-slate-200 border border-slate-700 rounded-md flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4 text-blue-400" />
                <span>School Login</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsDemoModalOpen(true);
                }}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-600 rounded-md"
              >
                Request a Demo
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 1. HERO SECTION – PRODUCT PREVIEW */}
      <section className="bg-[#0A1628] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-16 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-950/70 border border-blue-800/70 text-blue-300 text-xs font-medium tracking-wide uppercase">
                <span>Built for School Principals & Management</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-white leading-[1.15]">
                Manage Your Entire School. All in One Place.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
                From student records to attendance and fee management, School OS brings your school&apos;s daily operations together in one simple platform.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setIsDemoModalOpen(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-md transition-colors shadow-sm"
                >
                  <span>Request a Demo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('showcase')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-700 text-sm font-medium rounded-md transition-colors"
                >
                  <span>Explore Features</span>
                </button>
              </div>

              <div className="pt-4 border-t border-slate-800/90 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
                  Live Attendance &amp; Fee Ledgers
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
                  Role-Based Admin &amp; Staff Access
                </span>
              </div>
            </div>

            {/* Right Product Window Preview */}
            <div className="lg:col-span-7">
              <div
                onClick={() => setLightboxIndex(0)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setLightboxIndex(0);
                  }
                }}
                aria-label="Enlarge School OS Dashboard screenshot"
                className="group relative rounded-lg border border-slate-700/80 bg-[#0D1117] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)] overflow-hidden cursor-zoom-in transition-all duration-300 hover:border-blue-500/60"
              >
                <img
                  src="/screenshots/dashboard.png"
                  alt="School OS live administration dashboard"
                  className="w-full aspect-[16/10] object-cover object-top block"
                />
                <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-950/85 border border-slate-700 text-xs font-medium text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <Maximize2 className="w-3.5 h-3.5 text-blue-400" />
                  <span>Click to enlarge</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PRODUCT SCREENSHOTS SHOWCASE */}
      <section id="showcase" className="bg-white py-20 sm:py-24 lg:py-28">
        <div className="max-w-7xl mx-auto px-6">
          {/* Section Header */}
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-16 sm:mb-20">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
              Inside School OS
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0A1628] tracking-tight">
              Everything Your School Needs, In One Platform.
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Explore the tools that make everyday school management simpler.
            </p>
          </div>

          {/* Editorial Alternating Showcase Rows */}
          <div className="space-y-20 sm:space-y-28">
            {SHOWCASE_ITEMS.map((item, idx) => {
              const isReversed = idx % 2 === 1;
              return (
                <article
                  key={item.number}
                  id={`module-${item.number}`}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center"
                >
                  {/* Text Column */}
                  <div
                    className={`lg:col-span-5 space-y-5 ${
                      isReversed ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    <div className="inline-flex items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded">
                        {item.number}
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Core Module
                      </span>
                    </div>

                    <h3 className="text-2xl sm:text-3xl font-bold text-[#0A1628] tracking-tight">
                      {item.number}. {item.title}
                    </h3>

                    <p className="text-base text-slate-600 leading-relaxed">
                      {item.description}
                    </p>

                    <ul className="space-y-2.5 pt-2 border-t border-slate-200">
                      {item.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-sm text-slate-700"
                        >
                          <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                      >
                        <Maximize2 className="w-4 h-4" />
                        <span>View full screen</span>
                      </button>
                    </div>
                  </div>

                  {/* Screenshot Column */}
                  <div
                    className={`lg:col-span-7 ${
                      isReversed ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <div
                      onClick={() => setLightboxIndex(idx)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setLightboxIndex(idx);
                        }
                      }}
                      aria-label={`Enlarge ${item.title} screenshot`}
                      className="group relative rounded-lg border border-slate-200 bg-[#0D1117] shadow-[0_18px_45px_-12px_rgba(15,23,42,0.18)] overflow-hidden cursor-zoom-in transition-all duration-300 hover:shadow-[0_24px_55px_-12px_rgba(37,99,235,0.22)] hover:border-blue-400"
                    >
                      <img
                        src={item.image}
                        alt={item.alt}
                        loading="lazy"
                        className="w-full aspect-[16/10] object-cover object-top block transition-transform duration-300 group-hover:scale-[1.01]"
                      />
                      <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-950/85 border border-slate-700 text-xs font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <Maximize2 className="w-3.5 h-3.5 text-blue-400" />
                        <span>Click to enlarge</span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* REQUEST A DEMO CTA SECTION */}
      <section className="bg-[#0A1628] text-white border-t border-slate-800">
        <div className="max-w-5xl mx-auto px-6 py-16 sm:py-20 text-center space-y-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
            Ready to Simplify School Operations?
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            See School OS in Action for Your Institution.
          </h2>
          <p className="text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Schedule a personalized walkthrough for your principal and administrative team, or log in directly to your school&apos;s digital portal.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => setIsDemoModalOpen(true)}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-md transition-colors shadow-sm"
            >
              <span>Request a Demo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/portal')}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-700 text-sm font-medium rounded-md transition-colors"
            >
              <LogIn className="w-4 h-4 text-blue-400" />
              <span>School Login</span>
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#07101E] text-slate-400 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="w-4 h-4 text-blue-400" />
            <span className="font-semibold text-slate-200">School OS</span>
            <span>•</span>
            <span>Enterprise School Management Platform</span>
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigate('/portal')}
              className="hover:text-white transition-colors"
            >
              School Login
            </button>
            <button
              type="button"
              onClick={() => navigate('/register-school')}
              className="hover:text-white transition-colors"
            >
              Register School
            </button>
            <button
              type="button"
              onClick={() => navigate('/agent/login')}
              className="hover:text-white transition-colors"
            >
              Agent Portal
            </button>
            <span>© 2026 School OS</span>
          </div>
        </div>
      </footer>

      {/* SCREENSHOT LIGHTBOX MODAL */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-6xl w-full bg-[#0D1117] border border-slate-700 rounded-lg overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Lightbox Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-[#0A1628]">
              <div>
                <h4 className="text-sm font-semibold text-white">
                  {SHOWCASE_ITEMS[lightboxIndex].number}.{' '}
                  {SHOWCASE_ITEMS[lightboxIndex].title}
                </h4>
                <p className="text-xs text-slate-400">
                  {SHOWCASE_ITEMS[lightboxIndex].description}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + SHOWCASE_ITEMS.length) %
                        SHOWCASE_ITEMS.length
                    )
                  }
                  className="p-1.5 rounded border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                  aria-label="Previous screenshot"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % SHOWCASE_ITEMS.length)
                  }
                  className="p-1.5 rounded border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                  aria-label="Next screenshot"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  className="p-1.5 rounded border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors ml-1"
                  aria-label="Close preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Lightbox Image */}
            <div className="bg-[#0D1117] p-2 sm:p-4 flex items-center justify-center">
              <img
                src={SHOWCASE_ITEMS[lightboxIndex].image}
                alt={SHOWCASE_ITEMS[lightboxIndex].alt}
                className="max-h-[78vh] w-auto object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}

      {/* REQUEST A DEMO MODAL */}
      {isDemoModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={resetDemoModal}
        >
          <div
            className="bg-white border border-slate-200 rounded-lg max-w-md w-full p-6 sm:p-7 shadow-2xl relative text-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={resetDemoModal}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1"
              aria-label="Close demo request modal"
            >
              <X className="w-5 h-5" />
            </button>

            {demoSubmitted ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[#0A1628]">
                  Demo Request Received
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Thank you, <span className="font-semibold">{demoForm.name}</span>. Our onboarding team will contact you shortly to schedule a live walkthrough for{' '}
                  <span className="font-semibold">{demoForm.schoolName}</span>.
                </p>
                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={resetDemoModal}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-md transition-colors"
                  >
                    Back to Page
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-md bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#0A1628]">
                      Request a School OS Demo
                    </h3>
                    <p className="text-xs text-slate-500">
                      See how School OS fits your campus workflow.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleDemoSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={demoForm.name}
                      onChange={(e) =>
                        setDemoForm({ ...demoForm, name: e.target.value })
                      }
                      placeholder="e.g. Dr. Ramesh Kumar"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      School / Institution Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={demoForm.schoolName}
                      onChange={(e) =>
                        setDemoForm({ ...demoForm, schoolName: e.target.value })
                      }
                      placeholder="e.g. Vidya Bharati High School"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Role
                      </label>
                      <select
                        value={demoForm.role}
                        onChange={(e) =>
                          setDemoForm({ ...demoForm, role: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-blue-600"
                      >
                        <option>Principal / Management</option>
                        <option>Administrator</option>
                        <option>Trustee / Director</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        School Size
                      </label>
                      <select
                        value={demoForm.studentCount}
                        onChange={(e) =>
                          setDemoForm({
                            ...demoForm,
                            studentCount: e.target.value
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-blue-600"
                      >
                        <option>Under 250 students</option>
                        <option>250 - 1,000 students</option>
                        <option>1,000+ students</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Work Email or Phone *
                    </label>
                    <input
                      type="text"
                      required
                      value={demoForm.phoneOrEmail}
                      onChange={(e) =>
                        setDemoForm({
                          ...demoForm,
                          phoneOrEmail: e.target.value
                        })
                      }
                      placeholder="principal@school.edu or +91 98765 43210"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-md transition-colors mt-1"
                  >
                    Schedule Walkthrough
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SaasLandingPage;
