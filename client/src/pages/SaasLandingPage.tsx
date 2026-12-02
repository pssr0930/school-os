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
  ExternalLink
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
    title: 'School Dashboard',
    description:
      'A unified daily overview of enrolled students, teaching staff, attendance health, today’s fee collection, and items requiring attention.',
    image: '/screenshots/dashboard.png',
    alt: 'School OS Admin Dashboard showing student headcount, teaching staff, daily fee collection, attendance rate, and executive insights'
  },
  {
    number: '02',
    shortLabel: 'Students',
    title: 'Student Management',
    description:
      'Centralized student directory with class-wise filtering, registration numbers, parent contact details, attendance rate, and fee status.',
    image: '/screenshots/students.png',
    alt: 'School OS Student Management directory with class filters, parent contact details, attendance percentage, and fee status'
  },
  {
    number: '03',
    shortLabel: 'Attendance',
    title: 'Attendance Management',
    description:
      'Class and section attendance marking with one-click Present, Absent, and Late toggles, bulk actions, and parent absence SMS alerts.',
    image: '/screenshots/attendance.png',
    alt: 'School OS Attendance Management view with class and section selectors, bulk attendance controls, and absence SMS'
  },
  {
    number: '04',
    shortLabel: 'Fees',
    title: 'Fee Management',
    description:
      'Track total revenue collected, outstanding dues, payment method distribution across UPI and cash, and class-wise fee progress.',
    image: '/screenshots/fees.png',
    alt: 'School OS Fee Dashboard showing total revenue collected, outstanding dues, payment method distribution, and class-wise breakdown'
  },
  {
    number: '05',
    shortLabel: 'Staff',
    title: 'Staff Management',
    description:
      'Organize teaching and non-teaching staff records, employee IDs, designations, login credentials, and role-based permissions.',
    image: '/screenshots/staff.png',
    alt: 'School OS Staff and Teacher Directory showing employee IDs, roles, active status, credentials, and permissions'
  }
];

const NAV_SECTIONS = [
  { id: 'what-is-school-os', label: 'Overview' },
  { id: 'explore', label: 'Product Tour' },
  { id: 'features', label: 'Features' },
  { id: 'pssr', label: 'PSSR Technologies' }
];

const SCHOOL_OS_FEATURES = [
  {
    number: '01',
    title: 'Student Management',
    description:
      'Maintain admissions, registration numbers, parent phone numbers, class assignments, and year-end promotions in one searchable directory.',
    slideIndex: 1
  },
  {
    number: '02',
    title: 'Attendance Management',
    description:
      'Mark Present, Absent, or Late status per class and date, monitor unmarked registers, and trigger automated parent absence SMS alerts.',
    slideIndex: 2
  },
  {
    number: '03',
    title: 'Fee Management',
    description:
      'Configure class-wise tuition, admission, exam, and book fees, apply approved concessions, and track targets against outstanding dues.',
    slideIndex: 3
  },
  {
    number: '04',
    title: 'Payment Management',
    description:
      'Record UPI/QR, bank transfer, and cash payments with transaction references and generate printable A4 dual-copy receipts.',
    slideIndex: 3
  },
  {
    number: '05',
    title: 'Staff Management',
    description:
      'Manage teaching and non-teaching staff with dedicated employee IDs, credentials, and granular role-based permission controls.',
    slideIndex: 4
  },
  {
    number: '06',
    title: 'School Administration',
    description:
      'Customize school branding, academic years, SMS cutoff times, and parent broadcast campaigns—isolated per campus code.',
    slideIndex: 0
  }
];

const PSSR_SERVICES = [
  {
    title: 'Custom Software Development',
    detail:
      'End-to-end software engineered around your operational workflows, internal rules, and reporting needs.'
  },
  {
    title: 'Web Application Development',
    detail:
      'Fast, responsive browser applications built with modern TypeScript, React, and scalable backend APIs.'
  },
  {
    title: 'Business Management Systems',
    detail:
      'Centralized portals for customer records, billing, inventory, staff operations, and role-based access.'
  },
  {
    title: 'Workflow Automation',
    detail:
      'Automated notifications, SMS alerts, receipt generation, and approval pipelines that reduce manual work.'
  },
  {
    title: 'Digital Solutions',
    detail:
      'Practical digital infrastructure that replaces fragmented spreadsheets and paper registers across teams.'
  },
  {
    title: 'Tailored Software Products',
    detail:
      'Dedicated multi-tenant platforms and long-term product engineering for startups and growing enterprises.'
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
  const [activeNav, setActiveNav] = useState<string>('what-is-school-os');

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
    website: '' // Honeypot anti-spam field
  });
  const [isSubmittingEnquiry, setIsSubmittingEnquiry] = useState(false);
  const [enquiryError, setEnquiryError] = useState('');
  const [enquirySuccess, setEnquirySuccess] = useState<{
    message: string;
    enquiryId: string;
  } | null>(null);

  // Fetch verified schools from backend public list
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

  // Auto-advance carousel only when enabled and not hovered/paused
  useEffect(() => {
    if (!isAutoPlaying || isCarouselHovered || lightboxIndex !== null) return;
    const timer = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, isCarouselHovered, lightboxIndex]);

  // Active nav tracking
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY + 140;
      let current = 'what-is-school-os';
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

  // Unified Section Surface Tokens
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
      {/* CLEAN NAVIGATION BAR */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-sm transition-colors ${
          isLight
            ? 'bg-white/95 border-slate-200'
            : 'bg-[#0A1628]/95 border-slate-800'
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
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
                className={`font-['Plus_Jakarta_Sans',sans-serif] font-bold text-[15px] tracking-tight block leading-tight ${headingText}`}
              >
                School OS
              </span>
              <span className={`text-[11px] font-medium block leading-tight ${subtleText}`}>
                by PSSR Technologies
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links (4 concise items) */}
          <nav className="hidden lg:flex items-center gap-1 text-[13px] font-medium">
            {NAV_SECTIONS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`px-3.5 py-1.5 rounded transition-colors relative ${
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
                    <span className="absolute bottom-0 left-3.5 right-3.5 h-[2px] bg-blue-600" />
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
              onClick={() => scrollToSection('contact')}
              className="h-9 inline-flex items-center gap-2 px-4 text-[13px] font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors"
            >
              <span>Contact Us</span>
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
            className={`lg:hidden border-t px-5 py-4 space-y-1 ${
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
                onClick={() => scrollToSection('contact')}
                className="w-full h-10 px-4 text-sm font-semibold text-white bg-blue-600 rounded"
              >
                Contact Us
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 1. HERO SECTION — CLEAN, BALANCED & PRODUCT-FOCUSED (NO SCREENSHOTS) */}
      <section className={`border-b transition-colors ${surfacePrimary}`}>
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Main Pitch (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
                <span
                  className={`text-xs font-semibold uppercase tracking-[0.16em] ${accentText}`}
                >
                  School OS · By PSSR Technologies
                </span>
              </div>

              <h1
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-[-0.03em] leading-[1.08] ${headingText}`}
              >
                A Smarter Way to Manage Your School.
              </h1>

              <p className={`text-base sm:text-lg leading-[1.7] max-w-2xl ${mutedText}`}>
                School OS is an integrated school management platform designed to simplify everyday school operations. From student records and attendance to fee collection and staff management, bring everything together in one organized system.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => scrollToSection('explore')}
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

            {/* Right Structured Summary Panel (5 cols — text-based architectural index, no screenshots) */}
            <div className="lg:col-span-5">
              <div
                className={`rounded-lg border divide-y ${cardSurface} ${
                  isLight ? 'divide-slate-200' : 'divide-slate-800'
                }`}
              >
                <div className="p-5 space-y-1">
                  <span className={`font-mono text-[11px] font-semibold ${accentText}`}>
                    01 · CENTRALIZED RECORDS
                  </span>
                  <h2 className={`text-sm font-semibold ${headingText}`}>
                    Students, Classes &amp; Parent Directory
                  </h2>
                  <p className={`text-xs leading-relaxed ${mutedText}`}>
                    Unified student profiles, class rosters, and guardian contacts without duplicate spreadsheets.
                  </p>
                </div>

                <div className="p-5 space-y-1">
                  <span className={`font-mono text-[11px] font-semibold ${accentText}`}>
                    02 · DAILY OPERATIONS
                  </span>
                  <h2 className={`text-sm font-semibold ${headingText}`}>
                    Attendance, Fees &amp; Dual-Copy Receipts
                  </h2>
                  <p className={`text-xs leading-relaxed ${mutedText}`}>
                    Fast classroom roll call, absence SMS alerts, and clear UPI, bank, and cash fee ledgers.
                  </p>
                </div>

                <div className="p-5 space-y-1">
                  <span className={`font-mono text-[11px] font-semibold ${accentText}`}>
                    03 · ROLE-BASED PORTALS
                  </span>
                  <h2 className={`text-sm font-semibold ${headingText}`}>
                    Dedicated Admin &amp; Teacher Access
                  </h2>
                  <p className={`text-xs leading-relaxed ${mutedText}`}>
                    Each school operates under its own campus code with granular staff permissions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHAT IS SCHOOL OS? */}
      <section
        id="what-is-school-os"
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
                  What Is School OS?
                </span>
              </div>
              <h2
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${headingText}`}
              >
                One Operating System for Everyday School Administration.
              </h2>
              <p className={`text-base leading-[1.7] ${mutedText}`}>
                Most schools run on a mix of paper registers, separate spreadsheets, and disconnected billing tools—making simple daily questions harder to answer than they should be.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className={`rounded-lg border p-5 space-y-2 ${cardSurface}`}>
                <span className={`font-mono text-xs font-semibold ${accentText}`}>01</span>
                <h3 className={`text-sm font-semibold ${headingText}`}>
                  Centralized System
                </h3>
                <p className={`text-xs leading-relaxed ${mutedText}`}>
                  Student profiles, attendance logs, and fee ledgers live together so departments never reconcile duplicate lists.
                </p>
              </div>

              <div className={`rounded-lg border p-5 space-y-2 ${cardSurface}`}>
                <span className={`font-mono text-xs font-semibold ${accentText}`}>02</span>
                <h3 className={`text-sm font-semibold ${headingText}`}>
                  Simpler Daily Work
                </h3>
                <p className={`text-xs leading-relaxed ${mutedText}`}>
                  Teachers mark attendance in seconds, office staff issue fee receipts immediately, and principals see live status.
                </p>
              </div>

              <div className={`rounded-lg border p-5 space-y-2 ${cardSurface}`}>
                <span className={`font-mono text-xs font-semibold ${accentText}`}>03</span>
                <h3 className={`text-sm font-semibold ${headingText}`}>
                  Connected Roles
                </h3>
                <p className={`text-xs leading-relaxed ${mutedText}`}>
                  Separate Administrator and Staff portals ensure every team member sees the exact tools they need.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. PRODUCT SCREENSHOT CAROUSEL — "EXPLORE SCHOOL OS" */}
      <section
        id="explore"
        className={`py-16 sm:py-20 border-b scroll-mt-16 transition-colors ${surfacePrimary}`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal>
            {/* Header + Slide Tabs */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
              <div className="space-y-3 max-w-2xl">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
                  <span
                    className={`text-xs font-semibold uppercase tracking-[0.14em] ${accentText}`}
                  >
                    Inside the Application
                  </span>
                </div>
                <h2
                  className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] ${headingText}`}
                >
                  Explore School OS
                </h2>
                <p className={`text-base leading-relaxed ${mutedText}`}>
                  Step through the live School OS modules used by school administrators and staff.
                </p>
              </div>

              {/* Arrow + Autoplay Controls */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAutoPlaying((prev) => !prev)}
                  className={`h-9 px-3 rounded border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                    isLight
                      ? 'border-slate-300 bg-white hover:bg-slate-50 text-slate-700'
                      : 'border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200'
                  }`}
                  aria-label={isAutoPlaying ? 'Pause slideshow' : 'Play slideshow'}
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

            {/* Clean 5-Module Selector Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-5">
              {CAROUSEL_SLIDES.map((slide, idx) => {
                const isActive = idx === currentSlide;
                return (
                  <button
                    key={slide.number}
                    type="button"
                    onClick={() => handleManualSlide(idx)}
                    aria-label={`Show ${slide.title}`}
                    className={`h-10 px-3 rounded border text-xs font-medium flex items-center gap-2 transition-colors text-left ${
                      isActive
                        ? 'bg-blue-600 text-white border-blue-600'
                        : isLight
                          ? 'bg-[#F8FAFC] hover:bg-slate-100 text-slate-700 border-slate-200'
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
                aria-label={`View ${activeSlide.title} full screen`}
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

            {/* Active Slide Caption */}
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

      {/* 4. FEATURES SECTION — STRUCTURED 2×3 ARCHITECTURAL MATRIX */}
      <section
        id="features"
        className={`py-16 sm:py-20 border-b scroll-mt-16 transition-colors ${surfaceSecondary}`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-10">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
                <span
                  className={`text-xs font-semibold uppercase tracking-[0.14em] ${accentText}`}
                >
                  Core Capabilities
                </span>
              </div>
              <h2
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] ${headingText}`}
              >
                Built for Every Part of School Operations
              </h2>
            </div>
            <p className={`text-sm max-w-md leading-relaxed ${mutedText}`}>
              Six integrated modules keeping academic records, daily attendance, and financial ledgers aligned.
            </p>
          </Reveal>

          <Reveal>
            <div
              className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 rounded-lg border overflow-hidden ${
                isLight
                  ? 'border-slate-200 bg-slate-200 gap-px'
                  : 'border-slate-800 bg-slate-800 gap-px'
              }`}
            >
              {SCHOOL_OS_FEATURES.map((feat) => (
                <div
                  key={feat.number}
                  className={`p-7 flex flex-col justify-between gap-5 transition-colors ${
                    isLight
                      ? 'bg-white hover:bg-slate-50/80'
                      : 'bg-[#0A1628] hover:bg-[#0F1E36]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <span className={`font-mono text-xs font-bold block ${accentText}`}>
                      {feat.number}
                    </span>
                    <h3
                      className={`font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold ${headingText}`}
                    >
                      {feat.title}
                    </h3>
                    <p className={`text-sm leading-relaxed ${mutedText}`}>
                      {feat.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      handleManualSlide(feat.slideIndex);
                      scrollToSection('explore');
                    }}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold self-start transition-colors ${
                      isLight
                        ? 'text-blue-600 hover:text-blue-700'
                        : 'text-blue-400 hover:text-blue-300'
                    }`}
                  >
                    <span>View in Product Tour</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. SCHOOL COLLABORATIONS (VERIFIED SCHOOLS ONLY) */}
      <section
        id="collaborations"
        className={`py-16 sm:py-20 border-b scroll-mt-16 transition-colors ${surfacePrimary}`}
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
                  alt="School principal and administrator collaborating on daily campus operations"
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
                    School Collaborations
                  </span>
                </div>
                <h2
                  className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${headingText}`}
                >
                  Built in Collaboration With Active Campuses.
                </h2>
                <p className={`text-base leading-[1.7] ${mutedText}`}>
                  School OS is shaped through direct collaboration with school leadership and administrative teams—ensuring every workflow matches how real schools operate day to day.
                </p>
              </div>

              {/* Verified Schools from Database */}
              <div
                className={`space-y-3 pt-4 border-t ${
                  isLight ? 'border-slate-200' : 'border-slate-800'
                }`}
              >
                <span
                  className={`text-xs font-semibold uppercase tracking-wider block ${subtleText}`}
                >
                  Verified School Portal on School OS
                </span>
                <div className="space-y-3">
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
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. PSSR TECHNOLOGIES — STARTUP & SOFTWARE SOLUTIONS IDENTITY */}
      <section
        id="pssr"
        className={`py-16 sm:py-20 border-b scroll-mt-16 transition-colors ${surfaceSecondary}`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-12">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded bg-white border border-slate-200 p-1.5 flex items-center justify-center shrink-0">
                  <img
                    src="/pssr-logo.png"
                    alt="PSSR Technologies"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <span
                    className={`text-xs font-semibold uppercase tracking-[0.14em] block ${accentText}`}
                  >
                    PSSR Technologies
                  </span>
                  <span className={`text-xs ${subtleText}`}>
                    The Software Company Behind School OS
                  </span>
                </div>
              </div>

              <h2
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${headingText}`}
              >
                Technology That Moves Businesses Forward.
              </h2>

              <p className={`text-base leading-[1.7] max-w-2xl ${mutedText}`}>
                PSSR Technologies is a growing technology startup focused on building practical, reliable and scalable software solutions. From custom web applications and business management systems to workflow automation and tailored digital products, we work with organizations to turn their ideas into working solutions.
              </p>

              <p className={`text-sm leading-relaxed max-w-2xl ${mutedText}`}>
                Beyond education, we partner with businesses, service providers, and organizations across industries to design and ship dependable digital systems.
              </p>
            </div>

            <div className="lg:col-span-5 flex lg:justify-end items-start">
              <div className={`w-full rounded-lg border p-6 space-y-4 ${cardSurface}`}>
                <h3
                  className={`font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold leading-snug ${headingText}`}
                >
                  Have an Idea or a Business Challenge? Let&apos;s Build It Together.
                </h3>
                <p className={`text-xs leading-relaxed ${mutedText}`}>
                  Tell us what you are trying to streamline or build, and our engineering team will work with you on a clear, practical path forward.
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
                  className="h-10 w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>Start a Project Enquiry</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </Reveal>

          {/* 6 PSSR Service Categories */}
          <Reveal>
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 rounded-lg border overflow-hidden ${
                isLight
                  ? 'border-slate-200 bg-slate-200 gap-px'
                  : 'border-slate-800 bg-slate-800 gap-px'
              }`}
            >
              {PSSR_SERVICES.map((service) => (
                <div
                  key={service.title}
                  className={`p-6 space-y-2 ${
                    isLight ? 'bg-white' : 'bg-[#0A1628]'
                  }`}
                >
                  <h4 className={`text-sm font-semibold ${headingText}`}>
                    {service.title}
                  </h4>
                  <p className={`text-xs leading-relaxed ${mutedText}`}>
                    {service.detail}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. CONTACT AND ENQUIRY FORM — FUNCTIONAL BACKEND INTEGRATION */}
      <section
        id="contact"
        className={`py-16 sm:py-20 scroll-mt-16 transition-colors ${surfacePrimary}`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Contact Info */}
            <div className="lg:col-span-5 space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
                <span
                  className={`text-xs font-semibold uppercase tracking-[0.14em] ${accentText}`}
                >
                  Contact &amp; Enquiries
                </span>
              </div>

              <h2
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${headingText}`}
              >
                Talk With Our Team.
              </h2>

              <p className={`text-base leading-relaxed ${mutedText}`}>
                Whether you want a School OS walkthrough for your institution or want to discuss custom software, web applications, or automation with PSSR Technologies, send us your enquiry directly.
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

            {/* Right Enquiry Form */}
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
                    <h3 className="text-xl font-bold">Enquiry Submitted</h3>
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
                          Organization Name (Optional)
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
                        <option value="School OS">School OS</option>
                        <option value="Custom Software">Custom Software</option>
                        <option value="Web Development">Web Development</option>
                        <option value="Automation">Automation</option>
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
                        Project or Requirement Description *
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
                        placeholder="Share your school size, current challenges, or software requirements..."
                        className={`w-full p-3 text-sm border rounded focus:outline-none focus:border-blue-600 ${
                          isLight
                            ? 'bg-white border-slate-300 text-slate-900'
                            : 'bg-[#0A1628] border-slate-700 text-white placeholder:text-slate-500'
                        }`}
                      />
                    </div>

                    <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span className={`text-xs ${subtleText}`}>
                        Submissions are routed directly to our team portal.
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

      {/* FOOTER */}
      <footer
        className={`border-t transition-colors ${
          isLight
            ? 'bg-[#F8FAFC] text-slate-600 border-slate-200'
            : 'bg-[#07101E] text-slate-400 border-slate-800'
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <GraduationCap className={`w-4 h-4 ${accentText}`} />
            <span className={`font-semibold ${headingText}`}>School OS</span>
            <span>•</span>
            <span>PSSR Technologies</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => navigate('/portal')}
              className={`transition-colors ${
                isLight ? 'hover:text-[#0A1628]' : 'hover:text-white'
              }`}
            >
              School Login
            </button>
            <button
              type="button"
              onClick={() => navigate('/register-school')}
              className={`transition-colors ${
                isLight ? 'hover:text-[#0A1628]' : 'hover:text-white'
              }`}
            >
              Register School
            </button>
            <button
              type="button"
              onClick={() => navigate('/agent/login')}
              className={`transition-colors ${
                isLight ? 'hover:text-[#0A1628]' : 'hover:text-white'
              }`}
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
