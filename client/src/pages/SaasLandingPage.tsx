import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  ArrowRight,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  LogIn,
  Menu,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Pause,
  Play,
  ExternalLink,
  MessageSquare,
  Printer,
  Check,
  Scissors
} from 'lucide-react';
import api from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from '../components/ThemeToggle';

interface CarouselSlide {
  number: string;
  shortLabel: string;
  title: string;
  description: string;
  image: string;
  alt: string;
}

interface VerifiedSchool {
  id: string;
  name: string;
  schoolCode: string;
  city?: string;
  logoUrl?: string;
}

const CAROUSEL_SLIDES: CarouselSlide[] = [
  {
    number: '01',
    shortLabel: 'Dashboard',
    title: 'Main Dashboard',
    description:
      'A unified daily overview of enrolled students, teaching staff, attendance status, daily fee collection, and items requiring attention.',
    image: '/screenshots/dashboard.png',
    alt: 'School OS Main Dashboard showing student headcount, teaching staff, daily fee collection, and attendance overview'
  },
  {
    number: '02',
    shortLabel: 'Students',
    title: 'Student Management',
    description:
      'Centralized student directory with class-wise filtering, registration numbers, parent contact details, attendance rate, and fee status.',
    image: '/screenshots/students.png',
    alt: 'School OS Student Management directory with class filters, parent contact details, attendance, and fee status'
  },
  {
    number: '03',
    shortLabel: 'Attendance',
    title: 'Attendance Management',
    description:
      'Class and section attendance marking with Present, Absent, and Late toggles and bulk class controls.',
    image: '/screenshots/attendance.png',
    alt: 'School OS Attendance Management view with class and section selectors and student status toggles'
  },
  {
    number: '04',
    shortLabel: 'Fees',
    title: 'Fee Management',
    description:
      'Track total revenue collected, outstanding dues, payment method distribution, and class-wise fee collection progress.',
    image: '/screenshots/fees.png',
    alt: 'School OS Fee Dashboard showing total revenue collected, outstanding dues, and class-wise fee breakdown'
  },
  {
    number: '05',
    shortLabel: 'Bulk SMS',
    title: 'Bulk SMS & Broadcast',
    description:
      'Select recipients, load ready-to-use school presets, compose parent announcements, and send SMS communications from one portal.',
    image: '/screenshots/sms.png',
    alt: 'School OS Bulk SMS Broadcast and Presets Portal for parent announcements and fee reminders'
  },
  {
    number: '06',
    shortLabel: 'Staff',
    title: 'Staff Management',
    description:
      'Organize teaching and non-teaching staff records, employee IDs, designations, login credentials, and role-based permissions.',
    image: '/screenshots/staff.png',
    alt: 'School OS Staff and Teacher Directory showing employee IDs, roles, and permissions'
  }
];

const NAV_SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About School OS' },
  { id: 'features', label: 'Features' },
  { id: 'collaborations', label: 'Our Collaborations' },
  { id: 'pssr', label: 'PSSR Technologies' },
  { id: 'contact', label: 'Contact' }
];

const PSSR_SERVICES = [
  {
    title: 'Custom Software Development',
    detail:
      'Software engineered around your organization’s operational workflows, internal rules, and reporting needs.'
  },
  {
    title: 'Web Application Development',
    detail:
      'Fast, responsive browser applications built with modern TypeScript, React, and dependable backend APIs.'
  },
  {
    title: 'Business Management Systems',
    detail:
      'Centralized portals for customer records, billing, staff operations, and role-based access control.'
  },
  {
    title: 'Workflow Automation',
    detail:
      'Practical automation for notifications, SMS alerts, document generation, and repetitive office tasks.'
  },
  {
    title: 'Digital Transformation Solutions',
    detail:
      'Structured digital infrastructure that replaces scattered spreadsheets and manual paper registers.'
  },
  {
    title: 'Custom Application Development',
    detail:
      'Tailored multi-tenant platforms and long-term product engineering for startups and growing enterprises.'
  }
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
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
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

export const SaasLandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { isLight } = useTheme();

  // Carousel State
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isCarouselHovered, setIsCarouselHovered] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Navigation State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<string>('home');

  // Verified Schools State
  const [verifiedSchools, setVerifiedSchools] = useState<VerifiedSchool[]>([
    {
      id: 'ec18034a-1640-4e97-a5c2-097a36152a8b',
      name: 'Murthy High School',
      schoolCode: 'MHS',
      city: 'Kakinada',
      logoUrl: '/pssr-logo.png'
    }
  ]);

  // Contact & Enquiry Form State
  const [enquiryForm, setEnquiryForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    organization: '',
    enquiryType: 'School OS' as
      | 'School OS'
      | 'Custom Software'
      | 'Web Development'
      | 'Automation'
      | 'Other',
    description: '',
    website: ''
  });
  const [isSubmittingEnquiry, setIsSubmittingEnquiry] = useState(false);
  const [enquiryError, setEnquiryError] = useState('');
  const [enquirySuccess, setEnquirySuccess] = useState<{
    message: string;
    enquiryId: string;
  } | null>(null);

  // Fetch verified schools from backend
  useEffect(() => {
    const fetchVerifiedSchools = async () => {
      try {
        const res = await api.get('/schools/public-list');
        if (
          res.data.success &&
          Array.isArray(res.data.schools) &&
          res.data.schools.length > 0
        ) {
          setVerifiedSchools(res.data.schools);
        }
      } catch {
        // Keep verified baseline fallback
      }
    };
    fetchVerifiedSchools();
  }, []);

  // Auto-advance carousel only when enabled & not hovered
  useEffect(() => {
    if (!isAutoPlaying || isCarouselHovered || lightboxIndex !== null) return;
    const timer = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, isCarouselHovered, lightboxIndex]);

  // Active nav tracking on scroll
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY + 140;
      let current = 'home';
      for (const item of NAV_SECTIONS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollY) {
          current = item.id;
        }
      }
      setActiveNav(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % CAROUSEL_SLIDES.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex]);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    setActiveNav(id);
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleManualSlide = (nextIdx: number) => {
    setIsAutoPlaying(false);
    setCurrentSlide((nextIdx + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length);
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnquiryError('');
    setEnquirySuccess(null);

    if (enquiryForm.fullName.trim().length < 2) {
      setEnquiryError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiryForm.email.trim())) {
      setEnquiryError('Please enter a valid email address.');
      return;
    }
    if (enquiryForm.phone.trim().length < 7) {
      setEnquiryError('Please enter a valid phone number.');
      return;
    }
    if (enquiryForm.description.trim().length < 10) {
      setEnquiryError(
        'Please describe your project or requirement (at least 10 characters).'
      );
      return;
    }

    setIsSubmittingEnquiry(true);
    try {
      const res = await api.post('/enquiries', {
        fullName: enquiryForm.fullName.trim(),
        email: enquiryForm.email.trim(),
        phone: enquiryForm.phone.trim(),
        organization: enquiryForm.organization.trim(),
        enquiryType: enquiryForm.enquiryType,
        description: enquiryForm.description.trim(),
        website: enquiryForm.website
      });

      if (res.data?.success) {
        setEnquirySuccess({
          message:
            res.data.message ||
            'Thank you for reaching out! Your enquiry has been received. Our team will get in touch with you.',
          enquiryId: res.data.data?.enquiryId || ''
        });
        setEnquiryForm({
          fullName: '',
          email: '',
          phone: '',
          organization: '',
          enquiryType: 'School OS',
          description: '',
          website: ''
        });
      } else {
        setEnquiryError(
          res.data?.message || 'Unable to submit enquiry. Please try again.'
        );
      }
    } catch (err: any) {
      const serverMsg = err.response?.data?.message;
      setEnquiryError(
        serverMsg ||
          'Unable to reach the server right now. Please try again or contact us directly.'
      );
    } finally {
      setIsSubmittingEnquiry(false);
    }
  };

  const activeSlide = CAROUSEL_SLIDES[currentSlide];

  // Unified Surface & Typography Tokens
  const surfacePrimary = isLight
    ? 'bg-white text-[#0A1628] border-slate-200'
    : 'bg-[#0A1628] text-white border-slate-800';
  const surfaceSecondary = isLight
    ? 'bg-[#F8FAFC] text-[#0A1628] border-slate-200'
    : 'bg-[#0F1E36] text-white border-slate-800';
  const cardSurface = isLight
    ? 'bg-white border-slate-200'
    : 'bg-[#111E35] border-slate-800';
  const mutedText = isLight ? 'text-slate-600' : 'text-slate-300';
  const subtleText = isLight ? 'text-slate-500' : 'text-slate-400';
  const headingText = isLight ? 'text-[#0A1628]' : 'text-white';
  const accentText = isLight ? 'text-blue-700' : 'text-blue-400';

  return (
    <div
      className={`min-h-screen font-sans antialiased overflow-x-hidden transition-colors ${
        isLight ? 'bg-white text-[#0A1628]' : 'bg-[#0A1628] text-white'
      }`}
    >
      {/* NAVIGATION BAR */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-sm transition-colors ${
          isLight
            ? 'bg-white/95 border-slate-200'
            : 'bg-[#0A1628]/95 border-slate-800'
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* PSSR & School OS Branding */}
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="flex items-center gap-3 text-left focus:outline-none shrink-0"
          >
            <div className="w-9 h-9 rounded bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0">
              <img
                src="/pssr-logo.png"
                alt="PSSR Technologies"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span
                className={`font-['Plus_Jakarta_Sans',sans-serif] font-bold text-[15px] tracking-tight block leading-tight ${headingText}`}
              >
                School OS
              </span>
              <span className={`text-[11px] font-medium block leading-tight ${subtleText}`}>
                by PSSR Technologies
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1 text-[13px] font-medium">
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
              className="h-9 inline-flex items-center gap-2 px-4 text-[13px] font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>School Login</span>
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
            className={`xl:hidden border-t px-5 py-4 space-y-1 ${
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
              className={`pt-3 mt-2 border-t ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <button
                type="button"
                onClick={() => navigate('/portal')}
                className="w-full h-10 px-4 text-sm font-semibold text-white bg-blue-600 rounded flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>School Login</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 1. HERO SECTION */}
      <section id="home" className={`border-b transition-colors ${surfacePrimary}`}>
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
                <span
                  className={`text-xs font-semibold uppercase tracking-[0.14em] ${accentText}`}
                >
                  School OS · PSSR Technologies
                </span>
              </div>

              <h1
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-[-0.03em] leading-[1.1] ${headingText}`}
              >
                Simplify School Management. Connect Everything in One Place.
              </h1>

              <p className={`text-base sm:text-[17px] leading-[1.65] ${mutedText}`}>
                School OS is a smart school management platform designed to simplify everyday school operations—from student records and attendance to fee collection, digital receipts, and parent communication.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToSection('showcase')}
                  className="h-11 inline-flex items-center gap-2 px-6 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded transition-colors"
                >
                  <span>Explore School OS</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className={`h-11 inline-flex items-center gap-2 px-6 border text-sm font-medium rounded transition-colors ${
                    isLight
                      ? 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-300'
                      : 'bg-slate-900/60 hover:bg-slate-800 text-slate-100 border-slate-700'
                  }`}
                >
                  <span>Contact Us</span>
                </button>
              </div>
            </div>

            {/* Right Single Product Preview (7 cols) */}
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
                className={`group relative rounded-lg border bg-[#0D1117] overflow-hidden cursor-zoom-in transition-all duration-300 ${
                  isLight
                    ? 'border-slate-300 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.18)] hover:border-blue-600'
                    : 'border-slate-700 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)] hover:border-blue-400'
                }`}
              >
                <div className="h-8 px-3.5 flex items-center justify-between border-b bg-[#111927] border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-slate-600" />
                    <span className="w-2 h-2 rounded-full bg-slate-600" />
                    <span className="w-2 h-2 rounded-full bg-slate-600" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-400">
                    School OS — Admin Dashboard
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 group-hover:text-blue-400 transition-colors">
                    <Maximize2 className="w-3 h-3" />
                    <span className="hidden sm:inline">Expand</span>
                  </span>
                </div>
                <img
                  src="/screenshots/dashboard.png"
                  alt="School OS Admin Dashboard"
                  className="w-full h-auto block"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SCHOOL OS INTRODUCTION */}
      <section
        id="about"
        className={`py-16 sm:py-20 border-b scroll-mt-16 transition-colors ${surfaceSecondary}`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
                <span
                  className={`text-xs font-semibold uppercase tracking-[0.14em] ${accentText}`}
                >
                  About School OS
                </span>
              </div>
              <h2
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${headingText}`}
              >
                Everything Your School Needs. One Simple Platform.
              </h2>
              <p className={`text-base leading-[1.7] ${mutedText}`}>
                Schools often manage student records, attendance, fee payments, parent communication, and staff administration across multiple paper registers, separate spreadsheets, and disconnected processes.
              </p>
              <p className={`text-sm leading-[1.7] ${mutedText}`}>
                School OS brings these everyday operations together in one organised platform so principals, office staff, and teachers work from the same reliable information.
              </p>
            </div>

            <div className="lg:col-span-7">
              <div
                className={`rounded-lg border divide-y ${cardSurface} ${
                  isLight ? 'divide-slate-200' : 'divide-slate-800'
                }`}
              >
                {[
                  'Less repetitive manual work across office and teaching staff',
                  'Organised student and staff information in one searchable system',
                  'Easier daily attendance tracking across classes and sections',
                  'Better fee collection management with clear student balances',
                  'Professional A4 fee documentation for parents and school records',
                  'Faster bulk SMS communication with parents',
                  'Better visibility into everyday school operations'
                ].map((benefit, idx) => (
                  <div
                    key={benefit}
                    className="px-5 py-3.5 flex items-center gap-3.5 text-sm"
                  >
                    <span className={`font-mono text-xs font-bold shrink-0 ${accentText}`}>
                      0{idx + 1}
                    </span>
                    <span className={headingText}>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. HIGHLIGHTED FEATURE A: BULK SMS */}
      <section
        id="features"
        className={`py-16 sm:py-22 border-b scroll-mt-16 transition-colors ${surfacePrimary}`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-12">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Copy & Use Cases */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Featured capability · Bulk SMS</span>
              </div>

              <h2
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${headingText}`}
              >
                Reach Parents. Keep Everyone Informed.
              </h2>

              <p className={`text-base leading-[1.7] ${mutedText}`}>
                Stay connected with parents through bulk SMS communication. Send important school updates and announcements without having to contact parents individually.
              </p>

              {/* Simple Visual Flow */}
              <div
                className={`p-4 rounded-lg border flex flex-wrap items-center gap-2 text-xs font-semibold ${cardSurface}`}
              >
                <span className={`px-2.5 py-1 rounded bg-blue-600/10 ${accentText}`}>
                  1. Select recipients
                </span>
                <ArrowRight className={`w-3.5 h-3.5 ${subtleText}`} />
                <span className={`px-2.5 py-1 rounded bg-blue-600/10 ${accentText}`}>
                  2. Prepare message
                </span>
                <ArrowRight className={`w-3.5 h-3.5 ${subtleText}`} />
                <span className={`px-2.5 py-1 rounded bg-blue-600/10 ${accentText}`}>
                  3. Send communication
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div className="space-y-2">
                  <h3 className={`text-xs font-semibold uppercase tracking-wider ${subtleText}`}>
                    Practical Use Cases
                  </h3>
                  <ul className={`space-y-1.5 text-sm ${mutedText}`}>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>Important school announcements</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>Holiday and event notifications</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>Fee payment reminders</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>Attendance-related communication</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>Examination &amp; PTM schedule updates</span>
                    </li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className={`text-xs font-semibold uppercase tracking-wider ${subtleText}`}>
                    Key Benefits
                  </h3>
                  <ul className={`space-y-1.5 text-sm ${mutedText}`}>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>Save time vs. individual phone calls</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>Reach all parents or specific classes</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>Keep families updated reliably</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>Organised school communication</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Right: Message Preview + Authentic SMS Portal Screenshot */}
            <div className="lg:col-span-6 space-y-5">
              {/* Realistic School Announcement SMS Preview */}
              <div
                className={`rounded-lg border p-5 space-y-3 ${cardSurface}`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-semibold ${headingText}`}>
                    Example Parent Announcement Preview
                  </span>
                  <span className={`font-mono text-[11px] ${subtleText}`}>
                    Target: All Parents / Class-Wise
                  </span>
                </div>
                <div
                  className={`p-4 rounded border text-sm leading-relaxed font-sans ${
                    isLight
                      ? 'bg-[#F8FAFC] border-slate-200 text-slate-800'
                      : 'bg-[#0A1628] border-slate-800 text-slate-200'
                  }`}
                >
                  &ldquo;Dear Parents, Murthy High School will hold the Parent-Teacher Meeting (PTM) this Saturday from 9:30 AM to 12:30 PM. Kindly attend with your ward&apos;s progress card.&rdquo;
                </div>
              </div>

              {/* Authentic Bulk SMS Interface Screenshot */}
              <div
                onClick={() => setLightboxIndex(4)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setLightboxIndex(4);
                  }
                }}
                aria-label="Enlarge Bulk SMS Portal screenshot"
                className={`group relative rounded-lg border bg-[#0D1117] overflow-hidden cursor-zoom-in transition-all ${
                  isLight
                    ? 'border-slate-300 shadow-md hover:border-blue-600'
                    : 'border-slate-700 shadow-xl hover:border-blue-400'
                }`}
              >
                <div className="h-8 px-3.5 flex items-center justify-between border-b bg-[#111927] border-slate-800">
                  <span className="text-[11px] font-medium text-slate-300">
                    School OS — Bulk SMS Broadcast &amp; Presets Portal
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 group-hover:text-blue-400">
                    <Maximize2 className="w-3 h-3" />
                    <span>Expand</span>
                  </span>
                </div>
                <img
                  src="/screenshots/sms.png"
                  alt="School OS Bulk SMS Broadcast Portal"
                  loading="lazy"
                  className="w-full h-auto block"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. HIGHLIGHTED FEATURE B: PROFESSIONAL A4 FEE RECEIPTS */}
      <section
        className={`py-16 sm:py-22 border-b transition-colors ${surfaceSecondary}`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Authentic A4 Dual-Copy Fee Receipt Document Preview (7 cols) */}
            <div className="lg:col-span-7 order-2 lg:order-1">
              <div className="bg-white text-slate-900 rounded-lg border border-slate-300 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.2)] p-4 sm:p-5 space-y-3">
                {/* Print Header Bar */}
                <div className="flex items-center justify-between text-[11px] text-slate-500 pb-2 border-b border-slate-200">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                    <Printer className="w-3.5 h-3.5 text-blue-600" />
                    <span>A4 Dual-Copy Printable Fee Receipt</span>
                  </span>
                  <span className="font-mono">A4 Portrait · 2 Copies / Sheet</span>
                </div>

                {/* Actual Receipt Half (Modeled directly on PrintableReceipt.tsx) */}
                <div className="border border-slate-300 rounded p-4 space-y-3 bg-white">
                  {/* School Header & Receipt No */}
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-2.5 border-b border-slate-300">
                    <div className="flex items-center gap-2.5">
                      <img
                        src="/pssr-logo.png"
                        alt="Murthy High School"
                        className="w-9 h-9 object-contain rounded border border-slate-200 p-0.5 bg-white shrink-0"
                      />
                      <div>
                        <p className="font-bold text-xs text-slate-900 uppercase tracking-tight">
                          Murthy High School
                        </p>
                        <p className="text-[10px] text-slate-600">
                          Sarpavaram Police Station Road, Kakinada • Ph: 9121454554
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="inline-block px-2 py-0.5 rounded bg-slate-900 text-white text-[9px] font-bold tracking-wider uppercase">
                        PARENT COPY
                      </span>
                      <p className="text-[11px] font-mono font-bold text-slate-900 mt-1">
                        Receipt: REC-2026-014
                      </p>
                      <p className="text-[10px] text-slate-600">Date: 28 Nov 2026</p>
                    </div>
                  </div>

                  {/* Student & Payment Metadata */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] bg-slate-50 p-2.5 rounded border border-slate-200">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Student Name</span>
                      <span className="font-semibold text-slate-900">Palika Pavan</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Reg. No</span>
                      <span className="font-mono font-semibold text-slate-900">REG-0001</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Class &amp; Section</span>
                      <span className="font-semibold text-slate-900">LKG · Sec A</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Payment Mode</span>
                      <span className="font-semibold text-slate-900">UPI / Digital</span>
                    </div>
                  </div>

                  {/* Fee Breakdown Table */}
                  <div className="border border-slate-200 rounded overflow-hidden text-[11px]">
                    <div className="grid grid-cols-12 bg-slate-100 px-3 py-1.5 font-semibold text-slate-700 border-b border-slate-200">
                      <span className="col-span-8">Fee Particulars</span>
                      <span className="col-span-4 text-right">Amount (INR)</span>
                    </div>
                    <div className="divide-y divide-slate-200">
                      <div className="grid grid-cols-12 px-3 py-1.5 text-slate-700">
                        <span className="col-span-8">Annual Tuition Fee</span>
                        <span className="col-span-4 text-right font-mono">₹ 12,900</span>
                      </div>
                      <div className="grid grid-cols-12 px-3 py-1.5 text-slate-700">
                        <span className="col-span-8">Term &amp; Examination Fee</span>
                        <span className="col-span-4 text-right font-mono">₹ 2,580</span>
                      </div>
                      <div className="grid grid-cols-12 px-3 py-1.5 text-slate-700">
                        <span className="col-span-8">Books &amp; Activity Fee</span>
                        <span className="col-span-4 text-right font-mono">₹ 1,720</span>
                      </div>
                    </div>
                  </div>

                  {/* Totals & Balance */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px]">
                    <div className="p-2 rounded bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 block text-[10px]">Total Payable</span>
                      <span className="font-mono font-bold text-slate-900">₹ 17,200</span>
                    </div>
                    <div className="p-2 rounded bg-emerald-50 border border-emerald-200">
                      <span className="text-emerald-700 block text-[10px]">Amount Paid</span>
                      <span className="font-mono font-bold text-emerald-800">₹ 17,200</span>
                    </div>
                    <div className="p-2 rounded bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 block text-[10px]">Remaining Balance</span>
                      <span className="font-mono font-bold text-slate-900">₹ 0</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 text-[10px] text-slate-600">
                    <span>
                      In Words: <strong className="text-slate-800">Rupees Seventeen Thousand Two Hundred Only</strong>
                    </span>
                    <span className="font-semibold text-slate-800">Authorised Signatory</span>
                  </div>
                </div>

                {/* Perforation Cut Line + School Copy Header */}
                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <Scissors className="w-3 h-3 shrink-0" />
                  <div className="flex-1 border-t border-dashed border-slate-300" />
                  <span>SCHOOL COPY BELOW ON PRINTED A4 SHEET</span>
                  <div className="flex-1 border-t border-dashed border-slate-300" />
                </div>
              </div>
            </div>

            {/* Right Copy (5 cols) */}
            <div className="lg:col-span-5 space-y-5 order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                <Printer className="w-3.5 h-3.5" />
                <span>Featured capability · A4 Fee Receipts</span>
              </div>

              <h2
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${headingText}`}
              >
                Professional A4 Fee Receipts. Clear Records. Better Trust.
              </h2>

              <p className={`text-base leading-[1.7] ${mutedText}`}>
                Generate professional A4-sized fee receipts for school fee payments. Give parents a clear, properly formatted payment document while keeping fee records organised.
              </p>

              <ul className={`space-y-2 text-sm pt-2 border-t ${isLight ? 'border-slate-200' : 'border-slate-800'} ${mutedText}`}>
                {[
                  'Dual-copy A4 receipt format (Parent Copy & School Copy)',
                  'Displays school branding, receipt number, student & class details',
                  'Shows fee particulars, payment mode, amount paid, and balance',
                  'Consistent formatting for instant printing or PDF download'
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. OTHER CORE MODULES (C–G) */}
      <section
        className={`py-16 sm:py-20 border-b transition-colors ${surfacePrimary}`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-10">
          <Reveal className="max-w-2xl space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
              <span
                className={`text-xs font-semibold uppercase tracking-[0.14em] ${accentText}`}
              >
                Core School Modules
              </span>
            </div>
            <h2
              className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] ${headingText}`}
            >
              Complete Everyday Administration
            </h2>
          </Reveal>

          {/* Varied Grid for C, D, E, F, G */}
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* C. Student Management */}
            <div className={`lg:col-span-6 rounded-lg border p-6 sm:p-7 space-y-3 ${cardSurface}`}>
              <span className={`font-mono text-xs font-bold ${accentText}`}>
                C · STUDENT MANAGEMENT
              </span>
              <h3
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold ${headingText}`}
              >
                Every Student Record, Organised in One Place.
              </h3>
              <p className={`text-sm leading-relaxed ${mutedText}`}>
                Maintain student profiles, registration numbers, parent phone numbers, class and section organisation, and quick lookup—reducing dependency on scattered paper records.
              </p>
            </div>

            {/* D. Attendance Management */}
            <div className={`lg:col-span-6 rounded-lg border p-6 sm:p-7 space-y-3 ${cardSurface}`}>
              <span className={`font-mono text-xs font-bold ${accentText}`}>
                D · ATTENDANCE MANAGEMENT
              </span>
              <h3
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold ${headingText}`}
              >
                Attendance Tracking Made Simpler.
              </h3>
              <p className={`text-sm leading-relaxed ${mutedText}`}>
                Mark daily student attendance per class and section with Present, Absent, or Late status toggles, view class totals at a glance, and reduce manual register maintenance.
              </p>
            </div>

            {/* E. Fee Management */}
            <div className={`lg:col-span-4 rounded-lg border p-6 space-y-3 ${cardSurface}`}>
              <span className={`font-mono text-xs font-bold ${accentText}`}>
                E · FEE MANAGEMENT
              </span>
              <h3
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold ${headingText}`}
              >
                Manage School Fees with Better Clarity.
              </h3>
              <p className={`text-sm leading-relaxed ${mutedText}`}>
                Organise fee structures, track student-wise payments and payment history, view outstanding balances, and generate A4 receipts directly from recorded payments.
              </p>
            </div>

            {/* F. Staff Management */}
            <div className={`lg:col-span-4 rounded-lg border p-6 space-y-3 ${cardSurface}`}>
              <span className={`font-mono text-xs font-bold ${accentText}`}>
                F · STAFF MANAGEMENT
              </span>
              <h3
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold ${headingText}`}
              >
                Keep Staff Information Organised.
              </h3>
              <p className={`text-sm leading-relaxed ${mutedText}`}>
                Manage teaching and non-teaching staff records, employee IDs, designations, login credentials, and role-based permissions from one directory.
              </p>
            </div>

            {/* G. School Administration */}
            <div className={`lg:col-span-4 rounded-lg border p-6 space-y-3 ${cardSurface}`}>
              <span className={`font-mono text-xs font-bold ${accentText}`}>
                G · SCHOOL ADMINISTRATION
              </span>
              <h3
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold ${headingText}`}
              >
                A Better View of Everyday School Operations.
              </h3>
              <p className={`text-sm leading-relaxed ${mutedText}`}>
                Access school settings, academic year configuration, and campus-wide operational summaries from a single administrative portal.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. PRODUCT SHOWCASE CAROUSEL */}
      <section
        id="showcase"
        className={`py-16 sm:py-20 border-b scroll-mt-16 transition-colors ${surfaceSecondary}`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
              <div className="space-y-3 max-w-2xl">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
                  <span
                    className={`text-xs font-semibold uppercase tracking-[0.14em] ${accentText}`}
                  >
                    Product Showcase
                  </span>
                </div>
                <h2
                  className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] ${headingText}`}
                >
                  Take a Closer Look at School OS.
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAutoPlaying((prev) => !prev)}
                  className={`h-9 px-3 rounded border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                    isLight
                      ? 'border-slate-300 bg-white hover:bg-slate-50 text-slate-700'
                      : 'border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200'
                  }`}
                >
                  {isAutoPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-blue-500" />
                      <span>Auto</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleManualSlide(currentSlide - 1)}
                  className={`h-9 w-9 rounded border inline-flex items-center justify-center transition-colors ${
                    isLight
                      ? 'border-slate-300 bg-white hover:border-blue-600 hover:text-blue-600 text-slate-700'
                      : 'border-slate-700 bg-slate-900 hover:border-blue-400 hover:text-blue-400 text-slate-200'
                  }`}
                  aria-label="Previous screenshot"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleManualSlide(currentSlide + 1)}
                  className={`h-9 w-9 rounded border inline-flex items-center justify-center transition-colors ${
                    isLight
                      ? 'border-slate-300 bg-white hover:border-blue-600 hover:text-blue-600 text-slate-700'
                      : 'border-slate-700 bg-slate-900 hover:border-blue-400 hover:text-blue-400 text-slate-200'
                  }`}
                  aria-label="Next screenshot"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 6-Slide Selector Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-5">
              {CAROUSEL_SLIDES.map((slide, idx) => {
                const isActive = idx === currentSlide;
                return (
                  <button
                    key={slide.number}
                    type="button"
                    onClick={() => handleManualSlide(idx)}
                    className={`h-10 px-3 rounded border text-xs font-medium flex items-center gap-2 transition-colors text-left ${
                      isActive
                        ? 'bg-blue-600 text-white border-blue-600'
                        : isLight
                          ? 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                          : 'bg-[#111E35] hover:bg-slate-800 text-slate-300 border-slate-800'
                    }`}
                  >
                    <span
                      className={`font-mono text-[11px] font-bold ${
                        isActive ? 'text-blue-100' : accentText
                      }`}
                    >
                      {slide.number}
                    </span>
                    <span className="truncate">{slide.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Carousel Main Frame */}
            <div
              onMouseEnter={() => setIsCarouselHovered(true)}
              onMouseLeave={() => setIsCarouselHovered(false)}
              className={`rounded-lg border bg-[#0D1117] overflow-hidden shadow-[0_20px_50px_-15px_rgba(15,23,42,0.2)] ${
                isLight ? 'border-slate-300' : 'border-slate-700'
              }`}
            >
              <div className="h-9 px-4 flex items-center justify-between border-b bg-[#111927] border-slate-800">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
                </div>
                <span className="text-xs font-medium text-slate-300 truncate px-3">
                  {activeSlide.number}. {activeSlide.title}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(currentSlide)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-blue-400 transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Full Screen</span>
                </button>
              </div>

              <div
                onClick={() => setLightboxIndex(currentSlide)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setLightboxIndex(currentSlide);
                  }
                }}
                className="relative overflow-hidden cursor-zoom-in bg-[#0D1117]"
              >
                <div
                  className="flex transition-transform duration-500 ease-out"
                  style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                >
                  {CAROUSEL_SLIDES.map((slide) => (
                    <div key={slide.number} className="w-full shrink-0">
                      <img
                        src={slide.image}
                        alt={slide.alt}
                        className="w-full h-auto block"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 max-w-3xl">
                <div className="flex items-center gap-2">
                  <span className={`font-mono text-xs font-bold ${accentText}`}>
                    {activeSlide.number}
                  </span>
                  <h3 className={`text-base font-bold ${headingText}`}>
                    {activeSlide.title}
                  </h3>
                </div>
                <p className={`text-sm leading-relaxed ${mutedText}`}>
                  {activeSlide.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(currentSlide)}
                className={`h-9 px-4 rounded border text-xs font-semibold inline-flex items-center gap-2 shrink-0 transition-colors ${
                  isLight
                    ? 'border-slate-300 bg-white hover:border-blue-600 hover:text-blue-600 text-slate-700'
                    : 'border-slate-700 bg-slate-900 hover:border-blue-400 hover:text-blue-400 text-slate-200'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>View Full Screen</span>
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. WHY CHOOSE SCHOOL OS & HOW IT WORKS */}
      <section className={`py-16 sm:py-20 border-b transition-colors ${surfacePrimary}`}>
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-16">
          {/* Why Choose School OS */}
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
                <span
                  className={`text-xs font-semibold uppercase tracking-[0.14em] ${accentText}`}
                >
                  Why Choose School OS
                </span>
              </div>
              <h2
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-bold tracking-[-0.02em] ${headingText}`}
              >
                A Practical Alternative to Disconnected Registers.
              </h2>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              {[
                'Centralised school information',
                'Easier everyday administration',
                'Better organised fee records',
                'Professional A4 fee receipts',
                'Convenient bulk SMS communication',
                'Less repetitive manual work',
                'A more organised approach to school operations'
              ].map((point) => (
                <div
                  key={point}
                  className={`p-4 rounded-lg border flex items-center gap-3 ${cardSurface}`}
                >
                  <Check className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className={headingText}>{point}</span>
                </div>
              ))}
            </div>
          </Reveal>

          {/* How It Works */}
          <Reveal className="pt-12 border-t border-slate-200/20 space-y-8">
            <div className="space-y-2">
              <span
                className={`text-xs font-semibold uppercase tracking-[0.14em] ${accentText}`}
              >
                How It Works
              </span>
              <h2
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-bold tracking-[-0.02em] ${headingText}`}
              >
                From Daily Sign-In to Parent Communication
              </h2>
            </div>

            <div
              className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 rounded-lg border overflow-hidden ${
                isLight
                  ? 'border-slate-200 bg-slate-200 gap-px'
                  : 'border-slate-800 bg-slate-800 gap-px'
              }`}
            >
              {[
                {
                  step: '01',
                  title: 'School access',
                  desc: 'Authorised school administrators and teachers sign in through their dedicated campus portal.'
                },
                {
                  step: '02',
                  title: 'Manage information',
                  desc: 'Organise student records, staff directories, class rosters, and daily attendance in one place.'
                },
                {
                  step: '03',
                  title: 'Handle payments',
                  desc: 'Record fee payments and generate dual-copy A4 fee receipts for parents and school archives.'
                },
                {
                  step: '04',
                  title: 'Communicate',
                  desc: 'Use bulk SMS to send timely school announcements, fee reminders, and holiday updates.'
                }
              ].map((item) => (
                <div
                  key={item.step}
                  className={`p-6 space-y-2 ${isLight ? 'bg-white' : 'bg-[#0F1E36]'}`}
                >
                  <span className={`font-mono text-xs font-bold ${accentText}`}>
                    STEP {item.step}
                  </span>
                  <h3 className={`text-base font-bold ${headingText}`}>{item.title}</h3>
                  <p className={`text-xs leading-relaxed ${mutedText}`}>{item.desc}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. OUR COLLABORATIONS (VERIFIED SCHOOLS ONLY) */}
      <section
        id="collaborations"
        className={`py-16 sm:py-20 border-b scroll-mt-16 transition-colors ${surfaceSecondary}`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <div
                className={`rounded-lg overflow-hidden border ${
                  isLight ? 'border-slate-200 bg-slate-100' : 'border-slate-800 bg-slate-900'
                }`}
              >
                <img
                  src="/images/school-collaboration.jpg"
                  alt="School leadership and administration collaborating on School OS"
                  loading="lazy"
                  className="w-full h-auto block object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
                  <span
                    className={`text-xs font-semibold uppercase tracking-[0.14em] ${accentText}`}
                  >
                    Our Collaborations
                  </span>
                </div>
                <h2
                  className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${headingText}`}
                >
                  Working Together with Educational Institutions.
                </h2>
                <p className={`text-base leading-[1.7] ${mutedText}`}>
                  School OS is developed in direct collaboration with active school leadership and office teams—ensuring every workflow matches real campus operations.
                </p>
              </div>

              <div
                className={`space-y-3 pt-4 border-t ${
                  isLight ? 'border-slate-200' : 'border-slate-800'
                }`}
              >
                <span
                  className={`text-xs font-semibold uppercase tracking-wider block ${subtleText}`}
                >
                  Verified Institution on School OS
                </span>
                {verifiedSchools.map((school) => (
                  <div
                    key={school.id || school.schoolCode}
                    className={`flex items-center justify-between gap-4 p-4 rounded-lg border ${cardSurface}`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded bg-white border border-slate-200 p-1.5 flex items-center justify-center shrink-0">
                        <img
                          src={school.logoUrl || '/pssr-logo.png'}
                          alt={school.name}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = '/pssr-logo.png';
                          }}
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className={`font-semibold text-sm truncate ${headingText}`}>
                          {school.name}
                        </h4>
                        <p className={`text-xs ${subtleText}`}>
                          Code:{' '}
                          <span className={`font-mono font-semibold ${accentText}`}>
                            {school.schoolCode}
                          </span>
                          {school.city ? ` · ${school.city}` : ''}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/school/${school.schoolCode}`)}
                      className={`h-8 px-3 rounded border text-xs font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors ${
                        isLight
                          ? 'border-slate-300 bg-white hover:border-blue-600 hover:text-blue-600 text-slate-700'
                          : 'border-slate-700 bg-slate-900 hover:border-blue-400 hover:text-blue-400 text-slate-200'
                      }`}
                    >
                      <span>Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 9. PSSR TECHNOLOGIES — COMPANY INTRODUCTION */}
      <section
        id="pssr"
        className={`py-16 sm:py-22 border-b scroll-mt-16 transition-colors ${
          isLight ? 'bg-[#0A1628] text-white border-slate-800' : 'bg-[#07101E] text-white border-slate-800'
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-12">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded bg-white p-1.5 flex items-center justify-center shrink-0">
                  <img
                    src="/pssr-logo.png"
                    alt="PSSR Technologies"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-400 block">
                    PSSR Technologies
                  </span>
                  <span className="text-xs text-slate-400">
                    Software &amp; Digital Solutions Startup
                  </span>
                </div>
              </div>

              <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight text-white">
                More Than Software. We Build Solutions for Real-World Needs.
              </h2>

              <p className="text-base leading-[1.7] text-slate-300 max-w-2xl">
                PSSR Technologies is a growing software startup focused on creating practical digital solutions. School OS is one of our products, but our vision goes beyond education. We are interested in working with businesses, institutions, startups, and organisations across different industries to turn their ideas and operational requirements into useful software.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-lg border border-slate-700 bg-[#111E35] p-6 sm:p-7 space-y-4">
                <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold text-white leading-snug">
                  Have an Idea? Let&apos;s Build It Together.
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Every solution can be designed around your organisation&apos;s specific requirements—from internal business portals to full web applications.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEnquiryForm((prev) => ({
                      ...prev,
                      enquiryType: 'Custom Software'
                    }));
                    scrollToSection('contact');
                  }}
                  className="h-10 w-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>Start a Conversation</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 rounded-lg border border-slate-800 bg-slate-800 gap-px overflow-hidden">
              {PSSR_SERVICES.map((service) => (
                <div key={service.title} className="p-6 space-y-2 bg-[#0F1E36]">
                  <h4 className="text-sm font-semibold text-white">{service.title}</h4>
                  <p className="text-xs leading-relaxed text-slate-300">{service.detail}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 10. CONTACT AND ENQUIRY SECTION */}
      <section
        id="contact"
        className={`py-16 sm:py-22 scroll-mt-16 transition-colors ${surfacePrimary}`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
                <span
                  className={`text-xs font-semibold uppercase tracking-[0.14em] ${accentText}`}
                >
                  Contact Us
                </span>
              </div>

              <h2
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${headingText}`}
              >
                Let&apos;s Talk About What You Need.
              </h2>

              <p className={`text-base leading-relaxed ${mutedText}`}>
                Whether you are interested in School OS or looking for a custom software solution, tell us what you have in mind. Our team will get in touch.
              </p>

              <div
                className={`space-y-3 pt-4 border-t text-sm ${
                  isLight
                    ? 'border-slate-200 text-slate-700'
                    : 'border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Mail className={`w-4 h-4 shrink-0 ${accentText}`} />
                  <a href="mailto:pssr0930@gmail.com" className="hover:underline">
                    pssr0930@gmail.com
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className={`w-4 h-4 shrink-0 ${accentText}`} />
                  <a href="tel:+919121454554" className="hover:underline">
                    +91 91214 54554
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className={`w-4 h-4 shrink-0 ${accentText}`} />
                  <span>PSSR Technologies · Kakinada, Andhra Pradesh</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div
                className={`rounded-lg border p-6 sm:p-8 ${
                  isLight
                    ? 'bg-[#F8FAFC] border-slate-200 text-slate-900'
                    : 'bg-[#111E35] border-slate-800 text-white'
                }`}
              >
                {enquirySuccess ? (
                  <div className="py-8 text-center space-y-4">
                    <div
                      className={`w-12 h-12 rounded-full border flex items-center justify-center mx-auto ${
                        isLight
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                          : 'bg-emerald-950/60 border-emerald-800 text-emerald-400'
                      }`}
                    >
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold">Enquiry Received</h3>
                    <p className={`text-sm max-w-md mx-auto leading-relaxed ${mutedText}`}>
                      {enquirySuccess.message}
                    </p>
                    {enquirySuccess.enquiryId && (
                      <p className={`text-xs font-mono ${accentText}`}>
                        Reference ID: {enquirySuccess.enquiryId}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => setEnquirySuccess(null)}
                      className="h-10 px-5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded transition-colors"
                    >
                      Send Another Enquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleEnquirySubmit} className="space-y-4" noValidate>
                    {enquiryError && (
                      <div className="p-3 rounded border border-red-300 bg-red-50 text-red-700 text-xs font-medium flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{enquiryError}</span>
                      </div>
                    )}

                    {/* Honeypot Anti-Spam Field */}
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="enquiry-website">Website</label>
                      <input
                        id="enquiry-website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={enquiryForm.website}
                        onChange={(e) =>
                          setEnquiryForm({ ...enquiryForm, website: e.target.value })
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="enquiry-fullName"
                          className={`block text-xs font-medium mb-1.5 ${
                            isLight ? 'text-slate-700' : 'text-slate-300'
                          }`}
                        >
                          Full Name *
                        </label>
                        <input
                          id="enquiry-fullName"
                          type="text"
                          required
                          value={enquiryForm.fullName}
                          onChange={(e) =>
                            setEnquiryForm({ ...enquiryForm, fullName: e.target.value })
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
                          htmlFor="enquiry-email"
                          className={`block text-xs font-medium mb-1.5 ${
                            isLight ? 'text-slate-700' : 'text-slate-300'
                          }`}
                        >
                          Email Address *
                        </label>
                        <input
                          id="enquiry-email"
                          type="email"
                          required
                          value={enquiryForm.email}
                          onChange={(e) =>
                            setEnquiryForm({ ...enquiryForm, email: e.target.value })
                          }
                          placeholder="name@organization.com"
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
                          htmlFor="enquiry-phone"
                          className={`block text-xs font-medium mb-1.5 ${
                            isLight ? 'text-slate-700' : 'text-slate-300'
                          }`}
                        >
                          Phone Number *
                        </label>
                        <input
                          id="enquiry-phone"
                          type="tel"
                          required
                          value={enquiryForm.phone}
                          onChange={(e) =>
                            setEnquiryForm({ ...enquiryForm, phone: e.target.value })
                          }
                          placeholder="+91 98765 43210"
                          className={`w-full h-10 px-3 text-sm border rounded focus:outline-none focus:border-blue-600 ${
                            isLight
                              ? 'bg-white border-slate-300 text-slate-900'
                              : 'bg-[#0A1628] border-slate-700 text-white placeholder:text-slate-500'
                          }`}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="enquiry-organization"
                          className={`block text-xs font-medium mb-1.5 ${
                            isLight ? 'text-slate-700' : 'text-slate-300'
                          }`}
                        >
                          Organisation Name (Optional)
                        </label>
                        <input
                          id="enquiry-organization"
                          type="text"
                          value={enquiryForm.organization}
                          onChange={(e) =>
                            setEnquiryForm({
                              ...enquiryForm,
                              organization: e.target.value
                            })
                          }
                          placeholder="School or company name"
                          className={`w-full h-10 px-3 text-sm border rounded focus:outline-none focus:border-blue-600 ${
                            isLight
                              ? 'bg-white border-slate-300 text-slate-900'
                              : 'bg-[#0A1628] border-slate-700 text-white placeholder:text-slate-500'
                          }`}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-type"
                        className={`block text-xs font-medium mb-1.5 ${
                          isLight ? 'text-slate-700' : 'text-slate-300'
                        }`}
                      >
                        Enquiry Type *
                      </label>
                      <select
                        id="enquiry-type"
                        value={enquiryForm.enquiryType}
                        onChange={(e) =>
                          setEnquiryForm({
                            ...enquiryForm,
                            enquiryType: e.target.value as any
                          })
                        }
                        className={`w-full h-10 px-3 text-sm border rounded focus:outline-none focus:border-blue-600 ${
                          isLight
                            ? 'bg-white border-slate-300 text-slate-900'
                            : 'bg-[#0A1628] border-slate-700 text-white'
                        }`}
                      >
                        <option value="School OS">School OS Enquiry</option>
                        <option value="Custom Software">Custom Software Development</option>
                        <option value="Web Development">Web Application Development</option>
                        <option value="Automation">Business Automation</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-description"
                        className={`block text-xs font-medium mb-1.5 ${
                          isLight ? 'text-slate-700' : 'text-slate-300'
                        }`}
                      >
                        Message / Project Requirements *
                      </label>
                      <textarea
                        id="enquiry-description"
                        rows={4}
                        required
                        value={enquiryForm.description}
                        onChange={(e) =>
                          setEnquiryForm({
                            ...enquiryForm,
                            description: e.target.value
                          })
                        }
                        placeholder="Tell us about your school or software requirements..."
                        className={`w-full p-3 text-sm border rounded focus:outline-none focus:border-blue-600 ${
                          isLight
                            ? 'bg-white border-slate-300 text-slate-900'
                            : 'bg-[#0A1628] border-slate-700 text-white placeholder:text-slate-500'
                        }`}
                      />
                    </div>

                    <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span className={`text-xs ${subtleText}`}>
                        Saved directly to our team&apos;s Agent Portal.
                      </span>
                      <button
                        type="submit"
                        disabled={isSubmittingEnquiry}
                        className="h-10 px-6 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded transition-colors inline-flex items-center justify-center gap-2"
                      >
                        <span>
                          {isSubmittingEnquiry ? 'Submitting...' : 'Submit Enquiry'}
                        </span>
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

      {/* FOOTER (NO PUBLIC REGISTRATION LINKS) */}
      <footer
        className={`border-t transition-colors ${
          isLight
            ? 'bg-[#F8FAFC] text-slate-600 border-slate-200'
            : 'bg-[#07101E] text-slate-400 border-slate-800'
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-start text-xs">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/pssr-logo.png"
                alt="PSSR Technologies"
                className="w-7 h-7 rounded bg-white border border-slate-200 p-0.5 object-contain"
              />
              <span className={`font-semibold text-sm ${headingText}`}>
                PSSR Technologies
              </span>
            </div>
            <p className={`leading-relaxed max-w-sm ${mutedText}`}>
              Building practical digital products and custom software solutions, including School OS for modern educational institutions.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2">
            <p className={`font-semibold uppercase tracking-wider text-[11px] ${headingText}`}>
              Navigation
            </p>
            <div className="grid grid-cols-2 gap-y-1.5 gap-x-4">
              {NAV_SECTIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="text-left hover:underline"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => navigate('/portal')}
                className="text-left hover:underline"
              >
                School Login
              </button>
              <button
                type="button"
                onClick={() => navigate('/agent/login')}
                className="text-left hover:underline"
              >
                Agent Portal
              </button>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2">
            <p className={`font-semibold uppercase tracking-wider text-[11px] ${headingText}`}>
              Contact
            </p>
            <p>pssr0930@gmail.com</p>
            <p>+91 91214 54554</p>
            <p>Kakinada, Andhra Pradesh</p>
          </div>
        </div>

        <div
          className={`border-t py-4 px-5 sm:px-8 text-center text-[11px] ${
            isLight ? 'border-slate-200 text-slate-500' : 'border-slate-800 text-slate-500'
          }`}
        >
          © 2026 PSSR Technologies. All rights reserved.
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
                  {CAROUSEL_SLIDES[lightboxIndex].number}.{' '}
                  {CAROUSEL_SLIDES[lightboxIndex].title}
                </h4>
                <p className="text-xs text-slate-400 truncate">
                  {CAROUSEL_SLIDES[lightboxIndex].description}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + CAROUSEL_SLIDES.length) %
                        CAROUSEL_SLIDES.length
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
                    setLightboxIndex((lightboxIndex + 1) % CAROUSEL_SLIDES.length)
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
                src={CAROUSEL_SLIDES[lightboxIndex].image}
                alt={CAROUSEL_SLIDES[lightboxIndex].alt}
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
