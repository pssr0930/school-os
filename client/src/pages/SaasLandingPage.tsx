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
    title: 'School Dashboard',
    description:
      'A unified daily overview of enrolled students, teaching staff, attendance health, today’s fee collection, and items requiring attention.',
    image: '/screenshots/dashboard.png',
    alt: 'School OS Admin Dashboard showing student headcount, teaching staff, daily fee collection, attendance rate, and executive insights'
  },
  {
    number: '02',
    title: 'Student Management',
    description:
      'Centralized student directory with class-wise filtering, registration numbers, parent contact details, attendance rate, and fee status.',
    image: '/screenshots/students.png',
    alt: 'School OS Student Management directory with class filters, parent contact details, attendance percentage, and fee status'
  },
  {
    number: '03',
    title: 'Attendance Management',
    description:
      'Class and section attendance marking with one-click Present, Absent, and Late toggles, bulk actions, and parent absence SMS alerts.',
    image: '/screenshots/attendance.png',
    alt: 'School OS Attendance Management view with class and section selectors, bulk attendance controls, and absence SMS'
  },
  {
    number: '04',
    title: 'Fee Management',
    description:
      'Track total revenue collected, outstanding dues, payment method distribution across UPI and cash, and class-wise fee progress.',
    image: '/screenshots/fees.png',
    alt: 'School OS Fee Dashboard showing total revenue collected, outstanding dues, payment method distribution, and class-wise breakdown'
  },
  {
    number: '05',
    title: 'Staff Management',
    description:
      'Organize teaching and non-teaching staff records, employee IDs, designations, login credentials, and role-based permissions.',
    image: '/screenshots/staff.png',
    alt: 'School OS Staff and Teacher Directory showing employee IDs, roles, active status, credentials, and permissions'
  }
];

const NAV_SECTIONS = [
  { id: 'what-is-school-os', label: 'What is School OS' },
  { id: 'explore', label: 'Explore School OS' },
  { id: 'features', label: 'Features' },
  { id: 'collaborations', label: 'Collaborations' },
  { id: 'pssr', label: 'PSSR Technologies' },
  { id: 'contact', label: 'Contact' }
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
        if (res.data.success && Array.isArray(res.data.schools) && res.data.schools.length > 0) {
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
      setEnquiryError('Please describe your project or requirement (at least 10 characters).');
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
        setEnquiryError(res.data?.message || 'Unable to submit enquiry. Please try again.');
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

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans antialiased overflow-x-hidden">
      {/* CLEAN NAVIGATION BAR */}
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

      {/* 1. HERO SECTION — CLEAN AND PRODUCT-FOCUSED (NO SCREENSHOTS OR COLLAGES) */}
      <section
        className={`border-b transition-colors ${
          isLight
            ? 'bg-white text-[#0A1628] border-slate-200'
            : 'bg-[#0A1628] text-white border-slate-800'
        }`}
      >
        <div className="max-w-[1040px] mx-auto px-5 sm:px-8 py-20 sm:py-28 lg:py-32">
          <div className="space-y-7">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
              <span
                className={`text-xs font-semibold uppercase tracking-[0.16em] ${
                  isLight ? 'text-blue-700' : 'text-blue-400'
                }`}
              >
                School OS · By PSSR Technologies
              </span>
            </div>

            <h1
              className={`font-['Plus_Jakarta_Sans',sans-serif] text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-[-0.03em] leading-[1.08] max-w-3xl ${
                isLight ? 'text-[#0A1628]' : 'text-white'
              }`}
            >
              A Smarter Way to Manage Your School.
            </h1>

            <p
              className={`text-lg sm:text-xl leading-[1.65] max-w-2xl ${
                isLight ? 'text-slate-600' : 'text-slate-300'
              }`}
            >
              School OS is an integrated school management platform designed to simplify everyday school operations. From student records and attendance to fee collection and staff management, bring everything together in one organized system.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => scrollToSection('explore')}
                className="h-12 inline-flex items-center gap-2 px-7 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded transition-colors"
              >
                <span>Explore School OS</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className={`h-12 inline-flex items-center gap-2 px-7 border text-sm font-medium rounded transition-colors ${
                  isLight
                    ? 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-300'
                    : 'bg-slate-900/60 hover:bg-slate-800 text-slate-100 border-slate-700'
                }`}
              >
                <span>Contact Us</span>
              </button>
            </div>

            <div
              className={`pt-8 mt-4 border-t grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm ${
                isLight
                  ? 'border-slate-200 text-slate-600'
                  : 'border-slate-800 text-slate-400'
              }`}
            >
              <div>
                <span
                  className={`block font-semibold mb-1 ${
                    isLight ? 'text-[#0A1628]' : 'text-slate-100'
                  }`}
                >
                  Centralized Records
                </span>
                <span className="text-xs leading-relaxed">
                  Students, classes, parents, and staff organized in a single source of truth.
                </span>
              </div>
              <div>
                <span
                  className={`block font-semibold mb-1 ${
                    isLight ? 'text-[#0A1628]' : 'text-slate-100'
                  }`}
                >
                  Daily Operations
                </span>
                <span className="text-xs leading-relaxed">
                  Classroom attendance, fee receipts, and SMS updates built for daily speed.
                </span>
              </div>
              <div>
                <span
                  className={`block font-semibold mb-1 ${
                    isLight ? 'text-[#0A1628]' : 'text-slate-100'
                  }`}
                >
                  Role-Based Access
                </span>
                <span className="text-xs leading-relaxed">
                  Dedicated portals for school administrators, teachers, and operations agents.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHAT IS SCHOOL OS? */}
      <section
        id="what-is-school-os"
        className="bg-[#F8FAFC] py-16 sm:py-22 border-b border-slate-200 scroll-mt-16"
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
                  What Is School OS?
                </span>
              </div>
              <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold text-[#0A1628] tracking-[-0.025em] leading-tight">
                One Operating System for Everyday School Administration.
              </h2>
              <p className="text-base text-slate-600 leading-[1.7]">
                Most schools run on a patchwork of paper registers, separate spreadsheets, and disconnected billing tools. That makes simple questions—like which classes have unmarked attendance or which students have pending term fees—harder to answer than they should be.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-2">
                <span className="font-mono text-xs font-semibold text-blue-600">01</span>
                <h3 className="text-base font-semibold text-[#0A1628]">
                  Why Centralize Operations
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  When student profiles, attendance logs, and fee ledgers live in one system, administrators never have to reconcile duplicate lists across departments.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-2">
                <span className="font-mono text-xs font-semibold text-blue-600">02</span>
                <h3 className="text-base font-semibold text-[#0A1628]">
                  Simplifying Daily Work
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Teachers mark attendance in seconds, office staff issue dual-copy fee receipts immediately, and principals see school-wide status in real time.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-2 sm:col-span-2">
                <span className="font-mono text-xs font-semibold text-blue-600">03</span>
                <h3 className="text-base font-semibold text-[#0A1628]">
                  Connected Across Every Role
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Each school receives its own dedicated campus portal with separate sign-in flows for Administrators and Staff/Teachers, governed by granular permissions so every team member sees exactly what they need.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. PRODUCT SCREENSHOT CAROUSEL — "EXPLORE SCHOOL OS" */}
      <section
        id="explore"
        className="bg-white py-16 sm:py-22 border-b border-slate-200 scroll-mt-16"
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <Reveal>
            {/* Header & Controls */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div className="space-y-3 max-w-2xl">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
                    Inside the Application
                  </span>
                </div>
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold text-[#0A1628] tracking-[-0.025em]">
                  Explore School OS
                </h2>
                <p className="text-base text-slate-600 leading-relaxed">
                  Step through the live School OS modules used by school administrators and staff.
                </p>
              </div>

              {/* Carousel Arrow & Autoplay Controls */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAutoPlaying((prev) => !prev)}
                  className="h-9 px-3 rounded border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5 transition-colors"
                  aria-label={isAutoPlaying ? 'Pause slideshow' : 'Play slideshow'}
                >
                  {isAutoPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5 text-slate-600" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-blue-600" />
                      <span>Auto</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleManualSlide(currentSlide - 1)}
                  className="h-9 w-9 rounded border border-slate-300 bg-white hover:border-blue-600 hover:text-blue-600 text-slate-700 inline-flex items-center justify-center transition-colors"
                  aria-label="Previous screenshot"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleManualSlide(currentSlide + 1)}
                  className="h-9 w-9 rounded border border-slate-300 bg-white hover:border-blue-600 hover:text-blue-600 text-slate-700 inline-flex items-center justify-center transition-colors"
                  aria-label="Next screenshot"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Carousel Main Frame */}
            <div
              onMouseEnter={() => setIsCarouselHovered(true)}
              onMouseLeave={() => setIsCarouselHovered(false)}
              className="rounded-lg border border-slate-300 bg-[#0D1117] overflow-hidden shadow-[0_20px_50px_-15px_rgba(15,23,42,0.16)]"
            >
              {/* Window Chrome Header */}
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

              {/* Sliding Viewport */}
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

            {/* Active Slide Caption + Pagination Indicators */}
            <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-blue-600">
                    {activeSlide.number}
                  </span>
                  <h3 className="text-lg font-bold text-[#0A1628]">
                    {activeSlide.title}
                  </h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {activeSlide.description}
                </p>
              </div>

              {/* Pagination Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                {CAROUSEL_SLIDES.map((slide, idx) => {
                  const isActive = idx === currentSlide;
                  return (
                    <button
                      key={slide.number}
                      type="button"
                      onClick={() => handleManualSlide(idx)}
                      aria-label={`Show ${slide.title}`}
                      className={`h-8 px-3 rounded text-xs font-medium border transition-colors ${
                        isActive
                          ? 'bg-[#0A1628] text-white border-[#0A1628]'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      <span className="font-mono mr-1.5 opacity-75">
                        {slide.number}
                      </span>
                      <span className="hidden sm:inline">{slide.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. FEATURES SECTION — VARIED LAYOUTS FOR ALL 6 MODULES */}
      <section
        id="features"
        className="bg-[#F8FAFC] py-16 sm:py-22 border-b border-slate-200 scroll-mt-16"
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-14">
          <Reveal>
            <div className="max-w-2xl space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
                  Core Capabilities
                </span>
              </div>
              <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold text-[#0A1628] tracking-[-0.025em]">
                Built for Every Part of School Operations
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Six integrated modules that keep academic records, daily attendance, and financial ledgers aligned.
              </p>
            </div>
          </Reveal>

          {/* Layout Group A: Student Management & Attendance Management (Asymmetric Editorial Split) */}
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <span className="font-mono text-xs font-bold text-blue-600">
                  01 · STUDENT MANAGEMENT
                </span>
                <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-2xl font-bold text-[#0A1628]">
                  Organized Student Profiles &amp; Class Directories
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Maintain admissions, registration numbers, parent phone numbers, class and section assignments, and year-end class promotions in one searchable directory.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200 text-xs text-slate-700">
                <div>
                  <span className="font-semibold text-[#0A1628] block mb-0.5">
                    LKG to Class 10
                  </span>
                  Filter by grade, section, or fee status
                </div>
                <div>
                  <span className="font-semibold text-[#0A1628] block mb-0.5">
                    Parent Linkage
                  </span>
                  Direct guardian contact on every profile
                </div>
                <div>
                  <span className="font-semibold text-[#0A1628] block mb-0.5">
                    Class Promotion
                  </span>
                  Promote cohorts cleanly across terms
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#0A1628] text-white border border-slate-800 rounded-lg p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <span className="font-mono text-xs font-bold text-blue-400">
                  02 · ATTENDANCE MANAGEMENT
                </span>
                <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-2xl font-bold text-white">
                  Fast Daily Roll Call &amp; Absence Alerts
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Teachers and admins mark Present, Absent, or Late status per class and date, track school-wide completion, and trigger absence SMS notifications to parents.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCurrentSlide(2);
                  scrollToSection('explore');
                }}
                className="inline-flex items-center gap-2 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors self-start"
              >
                <span>See Attendance Screen</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </Reveal>

          {/* Layout Group B: Fee Management & Payment Management (Structured Horizontal Ledger) */}
          <Reveal className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
            <div className="p-7 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-4 space-y-1">
                <span className="font-mono text-xs font-bold text-blue-600">
                  03 · FEE MANAGEMENT
                </span>
                <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold text-[#0A1628]">
                  Structured Fee Schedules &amp; Dues Tracking
                </h3>
              </div>
              <p className="lg:col-span-6 text-sm text-slate-600 leading-relaxed">
                Configure class-wise tuition, admission, examination, and book fees, apply approved concessions, and monitor total targets against collected revenue and outstanding balances.
              </p>
              <div className="lg:col-span-2 lg:text-right">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentSlide(3);
                    scrollToSection('explore');
                  }}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                >
                  <span>Preview</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-7 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-4 space-y-1">
                <span className="font-mono text-xs font-bold text-blue-600">
                  04 · PAYMENT MANAGEMENT
                </span>
                <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold text-[#0A1628]">
                  Receipts, UPI &amp; Cash Reconciliation
                </h3>
              </div>
              <p className="lg:col-span-6 text-sm text-slate-600 leading-relaxed">
                Record payments across UPI/QR, bank transfer, and cash with transaction references, generate printable A4 dual-copy receipts, and review daily collection logs.
              </p>
              <div className="lg:col-span-2 lg:text-right">
                <span className="text-xs font-mono text-slate-500">
                  Dual-Copy A4 Receipts
                </span>
              </div>
            </div>
          </Reveal>

          {/* Layout Group C: Staff Management & School Administration (Two-Column Editorial Split) */}
          <Reveal className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="border-t-2 border-[#0A1628] pt-6 space-y-3">
              <span className="font-mono text-xs font-bold text-blue-600">
                05 · STAFF MANAGEMENT
              </span>
              <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold text-[#0A1628]">
                Teacher Directory &amp; Granular Permissions
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Manage teaching and non-teaching staff with dedicated employee IDs, credentials, and permission controls for viewing students, marking attendance, recording payments, or sending broadcasts.
              </p>
            </div>

            <div className="border-t-2 border-blue-600 pt-6 space-y-3">
              <span className="font-mono text-xs font-bold text-blue-600">
                06 · SCHOOL ADMINISTRATION
              </span>
              <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold text-[#0A1628]">
                Multi-Tenant Campus Settings &amp; SMS Broadcasts
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Customize school branding, academic years, attendance SMS cutoff times, and parent broadcast campaigns—all isolated per institution under its own school code.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. SCHOOL COLLABORATIONS (VERIFIED SCHOOLS ONLY) */}
      <section
        id="collaborations"
        className="bg-white py-16 sm:py-22 border-b border-slate-200 scroll-mt-16"
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6">
              <div className="rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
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
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
                    School Collaborations
                  </span>
                </div>
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold text-[#0A1628] tracking-[-0.025em] leading-tight">
                  Built in Collaboration With Active Campuses.
                </h2>
                <p className="text-base text-slate-600 leading-[1.7]">
                  School OS is shaped through direct collaboration with school leadership and administrative teams—ensuring every workflow matches how real schools operate day to day.
                </p>
              </div>

              {/* Verified Schools from Database */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
                  Verified School Portal on School OS
                </span>
                <div className="space-y-3">
                  {verifiedSchools.map((school) => (
                    <div
                      key={school.id || school.schoolCode}
                      className="flex items-center justify-between gap-4 p-4 rounded-lg bg-[#F8FAFC] border border-slate-200"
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
                          <h4 className="font-semibold text-sm text-[#0A1628] truncate">
                            {school.name}
                          </h4>
                          <p className="text-xs text-slate-500">
                            Code: <span className="font-mono font-semibold text-blue-700">{school.schoolCode}</span>
                            {school.city ? ` · ${school.city}` : ''}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => navigate(`/school/${school.schoolCode}`)}
                        className="h-8 px-3 rounded border border-slate-300 bg-white hover:border-blue-600 hover:text-blue-600 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5 shrink-0 transition-colors"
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
        className={`py-16 sm:py-22 border-b scroll-mt-16 transition-colors ${
          isLight
            ? 'bg-[#F8FAFC] text-[#0A1628] border-slate-200'
            : 'bg-[#0F1E36] text-white border-slate-800'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-12">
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
                    className={`text-xs font-semibold uppercase tracking-[0.14em] block ${
                      isLight ? 'text-blue-700' : 'text-blue-400'
                    }`}
                  >
                    PSSR Technologies
                  </span>
                  <span
                    className={`text-xs ${
                      isLight ? 'text-slate-500' : 'text-slate-400'
                    }`}
                  >
                    The Software Company Behind School OS
                  </span>
                </div>
              </div>

              <h2
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${
                  isLight ? 'text-[#0A1628]' : 'text-white'
                }`}
              >
                Technology That Moves Businesses Forward.
              </h2>

              <p
                className={`text-base leading-[1.7] max-w-2xl ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                PSSR Technologies is a growing technology startup focused on building practical, reliable and scalable software solutions. From custom web applications and business management systems to workflow automation and tailored digital products, we work with organizations to turn their ideas into working solutions.
              </p>

              <p
                className={`text-sm leading-relaxed max-w-2xl ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                Beyond education, we partner with businesses, service providers, and organizations across industries to design and ship dependable digital systems.
              </p>
            </div>

            <div className="lg:col-span-5 flex lg:justify-end items-start">
              <div
                className={`w-full rounded-lg border p-6 space-y-4 ${
                  isLight
                    ? 'bg-white border-slate-200'
                    : 'bg-[#0A1628] border-slate-800'
                }`}
              >
                <h3
                  className={`font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold leading-snug ${
                    isLight ? 'text-[#0A1628]' : 'text-white'
                  }`}
                >
                  Have an Idea or a Business Challenge? Let&apos;s Build It Together.
                </h3>
                <p
                  className={`text-xs leading-relaxed ${
                    isLight ? 'text-slate-600' : 'text-slate-300'
                  }`}
                >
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
          <Reveal className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4 border-t border-slate-200/20">
            {PSSR_SERVICES.map((service) => (
              <div
                key={service.title}
                className={`rounded-lg border p-5 space-y-2 ${
                  isLight
                    ? 'bg-white border-slate-200'
                    : 'bg-[#0A1628]/70 border-slate-800'
                }`}
              >
                <h4
                  className={`text-sm font-semibold ${
                    isLight ? 'text-[#0A1628]' : 'text-white'
                  }`}
                >
                  {service.title}
                </h4>
                <p
                  className={`text-xs leading-relaxed ${
                    isLight ? 'text-slate-600' : 'text-slate-300'
                  }`}
                >
                  {service.detail}
                </p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 7. CONTACT AND ENQUIRY FORM — FUNCTIONAL BACKEND INTEGRATION */}
      <section
        id="contact"
        className={`py-16 sm:py-22 scroll-mt-16 transition-colors ${
          isLight ? 'bg-white text-[#0A1628]' : 'bg-[#0A1628] text-white'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Contact Info */}
            <div className="lg:col-span-5 space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-[2px] bg-blue-600 shrink-0" />
                <span
                  className={`text-xs font-semibold uppercase tracking-[0.14em] ${
                    isLight ? 'text-blue-700' : 'text-blue-400'
                  }`}
                >
                  Contact &amp; Enquiries
                </span>
              </div>

              <h2
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${
                  isLight ? 'text-[#0A1628]' : 'text-white'
                }`}
              >
                Talk With Our Team.
              </h2>

              <p
                className={`text-base leading-relaxed ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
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
                  <Mail className={`w-4 h-4 shrink-0 ${isLight ? 'text-blue-600' : 'text-blue-400'}`} />
                  <a href="mailto:pssr0930@gmail.com" className="hover:underline">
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
                    <p
                      className={`text-sm max-w-md mx-auto leading-relaxed ${
                        isLight ? 'text-slate-600' : 'text-slate-300'
                      }`}
                    >
                      {enquirySuccess.message}
                    </p>
                    {enquirySuccess.enquiryId && (
                      <p className="text-xs font-mono text-blue-500">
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
                            setEnquiryForm({ ...enquiryForm, organization: e.target.value })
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
                          setEnquiryForm({ ...enquiryForm, description: e.target.value })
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
                      <span
                        className={`text-xs ${
                          isLight ? 'text-slate-500' : 'text-slate-400'
                        }`}
                      >
                        Submissions are routed directly to our team portal.
                      </span>
                      <button
                        type="submit"
                        disabled={isSubmittingEnquiry}
                        className="h-10 px-6 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded transition-colors inline-flex items-center justify-center gap-2"
                      >
                        <span>{isSubmittingEnquiry ? 'Submitting...' : 'Submit Enquiry'}</span>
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
