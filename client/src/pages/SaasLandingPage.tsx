import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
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
    title: 'Main Dashboard',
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
  { id: 'about', label: 'Vidyut' },
  { id: 'features', label: 'Features' },
  { id: 'collaborations', label: 'Collaborations' },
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
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start']
  });
  const heroY = useTransform(heroScroll, [0, 1], [0, -56]);
  const heroScale = useTransform(heroScroll, [0, 1], [1, 0.93]);
  const heroOpacity = useTransform(heroScroll, [0, 0.9], [1, 0.18]);

  // Scroll state for subtle sticky navbar transition
  const [hasScrolled, setHasScrolled] = useState(false);

  // Carousel State
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedSmsPreset, setSelectedSmsPreset] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isCarouselHovered, setIsCarouselHovered] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Navigation State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<string>('');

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

  // Sticky navbar scroll transition & active section tracking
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

  // Editorial Neutral Palette:
  // Light Mode: Warm off-white #F8FAFC, White #FFFFFF, Charcoal #0F172A, Muted Blue #2563EB
  // Dark Mode: Charcoal #0B1120 / #0F172A, Muted Blue #7E9AB3
  const surfaceWarm = isLight
    ? 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0]'
    : 'bg-[#0B1120] text-[#F8FAFC] border-[#1E293B]';
  const surfaceWhite = surfaceWarm;
  const cardSurface = isLight
    ? 'bg-white border-[#E2E8F0]'
    : 'bg-[#0F172A] border-[#334155]';
  const mutedText = isLight ? 'text-[#475569]' : 'text-[#CBD5E1]';
  const subtleText = isLight ? 'text-[#64748B]' : 'text-[#94A3B8]';
  const headingText = isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]';
  const accentText = isLight ? 'text-[#2563EB]' : 'text-[#60A5FA]';

  return (
    <div
      className={`min-h-screen font-sans antialiased overflow-x-clip transition-colors relative ${
        isLight ? 'bg-[#F8FAFC] text-[#0F172A]' : 'bg-[#0B1120] text-[#F8FAFC]'
      }`}
    >
      <ScrollProgressBar />
      <CinematicCursorGlow />
      {/* STICKY NAVIGATION BAR */}
      <header
        className={`sticky top-0 z-40 transition-all duration-200 ${
          hasScrolled
            ? isLight
              ? 'bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0] shadow-[0_1px_12px_rgba(36,43,50,0.05)]'
              : 'bg-[#0B1120]/95 backdrop-blur-sm border-b border-[#1E293B] shadow-md'
            : isLight
              ? 'bg-[#F8FAFC]/90 border-b border-transparent'
              : 'bg-[#0B1120]/90 border-b border-transparent'
        }`}
      >
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Vidyut Brand Logo */}
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="flex items-center text-left focus:outline-none shrink-0"
          >
            <VidyutWordmark className="h-7 sm:h-8" />
          </button>

          {/* Right: Navigation Links & School Login */}
          <div className="hidden lg:flex items-center gap-2">
            <nav className="flex items-center gap-1 text-[13px] font-medium mr-2">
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
                          ? 'text-[#0F172A] font-semibold'
                          : 'text-[#475569] hover:text-[#0F172A]'
                        : isActive
                          ? 'text-white font-semibold'
                          : 'text-[#CBD5E1] hover:text-white'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute bottom-0 left-3 right-3 h-[2px] bg-[#2563EB]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            <ThemeToggle compact className="!h-9 !w-9" />

            <button
              type="button"
              onClick={() => navigate('/portal')}
              className="v-shimmer-btn h-9 inline-flex items-center gap-2 px-4 text-[13px] font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded v-press"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>School Login</span>
            </button>
          </div>

          {/* Mobile Actions + Menu Toggle */}
          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className={`p-2 rounded transition-colors ${mutedText}`}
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
              isLight ? 'border-[#E2E8F0] bg-white' : 'border-[#1E293B] bg-[#0F172A]'
            }`}
          >
            {NAV_SECTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`block w-full text-left px-3 py-2.5 rounded text-sm font-medium transition-colors ${
                  activeNav === item.id ? `${headingText} font-semibold` : mutedText
                }`}
              >
                {item.label}
              </button>
            ))}
            <div
              className={`pt-3 mt-2 border-t ${
                isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'
              }`}
            >
              <button
                type="button"
                onClick={() => navigate('/portal')}
                className="w-full h-10 px-4 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>School Login</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 1. TYPOGRAPHY-LED HERO SECTION */}
      <section ref={heroRef} id="home" className={`relative overflow-hidden border-b transition-colors ${surfaceWarm}`}>
        {/* Subtle Architectural Grid + Atmospheric Drifting Aurora Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: isLight
              ? 'radial-gradient(rgba(15, 23, 42, 0.08) 1px, transparent 1px)'
              : 'radial-gradient(rgba(148, 163, 184, 0.12) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            maskImage: 'radial-gradient(ellipse 75% 75% at 50% 35%, black 35%, transparent 100%)'
          }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className={`v-aura-drift absolute -top-24 left-1/2 -translate-x-1/2 w-[620px] h-[280px] rounded-full blur-3xl ${
              isLight ? 'bg-blue-500/12' : 'bg-blue-500/22'
            }`}
          />
          <div
            className={`v-aura-drift absolute top-24 left-1/3 w-[340px] h-[220px] rounded-full blur-3xl ${
              isLight ? 'bg-cyan-400/10' : 'bg-cyan-500/12'
            }`}
            style={{ animationDelay: '-4s' }}
          />
        </div>

        <motion.div
          style={{ y: heroY, scale: heroScale, opacity: heroOpacity }}
          className="relative max-w-[1180px] mx-auto px-5 sm:px-8 pt-5 pb-14 sm:pt-7 sm:pb-16 will-change-transform"
        >
          <div className="max-w-3xl mx-auto text-center space-y-5">
            {/* Highlighted Transparent Vidyut Brand Lockup */}
            <div className="relative flex flex-col items-center justify-center py-2 v-text-rise">
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute w-72 h-24 rounded-full blur-3xl ${
                  isLight ? 'bg-blue-500/10' : 'bg-blue-500/20'
                }`}
              />
              <img
                src={isLight ? '/vidyut-logo-full.png' : '/vidyut-logo-full-white.png'}
                alt="Vidyut — Schools, Made Simpler."
                className="relative h-24 sm:h-28 md:h-32 w-auto object-contain select-none drop-shadow-sm"
              />
              <div
                className={`mt-4 h-0.5 w-20 rounded-full ${
                  isLight
                    ? 'bg-gradient-to-r from-transparent via-[#2563EB]/60 to-transparent'
                    : 'bg-gradient-to-r from-transparent via-blue-400/70 to-transparent'
                }`}
              />
            </div>

            <h1
              className={`font-['Plus_Jakarta_Sans',sans-serif] text-4xl sm:text-5xl lg:text-[58px] font-bold tracking-[-0.03em] leading-[1.08] ${headingText}`}
            >
              <span className="block overflow-hidden">
                <span className="block v-text-rise v-delay-1">A better way to</span>
              </span>
              <span className="block overflow-hidden">
                <span className="block v-text-rise v-delay-2">manage your school.</span>
              </span>
            </h1>

            <p
              className={`font-['Plus_Jakarta_Sans',sans-serif] text-lg sm:text-xl font-medium v-text-rise v-delay-3 ${accentText}`}
            >
              Less paperwork. More clarity. Everything connected.
            </p>

            <p className={`text-base sm:text-[17px] leading-[1.7] max-w-2xl mx-auto v-text-rise v-delay-4 ${mutedText}`}>
              Vidyut is an integrated school management platform designed to simplify everyday school operations, from student records and attendance to fee collection, professional receipts and parent communication.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2 v-text-rise v-delay-5">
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
                className="v-shimmer-btn group h-11 inline-flex items-center gap-2 px-6 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded v-press shadow-md"
              >
                <span>Book a Free Demo</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('showcase')}
                className={`h-11 inline-flex items-center gap-2 px-6 border text-sm font-semibold rounded v-press ${
                  isLight
                    ? 'bg-white hover:bg-[#EFECE6] text-[#0F172A] border-[#CBD5E1]'
                    : 'bg-[#0F172A] hover:bg-[#1E293B] text-[#F8FAFC] border-[#3C4752]'
                }`}
              >
                <span>Explore Vidyut</span>
              </button>
            </div>

            {/* Lead Conversion Trust Strip */}
            <div className={`pt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium v-text-rise v-delay-6 ${subtleText}`}>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Live in 24 Hours</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Dedicated Campus Portal</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Dual-Copy A4 Receipts &amp; Bulk SMS</span>
              </span>
            </div>
          </div>
        </motion.div>

        {/* SaaS Portfolio Proof Metrics Bar */}
        <div className={`border-t ${isLight ? 'border-[#E2E8F0] bg-white/75' : 'border-[#1E293B] bg-[#0F172A]/60'}`}>
          <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div>
              <p className={`font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-bold tracking-tight ${headingText}`}>LKG – 10</p>
              <p className={`text-xs mt-1 ${subtleText}`}>Complete Grade Coverage</p>
            </div>
            <div>
              <p className={`font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-bold tracking-tight ${accentText}`}>&lt; 30s</p>
              <p className={`text-xs mt-1 ${subtleText}`}>Dual-Copy A4 Fee Receipts</p>
            </div>
            <div>
              <p className={`font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-bold tracking-tight ${headingText}`}>100%</p>
              <p className={`text-xs mt-1 ${subtleText}`}>Isolated School Workspaces</p>
            </div>
            <div>
              <p className={`font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-bold tracking-tight ${accentText}`}>24/7</p>
              <p className={`text-xs mt-1 ${subtleText}`}>Cloud-Synced Campus Access</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHAT IS VIDYUT? */}
      <section
        id="about"
        className={`py-16 sm:py-22 border-b scroll-mt-16 transition-colors ${surfaceWhite}`}
      >
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-4">
              <span className={`text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-1.5 ${accentText}`}>
                <span>What Is</span>
                <VidyutWordmark className="h-3.5" />
                <span>?</span>
              </span>
              <h2
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${headingText}`}
              >
                Running a school involves a lot. Managing it shouldn&apos;t.
              </h2>
              <p className={`text-base leading-[1.7] ${mutedText}`}>
                Every school day depends on accurate student records, timely attendance, clear fee accounting, and prompt parent communication. When those tasks live in separate paper registers and spreadsheets, staff spend hours cross-checking basic information.
              </p>
              <p className={`text-sm leading-[1.7] ${mutedText}`}>
                Vidyut replaces that fragmentation with one structured platform built around how schools actually work.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 reveal-stagger">
              {[
                {
                  num: '01',
                  title: 'Scattered student records',
                  desc: 'Keep admissions, class lists, registration numbers, and parent contact details in one searchable directory.'
                },
                {
                  num: '02',
                  title: 'Manual attendance management',
                  desc: 'Mark daily Present, Absent, or Late status per class and monitor unmarked registers without paper sheets.'
                },
                {
                  num: '03',
                  title: 'Disconnected fee & receipt records',
                  desc: 'Track tuition, concessions, UPI and cash payments, and issue dual-copy A4 receipts from the same ledger.'
                },
                {
                  num: '04',
                  title: 'Slow parent communication',
                  desc: 'Send announcements, fee reminders, and holiday updates through Bulk SMS instead of calling families one by one.'
                }
              ].map((item) => (
                <SpotlightCard key={item.num} className={`rounded-lg border p-5 space-y-2 ${cardSurface}`}>
                  <span className={`font-mono text-xs font-bold ${accentText}`}>{item.num}</span>
                  <h3 className={`text-sm font-bold ${headingText}`}>{item.title}</h3>
                  <p className={`text-xs leading-relaxed ${mutedText}`}>{item.desc}</p>
                </SpotlightCard>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. HIGHLIGHTED FEATURE A: BULK SMS */}
      <section
        id="features"
        className={`py-16 sm:py-22 border-b scroll-mt-16 transition-colors ${surfaceWarm}`}
      >
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#2563EB]/10 border border-[#2563EB]/30 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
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
                className={`p-3.5 rounded-lg border flex flex-wrap items-center gap-2 text-xs font-semibold ${cardSurface}`}
              >
                <span className={`px-2.5 py-1 rounded bg-[#2563EB]/10 ${accentText}`}>
                  1. Select recipients
                </span>
                <ArrowRight className={`w-3.5 h-3.5 ${subtleText}`} />
                <span className={`px-2.5 py-1 rounded bg-[#2563EB]/10 ${accentText}`}>
                  2. Prepare message
                </span>
                <ArrowRight className={`w-3.5 h-3.5 ${subtleText}`} />
                <span className={`px-2.5 py-1 rounded bg-[#2563EB]/10 ${accentText}`}>
                  3. Send communication
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
                <div className="space-y-2">
                  <h3 className={`text-xs font-semibold uppercase tracking-wider ${subtleText}`}>
                    Practical Use Cases
                  </h3>
                  <ul className={`space-y-1.5 text-sm ${mutedText}`}>
                    {[
                      'Important school announcements',
                      'Holiday and event notifications',
                      'Fee payment reminders',
                      'Attendance-related communication',
                      'Examination & PTM schedule updates'
                    ].map((u) => (
                      <li key={u} className="flex items-start gap-2">
                        <Check className={`w-4 h-4 shrink-0 mt-0.5 ${accentText}`} />
                        <span>{u}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className={`text-xs font-semibold uppercase tracking-wider ${subtleText}`}>
                    Key Benefits
                  </h3>
                  <ul className={`space-y-1.5 text-sm ${mutedText}`}>
                    {[
                      'Save time vs. individual calls',
                      'Communicate with parents efficiently',
                      'Keep families informed reliably',
                      'Organised school communication'
                    ].map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <Check className={`w-4 h-4 shrink-0 mt-0.5 ${accentText}`} />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Right: Focused Quick Bulk SMS Presets Preview (Modeled directly on SmsCampaignPage.tsx) */}
            <div className="lg:col-span-6">
              <div className="bg-white text-slate-900 rounded-lg border border-[#CBD5E1] shadow-[0_18px_45px_-16px_rgba(36,43,50,0.16)] p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between text-[11px] text-slate-500 pb-2.5 border-b border-slate-200">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                    <MessageSquare className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Quick Bulk SMS Presets</span>
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    8 Ready-to-Use Templates
                  </span>
                </div>

                {(() => {
                  const presets = [
                    {
                      category: 'ATTENDANCE',
                      title: 'Absence Alert',
                      body: 'Dear Parent, {student_name} of Class {class_name} has been marked ABSENT today ({date}). Please contact {school_name} for any query.'
                    },
                    {
                      category: 'ATTENDANCE',
                      title: 'Late Arrival Notice',
                      body: 'Dear Parent, {student_name} of Class {class_name} arrived late to school today ({time}). Please ensure timely arrival.'
                    },
                    {
                      category: 'FEE & DUES',
                      title: 'Fee Outstanding Reminder',
                      body: 'Dear Parent, fee balance of INR {due_amount} for {student_name} (Class {class_name}) is due. Kindly clear before {due_date}. Thank you, {school_name}.'
                    },
                    {
                      category: 'FEE & DUES',
                      title: 'Fee Receipt Confirmation',
                      body: 'Dear Parent, fee payment of INR {amount} received for {student_name}. Receipt No: {receipt_no}. Thank you, {school_name}.'
                    },
                    {
                      category: 'CIRCULAR',
                      title: 'General Holiday Announcement',
                      body: 'Dear Parents, {school_name} will remain closed on {date} on account of {holiday_reason}. Regular classes resume on {resume_date}.'
                    },
                    {
                      category: 'EMERGENCY',
                      title: 'Weather / Rain Holiday',
                      body: 'Dear Parents, {school_name} remains closed today ({date}) due to heavy rain alert. Online study material sent.'
                    },
                    {
                      category: 'ACADEMICS',
                      title: 'Parent-Teacher Meeting (PTM)',
                      body: 'Dear Parents, Parent-Teacher Meeting (PTM) & Progress Report Card distribution for {student_name} (Class {class_name}) is scheduled on {ptm_date} from {ptm_time}.'
                    },
                    {
                      category: 'EVENTS',
                      title: 'Annual Sports & Cultural Day',
                      body: 'Dear Parents, Annual Sports & Cultural Day event is on {event_date} at {school_name} campus. All parents are cordially invited!'
                    }
                  ];
                  const activePreset = presets[selectedSmsPreset] || presets[0];

                  return (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {presets.map((preset, idx) => {
                          const isSelected = idx === selectedSmsPreset;
                          return (
                            <button
                              key={preset.title}
                              type="button"
                              onClick={() => setSelectedSmsPreset(idx)}
                              className={`text-left p-3 rounded border transition-colors ${
                                isSelected
                                  ? 'bg-[#F8FAFC] border-[#2563EB] ring-1 ring-[#2563EB]/30'
                                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                              }`}
                            >
                              <span className="text-[10px] font-mono font-semibold text-[#2563EB] block">
                                {preset.category}
                              </span>
                              <span className="text-xs font-bold text-slate-900 block mt-0.5 truncate">
                                {preset.title}
                              </span>
                              <span className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                                {preset.body}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-slate-800">
                            Selected Template: {activePreset.title}
                          </span>
                          <span className="font-mono text-[10px] text-[#2563EB]">
                            {activePreset.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed font-sans">
                          &ldquo;{activePreset.body}&rdquo;
                        </p>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. HIGHLIGHTED FEATURE B: PROFESSIONAL A4 FEE RECEIPTS */}
      <section className={`py-16 sm:py-22 border-b transition-colors ${surfaceWhite}`}>
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 order-2 lg:order-1">
              <div className="bg-white text-slate-900 rounded-lg border border-[#CBD5E1] shadow-[0_18px_45px_-16px_rgba(36,43,50,0.16)] p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between text-[11px] text-slate-500 pb-2 border-b border-slate-200">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                    <Printer className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>A4 Dual-Copy Printable Fee Receipt</span>
                  </span>
                  <span className="font-mono">A4 Portrait · 2 Copies / Sheet</span>
                </div>

                <div className="border border-slate-300 rounded p-4 space-y-3 bg-white">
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
                      <span className="inline-block px-2 py-0.5 rounded bg-[#0F172A] text-white text-[9px] font-bold tracking-wider uppercase">
                        PARENT COPY
                      </span>
                      <p className="text-[11px] font-mono font-bold text-slate-900 mt-1">
                        Receipt: REC-2026-014
                      </p>
                      <p className="text-[10px] text-slate-600">Date: 28 Nov 2026</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] bg-[#F8FAFC] p-2.5 rounded border border-[#E2E8F0]">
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

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px]">
                    <div className="p-2 rounded bg-[#F8FAFC] border border-[#E2E8F0]">
                      <span className="text-slate-500 block text-[10px]">Total Payable</span>
                      <span className="font-mono font-bold text-slate-900">₹ 17,200</span>
                    </div>
                    <div className="p-2 rounded bg-emerald-50 border border-emerald-200">
                      <span className="text-emerald-700 block text-[10px]">Amount Paid</span>
                      <span className="font-mono font-bold text-emerald-800">₹ 17,200</span>
                    </div>
                    <div className="p-2 rounded bg-[#F8FAFC] border border-[#E2E8F0]">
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

                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <Scissors className="w-3 h-3 shrink-0" />
                  <div className="flex-1 border-t border-dashed border-slate-300" />
                  <span>SCHOOL COPY BELOW ON PRINTED A4 SHEET</span>
                  <div className="flex-1 border-t border-dashed border-slate-300" />
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5 order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#2563EB]/10 border border-[#2563EB]/30 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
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

              <ul
                className={`space-y-2 text-sm pt-2 border-t ${
                  isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'
                } ${mutedText}`}
              >
                {[
                  'Dual-copy A4 receipt format (Parent Copy & School Copy)',
                  'Displays school branding, receipt number, student & class details',
                  'Shows fee particulars, payment mode, amount paid, and balance',
                  'Consistent formatting for instant printing or PDF download'
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className={`w-4 h-4 shrink-0 mt-0.5 ${accentText}`} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. OTHER CORE MODULES (C–G) */}
      <section className={`py-16 sm:py-20 border-b transition-colors ${surfaceWarm}`}>
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 space-y-10">
          <Reveal className="max-w-2xl space-y-2">
            <span className={`text-xs font-semibold uppercase tracking-[0.16em] block ${accentText}`}>
              Core School Modules
            </span>
            <h2
              className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] ${headingText}`}
            >
              Complete Everyday Administration
            </h2>
          </Reveal>

          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className={`lg:col-span-6 rounded-lg border p-6 sm:p-7 space-y-3 ${cardSurface}`}>
              <span className={`font-mono text-xs font-bold ${accentText}`}>
                C · STUDENT MANAGEMENT
              </span>
              <h3 className={`font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold ${headingText}`}>
                Every Student Record, Organised in One Place.
              </h3>
              <p className={`text-sm leading-relaxed ${mutedText}`}>
                Maintain student profiles, registration numbers, parent phone numbers, class and section organisation, and quick lookup—reducing dependency on scattered paper records.
              </p>
            </div>

            <div className={`lg:col-span-6 rounded-lg border p-6 sm:p-7 space-y-3 ${cardSurface}`}>
              <span className={`font-mono text-xs font-bold ${accentText}`}>
                D · ATTENDANCE MANAGEMENT
              </span>
              <h3 className={`font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold ${headingText}`}>
                Attendance Tracking Made Simpler.
              </h3>
              <p className={`text-sm leading-relaxed ${mutedText}`}>
                Mark daily student attendance per class and section with Present, Absent, or Late status toggles, view class totals at a glance, and reduce manual register maintenance.
              </p>
            </div>

            <div className={`lg:col-span-4 rounded-lg border p-6 space-y-3 ${cardSurface}`}>
              <span className={`font-mono text-xs font-bold ${accentText}`}>
                E · FEE MANAGEMENT
              </span>
              <h3 className={`font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold ${headingText}`}>
                Manage School Fees with Better Clarity.
              </h3>
              <p className={`text-sm leading-relaxed ${mutedText}`}>
                Organise fee structures, track student-wise payments and payment history, view outstanding balances, and generate A4 receipts directly from recorded payments.
              </p>
            </div>

            <div className={`lg:col-span-4 rounded-lg border p-6 space-y-3 ${cardSurface}`}>
              <span className={`font-mono text-xs font-bold ${accentText}`}>
                F · STAFF MANAGEMENT
              </span>
              <h3 className={`font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold ${headingText}`}>
                Keep Staff Information Organised.
              </h3>
              <p className={`text-sm leading-relaxed ${mutedText}`}>
                Manage teaching and non-teaching staff records, employee IDs, designations, login credentials, and role-based permissions from one directory.
              </p>
            </div>

            <div className={`lg:col-span-4 rounded-lg border p-6 space-y-3 ${cardSurface}`}>
              <span className={`font-mono text-xs font-bold ${accentText}`}>
                G · SCHOOL ADMINISTRATION
              </span>
              <h3 className={`font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold ${headingText}`}>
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
        className={`py-16 sm:py-20 border-b scroll-mt-16 transition-colors ${surfaceWhite}`}
      >
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
              <div className="space-y-2 max-w-2xl">
                <span className={`text-xs font-semibold uppercase tracking-[0.16em] block ${accentText}`}>
                  Product Showcase
                </span>
                <h2
                  className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] ${headingText}`}
                >
                  Take a Closer Look at Vidyut.
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAutoPlaying((prev) => !prev)}
                  className={`h-9 px-3 rounded border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                    isLight
                      ? 'border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A]'
                      : 'border-[#334155] bg-[#0F172A] hover:bg-[#1E293B] text-[#F8FAFC]'
                  }`}
                >
                  {isAutoPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>Auto</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleManualSlide(currentSlide - 1)}
                  className={`h-9 w-9 rounded border inline-flex items-center justify-center transition-colors ${
                    isLight
                      ? 'border-[#CBD5E1] bg-white hover:border-[#2563EB] text-[#0F172A]'
                      : 'border-[#334155] bg-[#0F172A] hover:border-[#60A5FA] text-[#F8FAFC]'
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
                      ? 'border-[#CBD5E1] bg-white hover:border-[#2563EB] text-[#0F172A]'
                      : 'border-[#334155] bg-[#0F172A] hover:border-[#60A5FA] text-[#F8FAFC]'
                  }`}
                  aria-label="Next screenshot"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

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
                        ? 'bg-[#2563EB] text-white border-[#2563EB]'
                        : isLight
                          ? 'bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#0F172A] border-[#E2E8F0]'
                          : 'bg-[#0F172A] hover:bg-[#1E293B] text-[#CBD5E1] border-[#334155]'
                    }`}
                  >
                    <span
                      className={`font-mono text-[11px] font-bold ${
                        isActive ? 'text-white/85' : accentText
                      }`}
                    >
                      {slide.number}
                    </span>
                    <span className="truncate">{slide.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Carousel Main Frame (55-60% width for balanced viewing) */}
            <motion.div
              initial={{ opacity: 0, y: 44, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl mx-auto"
              style={{ perspective: '1200px' }}
            >
              <div
                onMouseEnter={() => setIsCarouselHovered(true)}
                onMouseLeave={(e) => {
                  setIsCarouselHovered(false);
                  e.currentTarget.style.transform = 'rotateX(0deg) rotateY(0deg)';
                }}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = (e.clientX - rect.left) / rect.width - 0.5;
                  const y = (e.clientY - rect.top) / rect.height - 0.5;
                  e.currentTarget.style.transform = `rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 3).toFixed(2)}deg)`;
                }}
                className={`rounded-lg border bg-[#0D1117] overflow-hidden shadow-[0_24px_60px_-15px_rgba(37,99,235,0.22)] transition-transform duration-200 ease-out ${
                  isLight ? 'border-[#CBD5E1]' : 'border-[#334155]'
                }`}
              >
                <div className="h-9 px-4 flex items-center justify-between border-b bg-[#0F172A] border-[#1E293B]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                  </div>
                  <span className="text-xs font-medium text-slate-300 truncate px-3">
                    {activeSlide.number}. {activeSlide.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(currentSlide)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors"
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
                <div className="space-y-1">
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
                  className={`h-9 px-4 rounded border text-xs font-semibold inline-flex items-center gap-2 shrink-0 v-press ${
                    isLight
                      ? 'border-[#CBD5E1] bg-white hover:border-[#2563EB] text-[#0F172A]'
                      : 'border-[#334155] bg-[#0F172A] hover:border-[#60A5FA] text-[#F8FAFC]'
                  }`}
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>View Full Screen</span>
                </button>
              </div>
            </motion.div>
          </Reveal>
        </div>
      </section>

      {/* 7. WHY CHOOSE VIDYUT & HOW IT WORKS */}
      <section className={`py-16 sm:py-20 border-b transition-colors ${surfaceWarm}`}>
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 space-y-16">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-3">
              <span className={`text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-1.5 ${accentText}`}>
                <span>Why Choose</span>
                <VidyutWordmark className="h-3.5" />
              </span>
              <h2
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-bold tracking-[-0.02em] ${headingText}`}
              >
                A Practical Alternative to Disconnected Registers.
              </h2>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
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
                  <Check className={`w-4 h-4 shrink-0 ${accentText}`} />
                  <span className={headingText}>{point}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal className={`pt-12 border-t space-y-8 ${isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'}`}>
            <div className="space-y-2">
              <span className={`text-xs font-semibold uppercase tracking-[0.16em] block ${accentText}`}>
                How It Works
              </span>
              <h2
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-bold tracking-[-0.02em] ${headingText}`}
              >
                From Daily Sign-In to Parent Communication
              </h2>
            </div>

            <div
              className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 rounded-lg border overflow-hidden gap-px reveal-stagger ${
                isLight ? 'border-[#E2E8F0] bg-[#E2E8F0]' : 'border-[#334155] bg-[#334155]'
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
                  desc: 'Organise student records, staff directories, class lists, and daily attendance in one place.'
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
                  className={`p-6 space-y-2 ${isLight ? 'bg-white' : 'bg-[#0F172A]'}`}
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
        className={`py-16 sm:py-20 border-b scroll-mt-16 transition-colors ${surfaceWhite}`}
      >
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <div
                className={`rounded-lg overflow-hidden border ${
                  isLight ? 'border-[#E2E8F0] bg-[#F8FAFC]' : 'border-[#334155] bg-[#0F172A]'
                }`}
              >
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
                <span className={`text-xs font-semibold uppercase tracking-[0.16em] block ${accentText}`}>
                  Our Collaborations
                </span>
                <h2
                  className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${headingText}`}
                >
                  Working Together with Educational Institutions.
                </h2>
                <p className={`text-base leading-[1.7] ${mutedText}`}>
                  Vidyut is developed in direct collaboration with active school leadership and office teams—ensuring every workflow matches real campus operations.
                </p>
              </div>

              <div
                className={`space-y-3 pt-4 border-t ${
                  isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'
                }`}
              >
                <span className={`text-xs font-semibold uppercase tracking-wider block ${subtleText}`}>
                  Verified Institution on Vidyut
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
                          ? 'border-[#CBD5E1] bg-white hover:border-[#2563EB] text-[#0F172A]'
                          : 'border-[#334155] bg-[#0B1120] hover:border-[#60A5FA] text-[#F8FAFC]'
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
        className="py-16 sm:py-22 border-b scroll-mt-16 bg-[#0F172A] text-[#F8FAFC] border-[#334155]"
      >
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 space-y-12">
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
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9BB3C7] block">
                    PSSR Technologies
                  </span>
                  <span className="text-xs text-[#CBD5E1]">
                    Software &amp; Digital Solutions Startup
                  </span>
                </div>
              </div>

              <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight text-white">
                More Than Software. We Build Solutions for Real-World Needs.
              </h2>

              <p className="text-base leading-[1.7] text-[#D0D6DC] max-w-2xl">
                PSSR Technologies is a growing software startup focused on creating practical digital solutions. Vidyut is one of our products, but our vision goes beyond education. We are interested in working with businesses, institutions, startups, and organisations across different industries to turn their ideas and operational requirements into useful software.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-lg border border-[#3B4652] bg-[#1B2127] p-6 sm:p-7 space-y-4">
                <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold text-white leading-snug">
                  Have an Idea? Let&apos;s Build It Together.
                </h3>
                <p className="text-sm text-[#CBD5E1] leading-relaxed">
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
                  className="h-10 w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>Start a Conversation</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 rounded-lg border border-[#334155] bg-[#334155] gap-px overflow-hidden reveal-stagger">
              {PSSR_SERVICES.map((service) => (
                <SpotlightCard key={service.title} className="p-6 space-y-2 bg-[#1D2329]">
                  <h4 className="text-sm font-semibold text-white">{service.title}</h4>
                  <p className="text-xs leading-relaxed text-[#CBD5E1]">{service.detail}</p>
                </SpotlightCard>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 10. CONTACT AND ENQUIRY SECTION */}
      <section
        id="contact"
        className={`py-16 sm:py-22 scroll-mt-16 transition-colors ${surfaceWarm}`}
      >
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <span className={`text-xs font-semibold uppercase tracking-[0.16em] block ${accentText}`}>
                Contact Us
              </span>

              <h2
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${headingText}`}
              >
                Let&apos;s Talk About What You Need.
              </h2>

              <p className={`text-base leading-relaxed ${mutedText}`}>
                Whether you are interested in Vidyut or looking for a custom software solution, tell us what you have in mind. Our team will get in touch.
              </p>

              <div
                className={`space-y-3 pt-4 border-t text-sm ${
                  isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'
                } ${mutedText}`}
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
              <div className={`rounded-lg border p-6 sm:p-8 space-y-5 ${cardSurface}`}>
                {!enquirySuccess && (
                  <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-dashed border-slate-300/60 dark:border-slate-700">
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
                  <div className="py-8 text-center space-y-4">
                    <div
                      className={`w-12 h-12 rounded-full border flex items-center justify-center mx-auto ${
                        isLight
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-emerald-950/60 border-emerald-800 text-emerald-400'
                      }`}
                    >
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
                      className="h-10 px-5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded transition-colors"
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
                          className={`block text-xs font-medium mb-1.5 ${mutedText}`}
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
                          className={`w-full h-10 px-3 text-sm border rounded focus:outline-none focus:border-[#2563EB] ${
                            isLight
                              ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]'
                              : 'bg-[#0B1120] border-[#334155] text-white placeholder:text-slate-500'
                          }`}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="enquiry-email"
                          className={`block text-xs font-medium mb-1.5 ${mutedText}`}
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
                          className={`w-full h-10 px-3 text-sm border rounded focus:outline-none focus:border-[#2563EB] ${
                            isLight
                              ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]'
                              : 'bg-[#0B1120] border-[#334155] text-white placeholder:text-slate-500'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="enquiry-phone"
                          className={`block text-xs font-medium mb-1.5 ${mutedText}`}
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
                          className={`w-full h-10 px-3 text-sm border rounded focus:outline-none focus:border-[#2563EB] ${
                            isLight
                              ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]'
                              : 'bg-[#0B1120] border-[#334155] text-white placeholder:text-slate-500'
                          }`}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="enquiry-organization"
                          className={`block text-xs font-medium mb-1.5 ${mutedText}`}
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
                          className={`w-full h-10 px-3 text-sm border rounded focus:outline-none focus:border-[#2563EB] ${
                            isLight
                              ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]'
                              : 'bg-[#0B1120] border-[#334155] text-white placeholder:text-slate-500'
                          }`}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-type"
                        className={`block text-xs font-medium mb-1.5 ${mutedText}`}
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
                        className={`w-full h-10 px-3 text-sm border rounded focus:outline-none focus:border-[#2563EB] ${
                          isLight
                            ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]'
                            : 'bg-[#0B1120] border-[#334155] text-white'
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
                      <label
                        htmlFor="enquiry-description"
                        className={`block text-xs font-medium mb-1.5 ${mutedText}`}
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
                        className={`w-full p-3 text-sm border rounded focus:outline-none focus:border-[#2563EB] ${
                          isLight
                            ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]'
                            : 'bg-[#0B1120] border-[#334155] text-white placeholder:text-slate-500'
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
                        className="h-10 px-6 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-sm font-semibold rounded transition-colors inline-flex items-center justify-center gap-2"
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
      <footer className={`border-t transition-colors ${surfaceWhite}`}>
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-start text-xs">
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
              Building practical digital products and custom software solutions, including Vidyut for modern educational institutions.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2">
            <p className={`font-semibold uppercase tracking-wider text-[11px] ${headingText}`}>
              Navigation
            </p>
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

          <div className={`md:col-span-3 space-y-2 ${mutedText}`}>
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
            isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'
          } ${subtleText}`}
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
            <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-slate-800 bg-[#0F172A] gap-4">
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
