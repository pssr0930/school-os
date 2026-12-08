import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import {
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
  ExternalLink,
  MessageSquare,
  Printer,
  Scissors,
  ShieldCheck,
  Users,
  Sparkles,
  Check
} from 'lucide-react';
import api from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { VidyutWordmark } from '../components/VidyutWordmark';
import { ScrollProgressBar } from '../components/ScrollProgressBar';
import { SpotlightCard } from '../components/SpotlightCard';
import { CinematicCursorGlow } from '../components/CinematicCursorGlow';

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
      'A unified daily overview of enrolled students, teaching staff, attendance status, daily fee collection, and items requiring attention.',
    image: '/screenshots/dashboard.png',
    alt: 'Vidyut Main Dashboard showing student headcount, teaching staff, daily fee collection, and attendance overview'
  },
  {
    number: '02',
    shortLabel: 'Students',
    title: 'Student Management',
    description:
      'Centralized student directory with class-wise filtering, registration numbers, parent contact details, attendance rate, and fee status.',
    image: '/screenshots/students.png',
    alt: 'Vidyut Student Management directory with class filters, parent contact details, attendance, and fee status'
  },
  {
    number: '03',
    shortLabel: 'Attendance',
    title: 'Attendance Management',
    description:
      'Class and section attendance marking with Present, Absent, and Late toggles and bulk class controls.',
    image: '/screenshots/attendance.png',
    alt: 'Vidyut Attendance Management view with class and section selectors and student status toggles'
  },
  {
    number: '04',
    shortLabel: 'Fees',
    title: 'Fee Management',
    description:
      'Track total revenue collected, outstanding dues, payment method distribution, and class-wise fee collection progress.',
    image: '/screenshots/fees.png',
    alt: 'Vidyut Fee Dashboard showing total revenue collected, outstanding dues, and class-wise fee breakdown'
  },
  {
    number: '05',
    shortLabel: 'Bulk SMS',
    title: 'Bulk SMS & Broadcast',
    description:
      'Select recipients, load ready-to-use school presets, compose parent announcements, and send SMS communications from one portal.',
    image: '/screenshots/sms.png',
    alt: 'Vidyut Bulk SMS Broadcast and Presets Portal for parent announcements and fee reminders'
  },
  {
    number: '06',
    shortLabel: 'Staff',
    title: 'Staff Management',
    description:
      'Organize teaching and non-teaching staff records, employee IDs, designations, login credentials, and role-based permissions.',
    image: '/screenshots/staff.png',
    alt: 'Vidyut Staff and Teacher Directory showing employee IDs, roles, and permissions'
  }
];

const NAV_SECTIONS = [
  { id: 'features', label: 'Platform' },
  { id: 'showcase', label: 'Showcase' },
  { id: 'collaborations', label: 'Campuses' },
  { id: 'pssr', label: 'PSSR Studio' },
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

const SMS_DEMO_PRESETS = [
  {
    tag: 'Attendance',
    title: 'Absence Alert',
    preview:
      'Dear Parent, Aarav Sharma (Class 6-A) was marked ABSENT today. Please contact the school office for any query. — Murthy High School'
  },
  {
    tag: 'Fee & Dues',
    title: 'Fee Reminder',
    preview:
      'Dear Parent, fee balance of Rs. 4,500 for Ananya Rao (Class 8-B) is due before 15 Dec. Thank you — Murthy High School'
  },
  {
    tag: 'Circular',
    title: 'Holiday Notice',
    preview:
      'Dear Parents, school will remain closed tomorrow on account of public holiday. Regular classes resume Wednesday morning.'
  },
  {
    tag: 'Academics',
    title: 'PTM Schedule',
    preview:
      'Dear Parents, Parent-Teacher Meeting & Progress Report distribution is scheduled this Saturday from 9:30 AM to 1:00 PM.'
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
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start']
  });
  const heroY = useTransform(heroScroll, [0, 1], [0, -40]);
  const heroOpacity = useTransform(heroScroll, [0, 0.9], [1, 0.25]);

  const [hasScrolled, setHasScrolled] = useState(false);
  const [heroSlide, setHeroSlide] = useState(0);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedSmsPreset, setSelectedSmsPreset] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isCarouselHovered, setIsCarouselHovered] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<string>('');

  const [verifiedSchools, setVerifiedSchools] = useState<VerifiedSchool[]>([
    {
      id: 'ec18034a-1640-4e97-a5c2-097a36152a8b',
      name: 'Murthy High School',
      schoolCode: 'MHS',
      city: 'Kakinada',
      logoUrl: '/pssr-logo.png'
    }
  ]);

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
        // Keep baseline fallback
      }
    };
    fetchVerifiedSchools();
  }, []);

  useEffect(() => {
    if (!isAutoPlaying || isCarouselHovered || lightboxIndex !== null) return;
    const timer = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, isCarouselHovered, lightboxIndex]);

  useEffect(() => {
    const handleScroll = () => {
      setHasScrolled(window.scrollY > 16);
      const scrollY = window.scrollY + 140;
      let current = '';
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

  const pageBg = isLight ? 'bg-[#F6F8FB] text-[#0F172A]' : 'bg-[#070B14] text-[#F8FAFC]';
  const cardSurface = isLight
    ? 'bg-white border-[#E2E8F0] shadow-[0_1px_3px_rgba(15,23,42,0.04)]'
    : 'bg-[#0F172A] border-[#1E293B]';
  const headingText = isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]';
  const mutedText = isLight ? 'text-[#475569]' : 'text-[#CBD5E1]';
  const subtleText = isLight ? 'text-[#64748B]' : 'text-[#94A3B8]';
  const accentText = isLight ? 'text-[#2563EB]' : 'text-[#60A5FA]';

  return (
    <div className={`min-h-screen font-sans antialiased overflow-x-clip transition-colors relative ${pageBg}`}>
      <ScrollProgressBar />
      <CinematicCursorGlow />

      {/* FLOATING GLASSMORPHIC PILL NAVBAR */}
      <div className="sticky top-0 z-40 px-4 sm:px-6 pt-3 pb-1 pointer-events-none">
        <header
          className={`pointer-events-auto max-w-[1180px] mx-auto rounded-2xl border px-4 sm:px-6 h-14 flex items-center justify-between gap-4 backdrop-blur-xl transition-all duration-300 ${
            isLight
              ? hasScrolled
                ? 'bg-white/90 border-[#E2E8F0] shadow-[0_8px_30px_rgba(15,23,42,0.07)]'
                : 'bg-white/75 border-[#E2E8F0]/80 shadow-xs'
              : hasScrolled
                ? 'bg-[#0F172A]/90 border-[#1E293B] shadow-[0_8px_30px_rgba(0,0,0,0.45)]'
                : 'bg-[#0F172A]/75 border-[#1E293B]/80'
          }`}
        >
          {/* Left: Vidyut Transparent Brand Wordmark */}
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="flex items-center text-left focus:outline-none shrink-0"
          >
            <VidyutWordmark className="h-6 sm:h-7" />
          </button>

          {/* Center: Pill Navigation */}
          <nav className="hidden lg:flex items-center gap-1 text-[13px] font-medium">
            {NAV_SECTIONS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`relative px-3.5 py-1.5 rounded-full transition-colors ${
                    isLight
                      ? isActive
                        ? 'text-[#2563EB] font-semibold'
                        : 'text-[#475569] hover:text-[#0F172A]'
                      : isActive
                        ? 'text-white font-semibold'
                        : 'text-[#94A3B8] hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className={`absolute inset-0 rounded-full -z-10 ${
                        isLight ? 'bg-blue-50 border border-blue-200/70' : 'bg-[#1E293B] border border-[#334155]'
                      }`}
                    />
                  )}
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Actions */}
          <div className="hidden lg:flex items-center gap-2">
            <ThemeToggle compact className="!h-8 !w-8" />
            <button
              type="button"
              onClick={() => navigate('/portal')}
              className={`h-8 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 v-press ${
                isLight
                  ? 'bg-white border-[#E2E8F0] hover:border-[#2563EB] text-[#0F172A]'
                  : 'bg-[#0B1120] border-[#334155] hover:border-[#60A5FA] text-[#F8FAFC]'
              }`}
            >
              <LogIn className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>School Login</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEnquiryForm((prev) => ({
                  ...prev,
                  enquiryType: 'School OS',
                  description: prev.description || 'We would like to book a free live demo of Vidyut for our school.'
                }));
                scrollToSection('contact');
              }}
              className="v-shimmer-btn h-8 px-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 v-press"
            >
              <span>Book Demo</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle compact className="!h-8 !w-8" />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className={`p-1.5 rounded-lg ${mutedText}`}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {mobileMenuOpen && (
          <div
            className={`lg:hidden mt-2 max-w-[1180px] mx-auto rounded-2xl border p-4 space-y-2 backdrop-blur-xl shadow-xl pointer-events-auto ${
              isLight ? 'bg-white/95 border-[#E2E8F0]' : 'bg-[#0F172A]/95 border-[#1E293B]'
            }`}
          >
            {NAV_SECTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`block w-full text-left py-2 px-3 rounded-lg text-sm font-medium ${mutedText}`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => navigate('/portal')}
                className="h-9 rounded-lg border border-[#334155] text-xs font-semibold"
              >
                School Login
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="h-9 rounded-lg bg-[#2563EB] text-white text-xs font-semibold"
              >
                Book Demo
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 1. ASYMMETRIC EDITORIAL SPLIT HERO WITH LIVE PRODUCT PREVIEW */}
      <section ref={heroRef} id="home" className="relative overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-20">
        {/* Radial Dot Matrix + Drifting Aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.38]"
          style={{
            backgroundImage: isLight
              ? 'radial-gradient(rgba(15, 23, 42, 0.08) 1px, transparent 1px)'
              : 'radial-gradient(rgba(148, 163, 184, 0.14) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            maskImage: 'radial-gradient(ellipse 80% 75% at 50% 35%, black 35%, transparent 100%)'
          }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className={`v-aura-drift absolute -top-20 left-1/4 w-[520px] h-[260px] rounded-full blur-3xl ${
              isLight ? 'bg-blue-500/12' : 'bg-blue-600/20'
            }`}
          />
          <div
            className={`v-aura-drift absolute top-24 right-1/4 w-[360px] h-[220px] rounded-full blur-3xl ${
              isLight ? 'bg-cyan-400/10' : 'bg-cyan-500/12'
            }`}
            style={{ animationDelay: '-4s' }}
          />
        </div>

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative max-w-[1180px] mx-auto px-5 sm:px-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left 6 Columns: Brand Lockup + Editorial Pitch + CTAs */}
            <div className="lg:col-span-6 space-y-6">
              <div className="v-text-rise flex items-center gap-3">
                <img
                  src={isLight ? '/vidyut-logo-full.png' : '/vidyut-logo-full-white.png'}
                  alt="Vidyut — Schools, Made Simpler."
                  className="h-14 sm:h-16 w-auto object-contain select-none"
                />
              </div>

              <h1 className={`font-['Plus_Jakarta_Sans',sans-serif] text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-[-0.03em] leading-[1.06] ${headingText}`}>
                <span className="block overflow-hidden">
                  <span className="block v-text-rise v-delay-1">Run your entire school</span>
                </span>
                <span className="block overflow-hidden">
                  <span className={`block v-text-rise v-delay-2 ${accentText}`}>from one calm workspace.</span>
                </span>
              </h1>

              <p className={`text-base sm:text-[17px] leading-[1.68] max-w-xl v-text-rise v-delay-3 ${mutedText}`}>
                Replace scattered spreadsheets and paper registers with dedicated campus portals for admissions, daily attendance, dual-copy A4 fee receipts, and instant Bulk SMS.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1 v-text-rise v-delay-4">
                <button
                  type="button"
                  onClick={() => {
                    setEnquiryForm((prev) => ({
                      ...prev,
                      enquiryType: 'School OS',
                      description: prev.description || 'We would like to book a free live demo of Vidyut for our school.'
                    }));
                    scrollToSection('contact');
                  }}
                  className="v-shimmer-btn group h-11 inline-flex items-center gap-2 px-6 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-xl v-press shadow-lg shadow-blue-600/20"
                >
                  <span>Book a Free School Demo</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/portal')}
                  className={`h-11 inline-flex items-center gap-2 px-5 border text-sm font-semibold rounded-xl v-press ${
                    isLight
                      ? 'bg-white hover:bg-[#F1F5F9] text-[#0F172A] border-[#CBD5E1]'
                      : 'bg-[#0F172A] hover:bg-[#1E293B] text-[#F8FAFC] border-[#334155]'
                  }`}
                >
                  <LogIn className="w-4 h-4 text-[#2563EB]" />
                  <span>School Login</span>
                </button>
              </div>

              <div className={`pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium v-text-rise v-delay-5 ${subtleText}`}>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>Live in 24 Hours</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>Zero Extra Hardware</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>Built by PSSR Technologies</span>
                </span>
              </div>
            </div>

            {/* Right 6 Columns: Live Interactive Product Window Above the Fold */}
            <div className="lg:col-span-6 v-card-rise v-delay-2" style={{ perspective: '1200px' }}>
              <div
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'rotateX(0deg) rotateY(0deg)';
                }}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = (e.clientX - rect.left) / rect.width - 0.5;
                  const y = (e.clientY - rect.top) / rect.height - 0.5;
                  e.currentTarget.style.transform = `rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg)`;
                }}
                className="relative transition-transform duration-200 ease-out"
              >
                {/* Ambient glow behind showcase frame */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -inset-3 rounded-3xl blur-2xl ${
                    isLight ? 'bg-blue-500/15' : 'bg-blue-500/25'
                  }`}
                />

                {/* Gradient Border Beam */}
                <div className="relative p-[1.5px] rounded-2xl bg-gradient-to-br from-blue-500/50 via-cyan-400/25 to-indigo-500/40 shadow-[0_28px_70px_-15px_rgba(37,99,235,0.28)]">
                  <div
                    className={`rounded-[15px] overflow-hidden ${
                      isLight ? 'bg-white' : 'bg-[#0D1117]'
                    }`}
                  >
                  {/* Browser Chrome */}
                  <div className="h-10 px-4 flex items-center justify-between border-b bg-[#0F172A] border-[#1E293B]">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                    </div>
                    <span className="text-[11px] font-mono text-slate-400 truncate px-2">
                      vidyut.app / {CAROUSEL_SLIDES[heroSlide].shortLabel.toLowerCase()}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(heroSlide)}
                      className="text-[11px] font-medium text-blue-400 hover:text-blue-300 inline-flex items-center gap-1"
                    >
                      <Maximize2 className="w-3 h-3" />
                      <span>Zoom</span>
                    </button>
                  </div>

                  {/* Interactive Module Switcher Tabs */}
                  <div className="flex items-center gap-1 px-3 py-2 bg-[#0B1120] border-b border-[#1E293B] overflow-x-auto">
                    {CAROUSEL_SLIDES.map((s, idx) => (
                      <button
                        key={s.number}
                        type="button"
                        onClick={() => setHeroSlide(idx)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors ${
                          heroSlide === idx
                            ? 'bg-[#2563EB] text-white'
                            : 'text-slate-400 hover:text-white hover:bg-[#1E293B]'
                        }`}
                      >
                        {s.shortLabel}
                      </button>
                    ))}
                  </div>

                  {/* Live Screenshot Frame */}
                  <div
                    onClick={() => setLightboxIndex(heroSlide)}
                    className="relative bg-[#0D1117] cursor-zoom-in overflow-hidden"
                  >
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={heroSlide}
                        src={CAROUSEL_SLIDES[heroSlide].image}
                        alt={CAROUSEL_SLIDES[heroSlide].alt}
                        initial={{ opacity: 0, scale: 1.015 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="w-full h-auto block"
                      />
                    </AnimatePresence>
                  </div>
                  </div>
                </div>

                {/* Floating Glass KPI Badges */}
                <div
                  className={`hidden sm:flex v-float-slow absolute -top-4 -left-4 items-center gap-2 px-3 py-2 rounded-xl border backdrop-blur-md shadow-lg text-xs font-semibold ${
                    isLight
                      ? 'bg-white/95 border-[#E2E8F0] text-[#0F172A]'
                      : 'bg-[#0F172A]/95 border-[#334155] text-white'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Attendance Synced · 98.4%</span>
                </div>

                <div
                  className={`hidden sm:flex v-float-slow absolute -bottom-4 -right-3 items-center gap-2 px-3 py-2 rounded-xl border backdrop-blur-md shadow-lg text-xs font-semibold ${
                    isLight
                      ? 'bg-white/95 border-[#E2E8F0] text-[#0F172A]'
                      : 'bg-[#0F172A]/95 border-[#334155] text-white'
                  }`}
                  style={{ animationDelay: '-2.5s' }}
                >
                  <Printer className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Dual A4 Receipt · Ready</span>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Proof Strip */}
          <div className={`mt-14 rounded-2xl border grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x ${
            isLight
              ? 'bg-white/90 border-[#E2E8F0] divide-[#E2E8F0]'
              : 'bg-[#0F172A]/80 border-[#1E293B] divide-[#1E293B]'
          }`}>
            {[
              { stat: 'LKG – 10', label: 'Complete Grade Coverage' },
              { stat: '< 30s', label: 'Dual-Copy A4 Fee Receipts' },
              { stat: '100%', label: 'Isolated Campus Portals' },
              { stat: '24/7', label: 'Cloud-Synced Operations' }
            ].map((item) => (
              <div key={item.label} className="p-5 text-center">
                <p className={`font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-bold tracking-tight ${headingText}`}>
                  {item.stat}
                </p>
                <p className={`text-xs mt-1 ${subtleText}`}>{item.label}</p>
              </div>
            ))}
          </div>

          {/* Infinite Capabilities Marquee Ticker */}
          <div
            className="mt-8 overflow-hidden select-none"
            style={{
              maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
              WebkitMaskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)'
            }}
          >
            <div className={`v-marquee-track gap-6 text-xs font-medium py-1 ${subtleText}`}>
              {[...Array(2)].map((_, copyIdx) => (
                <div key={copyIdx} className="flex items-center gap-6 shrink-0">
                  {[
                    'Student Admissions & Directory',
                    'Daily Attendance Registers',
                    'Dual-Copy A4 Fee Receipts',
                    'Bulk Parent SMS Broadcasts',
                    'Class-Wise Fee Structures',
                    'Role-Based Staff Permissions',
                    'Multi-Campus Data Isolation',
                    'Custom Software by PSSR Technologies'
                  ].map((label) => (
                    <span key={`${copyIdx}-${label}`} className="inline-flex items-center gap-2 whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                      <span>{label}</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* 2. BENTO GRID PLATFORM ARCHITECTURE */}
      <section id="features" className="py-16 sm:py-20 scroll-mt-20">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 space-y-10">
          <Reveal className="max-w-2xl space-y-3">
            <span className={`text-xs font-semibold uppercase tracking-[0.18em] block ${accentText}`}>
              Platform Architecture
            </span>
            <h2 className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${headingText}`}>
              Everything Your Campus Office Needs — Connected in One Bento Workspace.
            </h2>
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 reveal-stagger">
              {/* Bento Card 1 (7 Cols): Live Bulk SMS Simulator */}
              <SpotlightCard className={`lg:col-span-7 rounded-2xl border p-6 sm:p-7 flex flex-col justify-between space-y-5 ${cardSurface}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                      <MessageSquare className="w-4 h-4" />
                      <span>Bulk SMS &amp; Parent Alerts</span>
                    </div>
                    <h3 className={`text-xl font-bold mt-1 ${headingText}`}>
                      Reach Every Parent in Seconds.
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SMS_DEMO_PRESETS.map((p, i) => (
                      <button
                        key={p.title}
                        type="button"
                        onClick={() => setSelectedSmsPreset(i)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                          selectedSmsPreset === i
                            ? 'bg-[#2563EB] text-white border-[#2563EB]'
                            : isLight
                              ? 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:border-[#2563EB]'
                              : 'bg-[#0B1120] text-[#CBD5E1] border-[#334155] hover:border-[#60A5FA]'
                        }`}
                      >
                        {p.title}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`rounded-xl border p-4 sm:p-5 space-y-3 ${isLight ? 'bg-[#F8FAFC] border-[#E2E8F0]' : 'bg-[#0B1120] border-[#1E293B]'}`}>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-semibold text-[#2563EB]">
                      TEMPLATE · {SMS_DEMO_PRESETS[selectedSmsPreset].tag.toUpperCase()}
                    </span>
                    <span className={subtleText}>Editable Presets Included</span>
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={selectedSmsPreset}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className={`text-sm leading-relaxed ${headingText}`}
                    >
                      &ldquo;{SMS_DEMO_PRESETS[selectedSmsPreset].preview}&rdquo;
                    </motion.p>
                  </AnimatePresence>
                </div>
              </SpotlightCard>

              {/* Bento Card 2 (5 Cols): Dual-Copy A4 Fee Receipt Preview */}
              <SpotlightCard className={`lg:col-span-5 rounded-2xl border p-6 sm:p-7 flex flex-col justify-between space-y-5 ${cardSurface}`}>
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                    <Printer className="w-4 h-4" />
                    <span>Dual-Copy A4 Receipts</span>
                  </div>
                  <h3 className={`text-xl font-bold mt-1 ${headingText}`}>
                    Print-Ready Office &amp; Student Copies.
                  </h3>
                </div>

                <div className={`rounded-xl border p-4 space-y-3 text-xs ${isLight ? 'bg-[#F8FAFC] border-[#E2E8F0]' : 'bg-[#0B1120] border-[#1E293B]'}`}>
                  <div className="flex items-center justify-between font-semibold">
                    <span>OFFICE COPY · #REC-2026-0412</span>
                    <span className="text-[#10B981] font-mono">₹ 17,200</span>
                  </div>
                  <div className="border-t border-dashed border-slate-400/50 relative my-2">
                    <span className={`absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 text-[10px] inline-flex items-center gap-1 ${isLight ? 'bg-[#F8FAFC]' : 'bg-[#0B1120]'} ${subtleText}`}>
                      <Scissors className="w-3 h-3" /> Cut Here
                    </span>
                  </div>
                  <div className="flex items-center justify-between font-semibold">
                    <span>STUDENT COPY · Class 6-A</span>
                    <span className="text-[#2563EB] font-mono">PAID · UPI</span>
                  </div>
                </div>
              </SpotlightCard>

              {/* Bento Row 2 (3 Equal Cards) */}
              {[
                {
                  icon: Users,
                  num: '01',
                  title: 'Instant Attendance Registers',
                  desc: 'One-tap Present, Absent, and Late marking with automated daily rate tracking and absentee alerts.'
                },
                {
                  icon: ShieldCheck,
                  num: '02',
                  title: 'Tabular Fee Structures & Ledgers',
                  desc: 'Configure class-wise tuition, exam, and book fees in seconds and track pending balances cleanly.'
                },
                {
                  icon: Sparkles,
                  num: '03',
                  title: 'Role-Based Admin & Staff Access',
                  desc: 'Dedicated portals for Principals, Office Admins, and Teachers with granular permission controls.'
                }
              ].map((b) => {
                const Icon = b.icon;
                return (
                  <SpotlightCard key={b.num} className={`lg:col-span-4 rounded-2xl border p-6 space-y-3 ${cardSurface}`}>
                    <div className="flex items-center justify-between">
                      <div className={`w-9 h-9 rounded-lg border flex items-center justify-center ${isLight ? 'bg-[#F8FAFC] border-[#E2E8F0]' : 'bg-[#0B1120] border-[#1E293B]'}`}>
                        <Icon className="w-4 h-4 text-[#2563EB]" />
                      </div>
                      <span className={`font-mono text-xs font-bold ${subtleText}`}>{b.num}</span>
                    </div>
                    <h3 className={`text-base font-bold ${headingText}`}>{b.title}</h3>
                    <p className={`text-xs leading-relaxed ${mutedText}`}>{b.desc}</p>
                  </SpotlightCard>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. DARK OBSIDIAN INTERACTIVE MODULE DEEP-DIVE */}
      <section id="showcase" className="py-16 sm:py-20 bg-[#070B14] text-white border-y border-[#1E293B] scroll-mt-20">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 space-y-10">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#60A5FA] block">
                Product Walkthrough
              </span>
              <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em]">
                Explore Every Screen Inside Vidyut.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIndex(currentSlide)}
              className="h-9 px-4 rounded-lg border border-[#334155] bg-[#0F172A] hover:border-[#60A5FA] text-xs font-semibold inline-flex items-center gap-2 shrink-0 v-press"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#60A5FA]" />
              <span>Full Screen Preview</span>
            </button>
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 4 Columns: Interactive Module Selector */}
              <div className="lg:col-span-4 space-y-2">
                {CAROUSEL_SLIDES.map((slide, idx) => {
                  const isActive = idx === currentSlide;
                  return (
                    <button
                      key={slide.number}
                      type="button"
                      onClick={() => {
                        setIsAutoPlaying(false);
                        setCurrentSlide(idx);
                      }}
                      className={`w-full text-left p-4 rounded-xl border transition-all ${
                        isActive
                          ? 'bg-[#0F172A] border-[#2563EB] shadow-lg shadow-blue-950/30'
                          : 'bg-transparent border-[#1E293B] hover:bg-[#0F172A]/60 hover:border-[#334155]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-white">{slide.title}</span>
                        <span className={`font-mono text-xs font-bold ${isActive ? 'text-[#60A5FA]' : 'text-slate-500'}`}>
                          {slide.number}
                        </span>
                      </div>
                      {isActive && (
                        <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                          {slide.description}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Right 8 Columns: Showcase Display */}
              <div className="lg:col-span-8">
                <div
                  onMouseEnter={() => setIsCarouselHovered(true)}
                  onMouseLeave={() => setIsCarouselHovered(false)}
                  onClick={() => setLightboxIndex(currentSlide)}
                  className="rounded-2xl border border-[#334155] bg-[#0D1117] overflow-hidden shadow-2xl cursor-zoom-in"
                >
                  <div className="h-9 px-4 flex items-center justify-between border-b border-[#1E293B] bg-[#0F172A]">
                    <span className="text-xs font-medium text-slate-300">
                      {activeSlide.number}. {activeSlide.title}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">Click to zoom</span>
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={currentSlide}
                      src={activeSlide.image}
                      alt={activeSlide.alt}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="w-full h-auto block"
                    />
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. VERIFIED CAMPUSES & COLLABORATION */}
      <section id="collaborations" className="py-16 sm:py-20 border-b border-[#E2E8F0] dark:border-[#1E293B] scroll-mt-20">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <div className={`rounded-2xl overflow-hidden border ${cardSurface}`}>
                <img
                  src="/images/school-collaboration.jpg"
                  alt="School leadership and administration collaborating on Vidyut"
                  loading="lazy"
                  className="w-full h-auto block object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-3">
                <span className={`text-xs font-semibold uppercase tracking-[0.18em] block ${accentText}`}>
                  Trusted by Real Campuses
                </span>
                <h2 className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${headingText}`}>
                  Built Alongside School Leadership &amp; Office Teams.
                </h2>
                <p className={`text-base leading-[1.7] ${mutedText}`}>
                  Every screen in Vidyut is shaped around real daily campus operations—so principals, accountants, and teachers work faster from day one.
                </p>
              </div>

              <div className="space-y-3">
                <span className={`text-xs font-semibold uppercase tracking-wider block ${subtleText}`}>
                  Active Institutions on Vidyut
                </span>
                {verifiedSchools.map((school) => (
                  <SpotlightCard
                    key={school.id || school.schoolCode}
                    className={`flex items-center justify-between gap-4 p-4 rounded-xl border ${cardSurface}`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-lg bg-white border border-slate-200 p-1.5 flex items-center justify-center shrink-0">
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
                        <h4 className={`font-semibold text-sm truncate ${headingText}`}>{school.name}</h4>
                        <p className={`text-xs ${subtleText}`}>
                          Code: <span className={`font-mono font-semibold ${accentText}`}>{school.schoolCode}</span>
                          {school.city ? ` · ${school.city}` : ''}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/school/${school.schoolCode}`)}
                      className={`h-8 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 shrink-0 v-press ${
                        isLight
                          ? 'border-[#CBD5E1] bg-white hover:border-[#2563EB] text-[#0F172A]'
                          : 'border-[#334155] bg-[#0B1120] hover:border-[#60A5FA] text-[#F8FAFC]'
                      }`}
                    >
                      <span>Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </SpotlightCard>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. PSSR TECHNOLOGIES — SOFTWARE STUDIO PORTFOLIO */}
      <section id="pssr" className="py-16 sm:py-20 bg-[#0B1120] text-[#F8FAFC] border-b border-[#1E293B] scroll-mt-20">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 space-y-12">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-white p-1.5 flex items-center justify-center shrink-0">
                  <img src="/pssr-logo.png" alt="PSSR Technologies" className="w-full h-full object-contain" />
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#60A5FA] block">
                    PSSR Technologies Studio
                  </span>
                  <span className="text-xs text-slate-400">Software &amp; Digital Solutions</span>
                </div>
              </div>

              <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight text-white">
                Need Custom Software Beyond Education? We Build It End-to-End.
              </h2>

              <p className="text-base leading-[1.7] text-slate-300 max-w-2xl">
                Vidyut is our flagship campus product, backed by PSSR Technologies—where we partner with institutions, startups, and businesses to ship reliable portals, billing tools, and automation.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#334155] bg-[#0F172A] p-6 sm:p-7 space-y-4">
                <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold text-white">
                  Have an Idea? Let&apos;s Build It Together.
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Get a tailored architecture plan, timeline, and quote built around your exact operations.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEnquiryForm((prev) => ({ ...prev, enquiryType: 'Custom Software' }));
                    scrollToSection('contact');
                  }}
                  className="v-shimmer-btn h-10 w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2 v-press"
                >
                  <span>Request Custom Quote</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 reveal-stagger">
              {PSSR_SERVICES.map((service) => (
                <SpotlightCard key={service.title} className="p-6 rounded-2xl border border-[#1E293B] bg-[#0F172A] space-y-2">
                  <h4 className="text-sm font-semibold text-white">{service.title}</h4>
                  <p className="text-xs leading-relaxed text-slate-300">{service.detail}</p>
                </SpotlightCard>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. LEAD CAPTURE & ONBOARDING SECTION */}
      <section id="contact" className="py-16 sm:py-20 scroll-mt-20">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <span className={`text-xs font-semibold uppercase tracking-[0.18em] block ${accentText}`}>
                Get Started
              </span>
              <h2 className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${headingText}`}>
                Launch Vidyut at Your School in 24 Hours.
              </h2>
              <p className={`text-base leading-relaxed ${mutedText}`}>
                Share your school or project details below—our team will set up your dedicated campus portal and walk your staff through everything live.
              </p>

              <div className="space-y-2.5 text-xs">
                {[
                  '1. Quick 15-minute live walkthrough for your principal & office team',
                  '2. Dedicated school code, classes (LKG–10) & fee setup',
                  '3. Ready for admissions, A4 receipts, attendance & Bulk SMS'
                ].map((step) => (
                  <div key={step} className={`flex items-center gap-2 ${mutedText}`}>
                    <Check className="w-4 h-4 text-[#10B981] shrink-0" />
                    <span>{step}</span>
                  </div>
                ))}
              </div>

              <div className={`space-y-3 pt-4 border-t text-sm ${isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'} ${mutedText}`}>
                <div className="flex items-center gap-3">
                  <Mail className={`w-4 h-4 shrink-0 ${accentText}`} />
                  <a href="mailto:pssr0930@gmail.com" className="hover:underline">pssr0930@gmail.com</a>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className={`w-4 h-4 shrink-0 ${accentText}`} />
                  <a href="tel:+919121454554" className="hover:underline">+91 91214 54554</a>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className={`w-4 h-4 shrink-0 ${accentText}`} />
                  <span>PSSR Technologies · Kakinada, Andhra Pradesh</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className={`rounded-2xl border p-6 sm:p-8 space-y-5 ${cardSurface}`}>
                {!enquirySuccess && (
                  <div className={`flex flex-wrap items-center gap-2 pb-4 border-b border-dashed ${isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'}`}>
                    <span className={`text-[11px] font-semibold uppercase tracking-wider mr-1 ${subtleText}`}>
                      Quick Select:
                    </span>
                    {[
                      {
                        label: 'Book School Demo',
                        type: 'School OS' as const,
                        msg: 'Hi PSSR team, we would like to schedule a live demo of Vidyut for our school.'
                      },
                      {
                        label: 'Request School Pricing',
                        type: 'School OS' as const,
                        msg: 'Please share Vidyut pricing & onboarding timeline for our school.'
                      },
                      {
                        label: 'Custom Software Project',
                        type: 'Custom Software' as const,
                        msg: 'We are looking to build a custom web/software solution for our organisation.'
                      }
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          setEnquiryForm((prev) => ({
                            ...prev,
                            enquiryType: preset.type,
                            description: preset.msg
                          }))
                        }
                        className={`px-2.5 py-1 rounded-full border text-[11px] font-medium v-press ${
                          isLight
                            ? 'bg-[#F8FAFC] border-[#CBD5E1] hover:border-[#2563EB] text-[#0F172A]'
                            : 'bg-[#0B1120] border-[#334155] hover:border-[#60A5FA] text-[#E2E8F0]'
                        }`}
                      >
                        + {preset.label}
                      </button>
                    ))}
                  </div>
                )}

                {enquirySuccess ? (
                  <div className="py-8 text-center space-y-4 v-alert-in">
                    <div className="w-12 h-12 rounded-full border bg-emerald-950/40 border-emerald-800/50 text-emerald-400 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h3 className={`text-xl font-bold ${headingText}`}>Enquiry Received</h3>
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
                      className="h-10 px-5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg v-press"
                    >
                      Send Another Enquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleEnquirySubmit} className="space-y-4" noValidate>
                    {enquiryError && (
                      <div className="p-3 rounded-lg border border-red-300 bg-red-50 text-red-700 text-xs font-medium flex items-start gap-2 v-alert-in">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{enquiryError}</span>
                      </div>
                    )}

                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="enquiry-website">Website</label>
                      <input
                        id="enquiry-website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={enquiryForm.website}
                        onChange={(e) => setEnquiryForm({ ...enquiryForm, website: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="enquiry-fullName" className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
                          Full Name *
                        </label>
                        <input
                          id="enquiry-fullName"
                          type="text"
                          required
                          value={enquiryForm.fullName}
                          onChange={(e) => setEnquiryForm({ ...enquiryForm, fullName: e.target.value })}
                          placeholder="e.g. Dr. Ramesh Kumar"
                          className={`w-full h-10 px-3 text-sm border rounded-lg focus:outline-none focus:border-[#2563EB] ${
                            isLight ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]' : 'bg-[#0B1120] border-[#334155] text-white placeholder:text-slate-500'
                          }`}
                        />
                      </div>

                      <div>
                        <label htmlFor="enquiry-email" className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
                          Email Address *
                        </label>
                        <input
                          id="enquiry-email"
                          type="email"
                          required
                          value={enquiryForm.email}
                          onChange={(e) => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
                          placeholder="name@organization.com"
                          className={`w-full h-10 px-3 text-sm border rounded-lg focus:outline-none focus:border-[#2563EB] ${
                            isLight ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]' : 'bg-[#0B1120] border-[#334155] text-white placeholder:text-slate-500'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="enquiry-phone" className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
                          Phone Number *
                        </label>
                        <input
                          id="enquiry-phone"
                          type="tel"
                          required
                          value={enquiryForm.phone}
                          onChange={(e) => setEnquiryForm({ ...enquiryForm, phone: e.target.value })}
                          placeholder="+91 98765 43210"
                          className={`w-full h-10 px-3 text-sm border rounded-lg focus:outline-none focus:border-[#2563EB] ${
                            isLight ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]' : 'bg-[#0B1120] border-[#334155] text-white placeholder:text-slate-500'
                          }`}
                        />
                      </div>

                      <div>
                        <label htmlFor="enquiry-organization" className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
                          Organisation Name (Optional)
                        </label>
                        <input
                          id="enquiry-organization"
                          type="text"
                          value={enquiryForm.organization}
                          onChange={(e) => setEnquiryForm({ ...enquiryForm, organization: e.target.value })}
                          placeholder="School or company name"
                          className={`w-full h-10 px-3 text-sm border rounded-lg focus:outline-none focus:border-[#2563EB] ${
                            isLight ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]' : 'bg-[#0B1120] border-[#334155] text-white placeholder:text-slate-500'
                          }`}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="enquiry-type" className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
                        Enquiry Type *
                      </label>
                      <select
                        id="enquiry-type"
                        value={enquiryForm.enquiryType}
                        onChange={(e) => setEnquiryForm({ ...enquiryForm, enquiryType: e.target.value as any })}
                        className={`w-full h-10 px-3 text-sm border rounded-lg focus:outline-none focus:border-[#2563EB] ${
                          isLight ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]' : 'bg-[#0B1120] border-[#334155] text-white'
                        }`}
                      >
                        <option value="School OS">Vidyut Enquiry</option>
                        <option value="Custom Software">Custom Software Development</option>
                        <option value="Web Development">Web Application Development</option>
                        <option value="Automation">Business Automation</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="enquiry-description" className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
                        Message / Project Requirements *
                      </label>
                      <textarea
                        id="enquiry-description"
                        rows={4}
                        required
                        value={enquiryForm.description}
                        onChange={(e) => setEnquiryForm({ ...enquiryForm, description: e.target.value })}
                        placeholder="Tell us about your school or software requirements..."
                        className={`w-full p-3 text-sm border rounded-lg focus:outline-none focus:border-[#2563EB] ${
                          isLight ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]' : 'bg-[#0B1120] border-[#334155] text-white placeholder:text-slate-500'
                        }`}
                      />
                    </div>

                    <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span className={`text-xs ${subtleText}`}>Saved directly to our team&apos;s Agent Portal.</span>
                      <button
                        type="submit"
                        disabled={isSubmittingEnquiry}
                        className="v-shimmer-btn h-10 px-6 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2 v-press"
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
      <footer className={`border-t transition-colors ${isLight ? 'bg-white border-[#E2E8F0]' : 'bg-[#0B1120] border-[#1E293B]'}`}>
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-start text-xs">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <VidyutWordmark className="h-5" />
            </div>
            <p className={`leading-relaxed max-w-sm ${mutedText}`}>
              Building practical digital products and custom software solutions by PSSR Technologies.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2">
            <p className={`font-semibold uppercase tracking-wider text-[11px] ${headingText}`}>Navigation</p>
            <div className={`grid grid-cols-2 gap-y-1.5 gap-x-4 ${mutedText}`}>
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
              <button type="button" onClick={() => navigate('/portal')} className="text-left hover:underline">
                School Login
              </button>
              <button type="button" onClick={() => navigate('/agent/login')} className="text-left hover:underline">
                Agent Portal
              </button>
            </div>
          </div>

          <div className={`md:col-span-3 space-y-2 ${mutedText}`}>
            <p className={`font-semibold uppercase tracking-wider text-[11px] ${headingText}`}>Contact</p>
            <p>pssr0930@gmail.com</p>
            <p>+91 91214 54554</p>
            <p>Kakinada, Andhra Pradesh</p>
          </div>
        </div>

        <div className={`border-t py-4 px-5 sm:px-8 text-center text-[11px] ${isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'} ${subtleText}`}>
          © 2026 PSSR Technologies. All rights reserved.
        </div>
      </footer>

      {/* SCREENSHOT LIGHTBOX MODAL */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 v-modal-backdrop"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-6xl w-full bg-[#0D1117] border border-slate-700 rounded-xl overflow-hidden shadow-2xl v-modal-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-slate-800 bg-[#0F172A] gap-4">
              <div className="min-w-0">
                <h4 className="text-sm font-semibold text-white truncate">
                  {CAROUSEL_SLIDES[lightboxIndex].number}. {CAROUSEL_SLIDES[lightboxIndex].title}
                </h4>
                <p className="text-xs text-slate-400 truncate">
                  {CAROUSEL_SLIDES[lightboxIndex].description}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length)
                  }
                  className="p-1.5 rounded border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
                  aria-label="Previous screenshot"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % CAROUSEL_SLIDES.length)}
                  className="p-1.5 rounded border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
                  aria-label="Next screenshot"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  className="p-1.5 rounded border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 ml-1"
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
