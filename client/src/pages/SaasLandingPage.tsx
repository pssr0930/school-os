import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from '../components/ThemeToggle';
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
  category: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  highlights: string[];
}

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    number: '01',
    category: 'Executive Overview',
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
    category: 'Student Directory',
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
    category: 'Daily Operations',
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
    category: 'Finance & Ledgers',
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
    category: 'Team & Access',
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

const NAV_SECTIONS = [
  { id: 'showcase', label: 'Product Tour' },
  { id: 'module-01', label: 'Dashboard' },
  { id: 'module-02', label: 'Students' },
  { id: 'module-03', label: 'Attendance' },
  { id: 'module-04', label: 'Fees & Staff' }
];

const ProductFrame: React.FC<{
  src: string;
  alt: string;
  title: string;
  onOpen: () => void;
  variant?: 'dark' | 'light';
  priority?: boolean;
}> = ({ src, alt, title, onOpen, variant = 'light', priority = false }) => {
  const isDark = variant === 'dark';

  return (
    <div
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      aria-label={`View ${title} screenshot full screen`}
      className={`group relative rounded-xl overflow-hidden cursor-zoom-in transition-all duration-300 ${
        isDark
          ? 'bg-[#0D1117] border border-slate-700/80 ring-1 ring-white/10 shadow-[0_28px_70px_-15px_rgba(0,0,0,0.75)] hover:border-blue-400/70'
          : 'bg-[#0D1117] border border-slate-200/90 ring-1 ring-slate-900/5 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.18)] hover:border-blue-500/60 hover:shadow-[0_24px_60px_-12px_rgba(37,99,235,0.22)]'
      }`}
    >
      {/* Subtle Product Window Top Bar */}
      <div
        className={`h-8 px-3.5 flex items-center justify-between border-b ${
          isDark
            ? 'bg-[#111927] border-slate-800'
            : 'bg-[#111927] border-slate-800'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-600/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-slate-600/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-slate-600/80" />
        </div>
        <span className="text-[11px] font-medium text-slate-400 tracking-wide truncate px-2">
          School OS — {title}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 group-hover:text-blue-400 transition-colors">
          <Maximize2 className="w-3 h-3" />
          <span className="hidden sm:inline">Expand</span>
        </span>
      </div>

      {/* Real Application Screenshot (native 16:10 aspect ratio preserved) */}
      <div className="relative bg-[#0D1117]">
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          className="w-full h-auto block transition-transform duration-300 group-hover:scale-[1.008]"
        />
        <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-950/90 border border-slate-700 text-xs font-medium text-slate-100 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg">
          <Maximize2 className="w-3.5 h-3.5 text-blue-400" />
          <span>View Full Screen</span>
        </div>
      </div>
    </div>
  );
};

export const SaasLandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { isLight } = useTheme();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<string>('showcase');
  const [demoSubmitted, setDemoSubmitted] = useState(false);
  const [demoForm, setDemoForm] = useState({
    name: '',
    schoolName: '',
    role: 'Principal / Management',
    phoneOrEmail: '',
    studentCount: '250 - 1,000 students'
  });

  // Track active navigation section on scroll
  useEffect(() => {
    const sectionIds = ['showcase', 'module-01', 'module-02', 'module-03', 'module-04', 'module-05'];
    const handleScroll = () => {
      const scrollY = window.scrollY + 140;
      let current = 'showcase';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollY) {
          current = id === 'module-05' ? 'module-04' : id;
        }
      }
      setActiveNav(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keyboard navigation for Lightbox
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
    setActiveNav(id);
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
    <div className="min-h-screen bg-white text-slate-900 font-sans antialiased overflow-x-hidden">
      {/* NAVIGATION BAR */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors ${
          isLight
            ? 'bg-white/95 border-slate-200/90'
            : 'bg-[#0A1628]/95 border-slate-800/80'
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 text-left focus:outline-none shrink-0"
          >
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm ring-1 ring-blue-400/30">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span
                className={`font-bold text-[15px] tracking-tight block leading-tight ${
                  isLight ? 'text-[#0A1628]' : 'text-white'
                }`}
              >
                School OS
              </span>
              <span
                className={`text-[11px] font-medium block leading-tight ${
                  isLight ? 'text-slate-500' : 'text-slate-400'
                }`}
              >
                School Management Platform
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 text-sm font-medium">
            {NAV_SECTIONS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`px-3.5 py-2 rounded-md transition-colors relative ${
                    isLight
                      ? isActive
                        ? 'text-[#0A1628] bg-slate-100'
                        : 'text-slate-600 hover:text-[#0A1628] hover:bg-slate-100/70'
                      : isActive
                        ? 'text-white bg-slate-800/70'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/40'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0.5 left-3.5 right-3.5 h-0.5 bg-blue-600 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => navigate('/portal')}
              className={`h-9 inline-flex items-center gap-2 px-4 text-sm font-medium border rounded-md transition-colors ${
                isLight
                  ? 'text-slate-700 hover:text-[#0A1628] bg-white hover:bg-slate-50 border-slate-300'
                  : 'text-slate-200 hover:text-white bg-slate-900/60 hover:bg-slate-800 border-slate-700 hover:border-slate-500'
              }`}
            >
              <LogIn className={`w-4 h-4 ${isLight ? 'text-blue-600' : 'text-blue-400'}`} />
              <span>School Login</span>
            </button>
            <button
              type="button"
              onClick={() => setIsDemoModalOpen(true)}
              className="h-9 inline-flex items-center gap-2 px-4 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-md transition-colors shadow-sm"
            >
              <span>Request a Demo</span>
            </button>
          </div>

          {/* Mobile Actions + Menu Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className={`p-2 rounded-md transition-colors ${
                isLight
                  ? 'text-slate-700 hover:text-[#0A1628] hover:bg-slate-100'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className={`md:hidden border-t px-5 py-4 space-y-1.5 ${
              isLight
                ? 'border-slate-200 bg-white'
                : 'border-slate-800 bg-[#0A1628]'
            }`}
          >
            {NAV_SECTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`block w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isLight
                    ? activeNav === item.id
                      ? 'text-[#0A1628] bg-slate-100'
                      : 'text-slate-600 hover:text-[#0A1628] hover:bg-slate-50'
                    : activeNav === item.id
                      ? 'text-white bg-slate-800/80'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/40'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div
              className={`pt-3 mt-2 flex flex-col gap-2.5 border-t ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <button
                type="button"
                onClick={() => navigate('/portal')}
                className={`w-full h-10 px-4 text-sm font-medium border rounded-md flex items-center justify-center gap-2 ${
                  isLight
                    ? 'text-slate-700 border-slate-300 bg-white'
                    : 'text-slate-200 border-slate-700'
                }`}
              >
                <LogIn className={`w-4 h-4 ${isLight ? 'text-blue-600' : 'text-blue-400'}`} />
                <span>School Login</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsDemoModalOpen(true);
                }}
                className="w-full h-10 px-4 text-sm font-semibold text-white bg-blue-600 rounded-md"
              >
                Request a Demo
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 1. HERO SECTION – PRODUCT PREVIEW (42% text / 58% product preview) */}
      <section
        className={`relative overflow-hidden transition-colors ${
          isLight ? 'bg-white text-[#0A1628]' : 'bg-[#0A1628] text-white'
        }`}
      >
        {/* Subtle ambient top glow */}
        <div
          className={`absolute inset-x-0 top-0 h-[420px] pointer-events-none ${
            isLight ? 'opacity-60' : 'opacity-40'
          }`}
          style={{
            background: isLight
              ? 'radial-gradient(ellipse 70% 50% at 65% 0%, rgba(37, 99, 235, 0.08), transparent)'
              : 'radial-gradient(ellipse 70% 50% at 65% 0%, rgba(37, 99, 235, 0.22), transparent)'
          }}
        />

        <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)] gap-10 lg:gap-12 items-center">
            {/* Left Copy Column (~42%) */}
            <div className="space-y-6">
              <div
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-md border text-xs font-semibold tracking-wide uppercase ${
                  isLight
                    ? 'bg-blue-50 border-blue-200 text-blue-700'
                    : 'bg-blue-950/80 border-blue-800/70 text-blue-300'
                }`}
              >
                <span>Built for School Principals &amp; Management</span>
              </div>

              <h1
                className={`text-3xl sm:text-[40px] lg:text-[44px] xl:text-[48px] font-bold tracking-[-0.025em] leading-[1.12] ${
                  isLight ? 'text-[#0A1628]' : 'text-white'
                }`}
              >
                Manage Your Entire School.{' '}
                <span className={`${isLight ? 'text-blue-600' : 'text-blue-400'} lg:whitespace-nowrap`}>
                  All in One Place.
                </span>
              </h1>

              <p
                className={`text-base sm:text-[17px] leading-[1.65] max-w-xl ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                From student records to attendance and fee management, School OS brings your school&apos;s daily operations together in one simple platform.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => setIsDemoModalOpen(true)}
                  className="h-11 inline-flex items-center gap-2 px-6 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-md transition-colors shadow-sm"
                >
                  <span>Request a Demo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('showcase')}
                  className={`h-11 inline-flex items-center gap-2 px-6 border text-sm font-medium rounded-md transition-colors ${
                    isLight
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                      : 'bg-slate-900/80 hover:bg-slate-800 text-slate-100 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  <span>Explore Features</span>
                </button>
              </div>

              <div
                className={`pt-4 border-t flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium ${
                  isLight
                    ? 'border-slate-200 text-slate-500'
                    : 'border-slate-800/90 text-slate-400'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${isLight ? 'text-blue-600' : 'text-blue-400'}`} />
                  Live Attendance &amp; Fee Ledgers
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${isLight ? 'text-blue-600' : 'text-blue-400'}`} />
                  Role-Based Admin &amp; Staff Access
                </span>
              </div>
            </div>

            {/* Right Product Window Preview (~58%) */}
            <div className="w-full">
              <ProductFrame
                src="/screenshots/dashboard.png"
                alt="School OS live administration dashboard"
                title="Admin Dashboard"
                onOpen={() => setLightboxIndex(0)}
                variant={isLight ? 'light' : 'dark'}
                priority
              />
            </div>
          </div>
        </div>

        {/* Smooth transition bridge from Hero to Product Tour */}
        <div
          className={`h-10 sm:h-14 ${
            isLight
              ? 'bg-gradient-to-b from-white to-[#F8FAFC]'
              : 'bg-gradient-to-b from-[#0A1628] via-[#17253D]/25 to-[#F8FAFC]'
          }`}
        />
      </section>

      {/* 2. PRODUCT TOUR SECTION HEADER */}
      <section id="showcase" className="bg-[#F8FAFC] pt-10 pb-12 sm:pt-12 sm:pb-14 border-b border-slate-200/80 scroll-mt-16">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-3.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
              Product Tour
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0A1628] tracking-[-0.02em] leading-tight">
              Everything Your School Needs, In One Platform.
            </h2>
            <p className="text-base sm:text-[17px] text-slate-600 leading-relaxed">
              Explore the tools that make everyday school management simpler.
            </p>
          </div>

          {/* Module Quick-Jump Pills */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {SHOWCASE_ITEMS.map((item) => (
              <button
                key={item.number}
                type="button"
                onClick={() => scrollToSection(`module-${item.number}`)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 text-xs font-medium text-slate-700 transition-colors shadow-2xs"
              >
                <span className="font-mono text-[11px] font-bold text-blue-600">
                  {item.number}
                </span>
                <span>{item.title}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. ALTERNATING EDITORIAL PRODUCT MODULES (01–05) */}
      <div>
        {SHOWCASE_ITEMS.map((item, idx) => {
          const isReversed = idx % 2 === 1;
          const isAltBg = idx % 2 === 0; // 01, 03, 05 on white; 02, 04 on soft slate-50

          return (
            <section
              key={item.number}
              id={`module-${item.number}`}
              className={`scroll-mt-16 py-14 sm:py-18 lg:py-20 border-b border-slate-200/80 ${
                isAltBg ? 'bg-white' : 'bg-[#F8FAFC]'
              }`}
            >
              <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
                <div
                  className={`grid grid-cols-1 gap-10 lg:gap-12 items-center ${
                    isReversed
                      ? 'lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)]'
                      : 'lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]'
                  }`}
                >
                  {/* Text Column (~42%) */}
                  <div
                    className={`space-y-5 ${
                      isReversed ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    <div className="inline-flex items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded">
                        {item.number}
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        {item.category}
                      </span>
                    </div>

                    <h3 className="text-2xl sm:text-3xl font-bold text-[#0A1628] tracking-[-0.02em] leading-snug">
                      {item.number}. {item.title}
                    </h3>

                    <p className="text-base text-slate-600 leading-[1.65]">
                      {item.description}
                    </p>

                    <ul className="space-y-2.5 pt-3 border-t border-slate-200/90">
                      {item.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                        >
                          <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className="h-9 inline-flex items-center gap-2 px-4 rounded-md border border-slate-300 bg-white hover:border-blue-500 hover:text-blue-600 text-xs font-semibold text-slate-700 transition-colors shadow-2xs"
                      >
                        <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
                        <span>View Full Screen</span>
                      </button>
                    </div>
                  </div>

                  {/* Screenshot Column (~58%) */}
                  <div
                    className={`w-full ${
                      isReversed ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <ProductFrame
                      src={item.image}
                      alt={item.alt}
                      title={item.title}
                      onOpen={() => setLightboxIndex(idx)}
                      variant="light"
                    />
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* REQUEST A DEMO CTA SECTION */}
      <section
        className={`transition-colors ${
          isLight
            ? 'bg-white text-[#0A1628] border-t border-slate-200'
            : 'bg-[#0A1628] text-white'
        }`}
      >
        <div className="max-w-4xl mx-auto px-5 sm:px-8 py-16 sm:py-20 text-center space-y-5">
          <p
            className={`text-xs font-semibold uppercase tracking-widest ${
              isLight ? 'text-blue-600' : 'text-blue-400'
            }`}
          >
            Ready to Simplify School Operations?
          </p>
          <h2
            className={`text-3xl sm:text-4xl font-bold tracking-[-0.02em] leading-tight ${
              isLight ? 'text-[#0A1628]' : 'text-white'
            }`}
          >
            See School OS in Action for Your Institution.
          </h2>
          <p
            className={`text-base max-w-2xl mx-auto leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-slate-300'
            }`}
          >
            Schedule a personalized walkthrough for your principal and administrative team, or log in directly to your school&apos;s digital portal.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <button
              type="button"
              onClick={() => setIsDemoModalOpen(true)}
              className="h-11 inline-flex items-center gap-2 px-7 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-md transition-colors shadow-sm"
            >
              <span>Request a Demo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/portal')}
              className={`h-11 inline-flex items-center gap-2 px-7 border text-sm font-medium rounded-md transition-colors ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-100 border-slate-700 hover:border-slate-500'
              }`}
            >
              <LogIn className={`w-4 h-4 ${isLight ? 'text-blue-600' : 'text-blue-400'}`} />
              <span>School Login</span>
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        className={`border-t transition-colors ${
          isLight
            ? 'bg-[#F8FAFC] text-slate-600 border-slate-200'
            : 'bg-[#07101E] text-slate-400 border-slate-800/80'
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <GraduationCap className={`w-4 h-4 ${isLight ? 'text-blue-600' : 'text-blue-400'}`} />
            <span className={`font-semibold ${isLight ? 'text-[#0A1628]' : 'text-slate-200'}`}>
              School OS
            </span>
            <span>•</span>
            <span>Enterprise School Management Platform</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => navigate('/portal')}
              className={`transition-colors ${isLight ? 'hover:text-[#0A1628]' : 'hover:text-white'}`}
            >
              School Login
            </button>
            <button
              type="button"
              onClick={() => navigate('/register-school')}
              className={`transition-colors ${isLight ? 'hover:text-[#0A1628]' : 'hover:text-white'}`}
            >
              Register School
            </button>
            <button
              type="button"
              onClick={() => navigate('/agent/login')}
              className={`transition-colors ${isLight ? 'hover:text-[#0A1628]' : 'hover:text-white'}`}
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
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-6xl w-full bg-[#0D1117] border border-slate-700 rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Lightbox Header */}
            <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-slate-800 bg-[#0A1628] gap-4">
              <div className="min-w-0">
                <h4 className="text-sm font-semibold text-white truncate">
                  {SHOWCASE_ITEMS[lightboxIndex].number}.{' '}
                  {SHOWCASE_ITEMS[lightboxIndex].title}
                </h4>
                <p className="text-xs text-slate-400 truncate">
                  {SHOWCASE_ITEMS[lightboxIndex].description}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + SHOWCASE_ITEMS.length) %
                        SHOWCASE_ITEMS.length
                    )
                  }
                  className="p-1.5 rounded-md border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                  aria-label="Previous screenshot"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % SHOWCASE_ITEMS.length)
                  }
                  className="p-1.5 rounded-md border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                  aria-label="Next screenshot"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  className="p-1.5 rounded-md border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors ml-1"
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
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 sm:p-7 shadow-2xl relative text-slate-900"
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
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={resetDemoModal}
                    className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-md transition-colors"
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
                      className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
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
                      className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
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
                        className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-blue-600"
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
                        className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-blue-600"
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
                      className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full h-10 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-md transition-colors mt-1"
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
