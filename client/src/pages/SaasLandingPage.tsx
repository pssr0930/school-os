import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  ArrowRight,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  LogIn,
  Menu,
  Mail,
  Phone,
  MapPin,
  CheckCircle2
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from '../components/ThemeToggle';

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
  { id: 'module-02', label: 'Features' },
  { id: 'collaboration', label: 'For Schools' },
  { id: 'about', label: 'PSSR Technologies' },
  { id: 'request-demo', label: 'Contact' }
];

const Reveal: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = ''
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal-section ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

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
      className={`group relative rounded-lg overflow-hidden cursor-zoom-in transition-all duration-300 ${
        isDark
          ? 'bg-[#0D1117] border border-slate-700/90 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)] hover:border-blue-400/70'
          : 'bg-[#0D1117] border border-slate-300/90 shadow-[0_18px_48px_-14px_rgba(15,23,42,0.16)] hover:border-blue-600/60 hover:shadow-[0_22px_54px_-12px_rgba(37,99,235,0.2)]'
      }`}
    >
      {/* Subtle Product Window Header */}
      <div className="h-8 px-3.5 flex items-center justify-between border-b bg-[#111927] border-slate-800">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-slate-600" />
          <span className="w-2 h-2 rounded-full bg-slate-600" />
          <span className="w-2 h-2 rounded-full bg-slate-600" />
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
          className="w-full h-auto block transition-transform duration-300 group-hover:scale-[1.006]"
        />
        <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-950/90 border border-slate-700 text-xs font-medium text-slate-100 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg">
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
    const sectionIds = ['showcase', 'module-02', 'collaboration', 'about', 'request-demo'];
    const handleScroll = () => {
      const scrollY = window.scrollY + 140;
      let current = 'showcase';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollY) {
          current = id;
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

  const resetDemoForm = () => {
    setDemoSubmitted(false);
    setDemoForm({
      name: '',
      schoolName: '',
      role: 'Principal / Management',
      phoneOrEmail: '',
      studentCount: '250 - 1,000 students'
    });
  };

  const dashboardModule = SHOWCASE_ITEMS[0];
  const studentModule = SHOWCASE_ITEMS[1];
  const attendanceModule = SHOWCASE_ITEMS[2];
  const feeModule = SHOWCASE_ITEMS[3];
  const staffModule = SHOWCASE_ITEMS[4];

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans antialiased overflow-x-hidden">
      {/* NAVIGATION BAR */}
      <header
        className={`sticky top-0 z-40 border-b transition-colors ${
          isLight
            ? 'bg-white/95 backdrop-blur-sm border-slate-200'
            : 'bg-[#0A1628]/95 backdrop-blur-sm border-slate-800'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 text-left focus:outline-none shrink-0"
          >
            <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <div>
              <span
                className={`font-['Plus_Jakarta_Sans',sans-serif] font-bold text-[15px] tracking-tight block leading-tight ${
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
                by PSSR Technologies
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 text-[13px] font-medium">
            {NAV_SECTIONS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`px-3 py-1.5 rounded transition-colors relative ${
                    isLight
                      ? isActive
                        ? 'text-[#0A1628] font-semibold'
                        : 'text-slate-600 hover:text-[#0A1628]'
                      : isActive
                        ? 'text-white font-semibold'
                        : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-3 right-3 h-[2px] bg-blue-600" />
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
              className={`h-9 inline-flex items-center gap-2 px-3.5 text-[13px] font-medium border rounded transition-colors ${
                isLight
                  ? 'text-slate-700 hover:text-[#0A1628] bg-white hover:bg-slate-50 border-slate-300'
                  : 'text-slate-200 hover:text-white bg-transparent hover:bg-slate-800/60 border-slate-700'
              }`}
            >
              <LogIn className={`w-3.5 h-3.5 ${isLight ? 'text-blue-600' : 'text-blue-400'}`} />
              <span>School Login</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('request-demo')}
              className="h-9 inline-flex items-center gap-2 px-4 text-[13px] font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors"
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
              className={`p-2 rounded transition-colors ${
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
            className={`md:hidden border-t px-5 py-4 space-y-1 ${
              isLight ? 'border-slate-200 bg-white' : 'border-slate-800 bg-[#0A1628]'
            }`}
          >
            {NAV_SECTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`block w-full text-left px-3 py-2.5 rounded text-sm font-medium transition-colors ${
                  isLight
                    ? activeNav === item.id
                      ? 'text-[#0A1628] bg-slate-100 font-semibold'
                      : 'text-slate-600 hover:text-[#0A1628]'
                    : activeNav === item.id
                      ? 'text-white bg-slate-800/70 font-semibold'
                      : 'text-slate-300 hover:text-white'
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
                className={`w-full h-10 px-4 text-sm font-medium border rounded flex items-center justify-center gap-2 ${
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
                onClick={() => scrollToSection('request-demo')}
                className="w-full h-10 px-4 text-sm font-semibold text-white bg-blue-600 rounded"
              >
                Request a Demo
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 1. HERO SECTION */}
      <section
        className={`border-b transition-colors ${
          isLight
            ? 'bg-white text-[#0A1628] border-slate-200'
            : 'bg-[#0A1628] text-white border-slate-800'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14 sm:py-18 lg:py-22">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)] gap-10 lg:gap-12 items-center">
            {/* Left Copy Column */}
            <div className="space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
                <span
                  className={`text-xs font-semibold uppercase tracking-[0.14em] ${
                    isLight ? 'text-blue-700' : 'text-blue-400'
                  }`}
                >
                  School OS · PSSR Technologies
                </span>
              </div>

              <h1
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-[42px] lg:text-[46px] font-bold tracking-[-0.03em] leading-[1.1] ${
                  isLight ? 'text-[#0A1628]' : 'text-white'
                }`}
              >
                Manage Your Entire School.{' '}
                <span className={isLight ? 'text-blue-600' : 'text-blue-400'}>
                  All in One Place.
                </span>
              </h1>

              <p
                className={`text-base sm:text-[17px] leading-[1.65] max-w-lg ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                From student records to attendance and fee management, School OS brings your school&apos;s daily operations together in one dependable platform.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToSection('request-demo')}
                  className="h-11 inline-flex items-center gap-2 px-6 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded transition-colors"
                >
                  <span>Request a Demo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('showcase')}
                  className={`h-11 inline-flex items-center gap-2 px-6 border text-sm font-medium rounded transition-colors ${
                    isLight
                      ? 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-300'
                      : 'bg-slate-900/60 hover:bg-slate-800 text-slate-100 border-slate-700'
                  }`}
                >
                  <span>Explore Features</span>
                </button>
              </div>

              <div
                className={`pt-5 border-t grid grid-cols-2 gap-4 text-xs ${
                  isLight
                    ? 'border-slate-200 text-slate-600'
                    : 'border-slate-800 text-slate-400'
                }`}
              >
                <div>
                  <span
                    className={`block font-semibold ${
                      isLight ? 'text-[#0A1628]' : 'text-slate-200'
                    }`}
                  >
                    Daily Operations
                  </span>
                  <span>Attendance, students, &amp; fee receipts</span>
                </div>
                <div>
                  <span
                    className={`block font-semibold ${
                      isLight ? 'text-[#0A1628]' : 'text-slate-200'
                    }`}
                  >
                    Role-Based Access
                  </span>
                  <span>Separate Admin, Staff &amp; Agent portals</span>
                </div>
              </div>
            </div>

            {/* Right Product Window Preview */}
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
      </section>

      {/* 2. PRODUCT TOUR: 01. SCHOOL DASHBOARD (WIDE EDITORIAL SPOTLIGHT) */}
      <section
        id="showcase"
        className="bg-[#F8FAFC] py-16 sm:py-20 border-b border-slate-200 scroll-mt-16"
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-10">
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold text-blue-700">
                    {dashboardModule.number}
                  </span>
                  <span className="w-4 h-px bg-slate-300" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {dashboardModule.category}
                  </span>
                </div>
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold text-[#0A1628] tracking-[-0.025em] leading-tight">
                  Everything Your School Needs, In One Platform.
                </h2>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-4">
                <p className="text-base text-slate-600 leading-relaxed lg:text-right">
                  {dashboardModule.description}
                </p>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(0)}
                  className="h-9 inline-flex items-center gap-2 px-4 rounded border border-slate-300 bg-white hover:border-blue-600 hover:text-blue-600 text-xs font-semibold text-slate-700 transition-colors shrink-0"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>View Full Screen</span>
                </button>
              </div>
            </div>

            <ProductFrame
              src={dashboardModule.image}
              alt={dashboardModule.alt}
              title={dashboardModule.title}
              onOpen={() => setLightboxIndex(0)}
              variant="light"
            />

            {/* 3-Column Typographic Capability Strip */}
            <div className="mt-8 pt-8 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-6">
              {dashboardModule.highlights.map((point, i) => (
                <div key={point} className="flex items-start gap-3">
                  <span className="font-mono text-xs font-semibold text-blue-600 mt-0.5 shrink-0">
                    01.{i + 1}
                  </span>
                  <p className="text-sm text-slate-700 leading-relaxed">{point}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. MODULE 02: STUDENT MANAGEMENT (TEXT LEFT / SCREENSHOT RIGHT) */}
      <section
        id="module-02"
        className="bg-white py-16 sm:py-20 border-b border-slate-200 scroll-mt-16"
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)] gap-10 lg:gap-12 items-center">
            <div className="space-y-5">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-bold text-blue-700">
                  {studentModule.number}
                </span>
                <span className="w-4 h-px bg-slate-300" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {studentModule.category}
                </span>
              </div>

              <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-bold text-[#0A1628] tracking-[-0.02em]">
                {studentModule.number}. {studentModule.title}
              </h3>

              <p className="text-base text-slate-600 leading-[1.65]">
                {studentModule.description}
              </p>

              <ul className="space-y-2.5 pt-3 border-t border-slate-200">
                {studentModule.highlights.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                  >
                    <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(1)}
                  className="h-9 inline-flex items-center gap-2 px-4 rounded border border-slate-300 bg-white hover:border-blue-600 hover:text-blue-600 text-xs font-semibold text-slate-700 transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>View Full Screen</span>
                </button>
              </div>
            </div>

            <div className="w-full">
              <ProductFrame
                src={studentModule.image}
                alt={studentModule.alt}
                title={studentModule.title}
                onOpen={() => setLightboxIndex(1)}
                variant="light"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. MODULE 03: ATTENDANCE MANAGEMENT (SCREENSHOT LEFT / TEXT RIGHT) */}
      <section
        id="module-03"
        className="bg-[#F8FAFC] py-16 sm:py-20 border-b border-slate-200 scroll-mt-16"
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] gap-10 lg:gap-12 items-center">
            <div className="w-full lg:order-1 order-2">
              <ProductFrame
                src={attendanceModule.image}
                alt={attendanceModule.alt}
                title={attendanceModule.title}
                onOpen={() => setLightboxIndex(2)}
                variant="light"
              />
            </div>

            <div className="space-y-5 lg:order-2 order-1">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-bold text-blue-700">
                  {attendanceModule.number}
                </span>
                <span className="w-4 h-px bg-slate-300" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {attendanceModule.category}
                </span>
              </div>

              <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-bold text-[#0A1628] tracking-[-0.02em]">
                {attendanceModule.number}. {attendanceModule.title}
              </h3>

              <p className="text-base text-slate-600 leading-[1.65]">
                {attendanceModule.description}
              </p>

              <ul className="space-y-2.5 pt-3 border-t border-slate-200">
                {attendanceModule.highlights.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                  >
                    <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(2)}
                  className="h-9 inline-flex items-center gap-2 px-4 rounded border border-slate-300 bg-white hover:border-blue-600 hover:text-blue-600 text-xs font-semibold text-slate-700 transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>View Full Screen</span>
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. MODULE 04: FEE MANAGEMENT (STRUCTURED LEDGER LIST + SCREENSHOT) */}
      <section
        id="module-04"
        className="bg-white py-16 sm:py-20 border-b border-slate-200 scroll-mt-16"
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)] gap-10 lg:gap-12 items-center">
            <div className="space-y-5">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-bold text-blue-700">
                  {feeModule.number}
                </span>
                <span className="w-4 h-px bg-slate-300" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {feeModule.category}
                </span>
              </div>

              <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-bold text-[#0A1628] tracking-[-0.02em]">
                {feeModule.number}. {feeModule.title}
              </h3>

              <p className="text-base text-slate-600 leading-[1.65]">
                {feeModule.description}
              </p>

              <div className="border-t border-slate-200 divide-y divide-slate-200">
                {feeModule.highlights.map((point) => (
                  <div
                    key={point}
                    className="py-3 flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                  >
                    <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(3)}
                  className="h-9 inline-flex items-center gap-2 px-4 rounded border border-slate-300 bg-white hover:border-blue-600 hover:text-blue-600 text-xs font-semibold text-slate-700 transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>View Full Screen</span>
                </button>
              </div>
            </div>

            <div className="w-full">
              <ProductFrame
                src={feeModule.image}
                alt={feeModule.alt}
                title={feeModule.title}
                onOpen={() => setLightboxIndex(3)}
                variant="light"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. MODULE 05: STAFF MANAGEMENT (SCREENSHOT LEFT / TEXT RIGHT) */}
      <section
        id="module-05"
        className="bg-[#F8FAFC] py-16 sm:py-20 border-b border-slate-200 scroll-mt-16"
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] gap-10 lg:gap-12 items-center">
            <div className="w-full lg:order-1 order-2">
              <ProductFrame
                src={staffModule.image}
                alt={staffModule.alt}
                title={staffModule.title}
                onOpen={() => setLightboxIndex(4)}
                variant="light"
              />
            </div>

            <div className="space-y-5 lg:order-2 order-1">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-bold text-blue-700">
                  {staffModule.number}
                </span>
                <span className="w-4 h-px bg-slate-300" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {staffModule.category}
                </span>
              </div>

              <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-bold text-[#0A1628] tracking-[-0.02em]">
                {staffModule.number}. {staffModule.title}
              </h3>

              <p className="text-base text-slate-600 leading-[1.65]">
                {staffModule.description}
              </p>

              <ul className="space-y-2.5 pt-3 border-t border-slate-200">
                {staffModule.highlights.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                  >
                    <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(4)}
                  className="h-9 inline-flex items-center gap-2 px-4 rounded border border-slate-300 bg-white hover:border-blue-600 hover:text-blue-600 text-xs font-semibold text-slate-700 transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>View Full Screen</span>
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. SCHOOL COLLABORATION SECTION (WITH AUTHENTIC SCHOOL PHOTOGRAPHY) */}
      <section
        id="collaboration"
        className="bg-white py-16 sm:py-22 border-b border-slate-200 scroll-mt-16"
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6">
              <div className="rounded-lg overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
                <img
                  src="/images/school-collaboration.jpg"
                  alt="School principal and administrator reviewing daily campus operations together"
                  loading="lazy"
                  className="w-full h-auto block object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
                  Built With School Leadership
                </span>
              </div>

              <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0A1628] tracking-[-0.025em] leading-tight">
                Shaped Around How Schools Actually Operate.
              </h2>

              <p className="text-base text-slate-600 leading-[1.7]">
                School OS was designed alongside principals, office administrators, and class teachers to replace fragmented spreadsheets and paper registers with one clear system.
              </p>

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-5 border-t border-slate-200">
                <div className="pt-3 space-y-1">
                  <h4 className="text-sm font-semibold text-[#0A1628]">
                    For Principals &amp; Management
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Daily visibility into attendance, fee collections, and pending registers without waiting for end-of-day reports.
                  </p>
                </div>
                <div className="pt-3 space-y-1">
                  <h4 className="text-sm font-semibold text-[#0A1628]">
                    For Teachers &amp; Office Staff
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Fast classroom attendance marking, printable dual-copy fee receipts, and role-scoped access for every team member.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. PSSR TECHNOLOGIES COMPANY INTRODUCTION */}
      <section
        id="about"
        className={`py-14 sm:py-16 border-b scroll-mt-16 transition-colors ${
          isLight
            ? 'bg-[#F8FAFC] text-[#0A1628] border-slate-200'
            : 'bg-[#0F1E36] text-white border-slate-800'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="w-16 h-16 rounded-lg bg-white border border-slate-200 p-2 flex items-center justify-center shrink-0 shadow-xs">
                <img
                  src="/pssr-logo.png"
                  alt="PSSR Technologies"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="space-y-1.5">
                <p
                  className={`text-xs font-semibold uppercase tracking-[0.14em] ${
                    isLight ? 'text-blue-700' : 'text-blue-400'
                  }`}
                >
                  Built by PSSR Technologies
                </p>
                <h2
                  className={`font-['Plus_Jakarta_Sans',sans-serif] text-xl sm:text-2xl font-bold tracking-tight ${
                    isLight ? 'text-[#0A1628]' : 'text-white'
                  }`}
                >
                  Practical Software for Modern Educational Institutions.
                </h2>
                <p
                  className={`text-sm leading-relaxed max-w-2xl ${
                    isLight ? 'text-slate-600' : 'text-slate-300'
                  }`}
                >
                  PSSR Technologies builds reliable, multi-tenant school infrastructure focused on clarity, data ownership, and everyday usability for K-12 campuses.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate('/portal')}
                className={`h-10 inline-flex items-center gap-2 px-4 text-xs font-semibold border rounded transition-colors ${
                  isLight
                    ? 'bg-white hover:bg-slate-50 text-[#0A1628] border-slate-300'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-white border-slate-700'
                }`}
              >
                <LogIn className={`w-3.5 h-3.5 ${isLight ? 'text-blue-600' : 'text-blue-400'}`} />
                <span>Access School Portal</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/register-school')}
                className="h-10 inline-flex items-center gap-2 px-4 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
              >
                <span>Register Your School</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 9. CONTACT & DEMO REQUEST SECTION */}
      <section
        id="request-demo"
        className={`py-16 sm:py-22 scroll-mt-16 transition-colors ${
          isLight ? 'bg-white text-[#0A1628]' : 'bg-[#0A1628] text-white'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Info Column */}
            <div className="lg:col-span-5 space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
                <span
                  className={`text-xs font-semibold uppercase tracking-[0.14em] ${
                    isLight ? 'text-blue-700' : 'text-blue-400'
                  }`}
                >
                  Request a Demo
                </span>
              </div>

              <h2
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${
                  isLight ? 'text-[#0A1628]' : 'text-white'
                }`}
              >
                See School OS With Your Team.
              </h2>

              <p
                className={`text-base leading-relaxed ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                Schedule a focused walkthrough for your principal, management committee, and office staff.
              </p>

              <div
                className={`space-y-3 pt-4 border-t text-sm ${
                  isLight
                    ? 'border-slate-200 text-slate-700'
                    : 'border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Mail className={`w-4 h-4 shrink-0 ${isLight ? 'text-blue-600' : 'text-blue-400'}`} />
                  <a
                    href="mailto:pssr0930@gmail.com"
                    className="hover:underline"
                  >
                    pssr0930@gmail.com
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className={`w-4 h-4 shrink-0 ${isLight ? 'text-blue-600' : 'text-blue-400'}`} />
                  <a href="tel:+919121454554" className="hover:underline">
                    +91 91214 54554
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className={`w-4 h-4 shrink-0 ${isLight ? 'text-blue-600' : 'text-blue-400'}`} />
                  <span>PSSR Technologies · Kakinada, Andhra Pradesh</span>
                </div>
              </div>
            </div>

            {/* Right Structured Demo Form */}
            <div className="lg:col-span-7">
              <div
                className={`rounded-lg border p-6 sm:p-8 ${
                  isLight
                    ? 'bg-[#F8FAFC] border-slate-200 text-slate-900'
                    : 'bg-[#111E35] border-slate-800 text-white'
                }`}
              >
                {demoSubmitted ? (
                  <div className="py-8 text-center space-y-4">
                    <div
                      className={`w-12 h-12 rounded-full border flex items-center justify-center mx-auto ${
                        isLight
                          ? 'bg-blue-50 border-blue-200 text-blue-600'
                          : 'bg-blue-950/70 border-blue-800 text-blue-400'
                      }`}
                    >
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold">
                      Demo Request Received
                    </h3>
                    <p
                      className={`text-sm max-w-md mx-auto leading-relaxed ${
                        isLight ? 'text-slate-600' : 'text-slate-300'
                      }`}
                    >
                      Thank you, <span className="font-semibold">{demoForm.name}</span>. Our team at PSSR Technologies will reach out shortly to schedule a walkthrough for{' '}
                      <span className="font-semibold">{demoForm.schoolName}</span>.
                    </p>
                    <button
                      type="button"
                      onClick={resetDemoForm}
                      className="h-10 px-5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded transition-colors"
                    >
                      Submit Another Request
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleDemoSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          className={`block text-xs font-medium mb-1.5 ${
                            isLight ? 'text-slate-700' : 'text-slate-300'
                          }`}
                        >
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
                          className={`w-full h-10 px-3 text-sm border rounded focus:outline-none focus:border-blue-600 ${
                            isLight
                              ? 'bg-white border-slate-300 text-slate-900'
                              : 'bg-[#0A1628] border-slate-700 text-white placeholder:text-slate-500'
                          }`}
                        />
                      </div>

                      <div>
                        <label
                          className={`block text-xs font-medium mb-1.5 ${
                            isLight ? 'text-slate-700' : 'text-slate-300'
                          }`}
                        >
                          School / Institution Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={demoForm.schoolName}
                          onChange={(e) =>
                            setDemoForm({
                              ...demoForm,
                              schoolName: e.target.value
                            })
                          }
                          placeholder="e.g. Vidya Bharati High School"
                          className={`w-full h-10 px-3 text-sm border rounded focus:outline-none focus:border-blue-600 ${
                            isLight
                              ? 'bg-white border-slate-300 text-slate-900'
                              : 'bg-[#0A1628] border-slate-700 text-white placeholder:text-slate-500'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          className={`block text-xs font-medium mb-1.5 ${
                            isLight ? 'text-slate-700' : 'text-slate-300'
                          }`}
                        >
                          Your Role
                        </label>
                        <select
                          value={demoForm.role}
                          onChange={(e) =>
                            setDemoForm({ ...demoForm, role: e.target.value })
                          }
                          className={`w-full h-10 px-3 text-sm border rounded focus:outline-none focus:border-blue-600 ${
                            isLight
                              ? 'bg-white border-slate-300 text-slate-900'
                              : 'bg-[#0A1628] border-slate-700 text-white'
                          }`}
                        >
                          <option>Principal / Management</option>
                          <option>Administrator</option>
                          <option>Trustee / Director</option>
                        </select>
                      </div>

                      <div>
                        <label
                          className={`block text-xs font-medium mb-1.5 ${
                            isLight ? 'text-slate-700' : 'text-slate-300'
                          }`}
                        >
                          Student Strength
                        </label>
                        <select
                          value={demoForm.studentCount}
                          onChange={(e) =>
                            setDemoForm({
                              ...demoForm,
                              studentCount: e.target.value
                            })
                          }
                          className={`w-full h-10 px-3 text-sm border rounded focus:outline-none focus:border-blue-600 ${
                            isLight
                              ? 'bg-white border-slate-300 text-slate-900'
                              : 'bg-[#0A1628] border-slate-700 text-white'
                          }`}
                        >
                          <option>Under 250 students</option>
                          <option>250 - 1,000 students</option>
                          <option>1,000+ students</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        className={`block text-xs font-medium mb-1.5 ${
                          isLight ? 'text-slate-700' : 'text-slate-300'
                        }`}
                      >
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
                        className={`w-full h-10 px-3 text-sm border rounded focus:outline-none focus:border-blue-600 ${
                          isLight
                            ? 'bg-white border-slate-300 text-slate-900'
                            : 'bg-[#0A1628] border-slate-700 text-white placeholder:text-slate-500'
                        }`}
                      />
                    </div>

                    <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span
                        className={`text-xs ${
                          isLight ? 'text-slate-500' : 'text-slate-400'
                        }`}
                      >
                        We respond within one business day.
                      </span>
                      <button
                        type="submit"
                        className="h-10 px-6 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded transition-colors inline-flex items-center justify-center gap-2"
                      >
                        <span>Request a Demo</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        className={`border-t transition-colors ${
          isLight
            ? 'bg-[#F8FAFC] text-slate-600 border-slate-200'
            : 'bg-[#07101E] text-slate-400 border-slate-800'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <GraduationCap className={`w-4 h-4 ${isLight ? 'text-blue-600' : 'text-blue-400'}`} />
            <span className={`font-semibold ${isLight ? 'text-[#0A1628]' : 'text-slate-200'}`}>
              School OS
            </span>
            <span>•</span>
            <span>PSSR Technologies</span>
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
            <span>© 2026 PSSR Technologies</span>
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
            className="relative max-w-6xl w-full bg-[#0D1117] border border-slate-700 rounded-lg overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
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
    </div>
  );
};

export default SaasLandingPage;
