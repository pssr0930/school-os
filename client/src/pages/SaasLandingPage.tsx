import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogIn,
  Menu,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Check,
  Sparkles,
  Users,
  IndianRupee,
  MessageSquare,
  ShieldCheck,
  Printer,
  Clock
} from 'lucide-react';
import api from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { VidyutWordmark } from '../components/VidyutWordmark';
import { ScrollProgressBar } from '../components/ScrollProgressBar';
import { SpotlightCard } from '../components/SpotlightCard';

interface CarouselSlide {
  number: string;
  shortLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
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
    eyebrow: 'Executive Overview',
    title: 'Your entire school day at a single glance.',
    description:
      'Monitor enrolled students, active teaching staff, daily fee collection, attendance rates, and unmarked registers from one calm screen.',
    bullets: ['Live daily attendance donut', 'Cash, UPI & bank fee split', 'Unmarked register alerts'],
    image: '/screenshots/dashboard.png',
    alt: 'Vidyut Main Dashboard showing student headcount, teaching staff, daily fee collection, and attendance overview'
  },
  {
    number: '02',
    shortLabel: 'Students',
    eyebrow: 'Student Directory',
    title: 'Every student record, searchable in seconds.',
    description:
      'Keep admissions, registration numbers, parent phone numbers, attendance history, and fee balances organized per class and section.',
    bullets: ['Instant class & section filters', 'Complete parent contact details', '1-click student fee ledger'],
    image: '/screenshots/students.png',
    alt: 'Vidyut Student Management directory with class filters, parent contact details, attendance, and fee status'
  },
  {
    number: '03',
    shortLabel: 'Attendance',
    eyebrow: 'Daily Registers',
    title: 'Mark an entire class in under 30 seconds.',
    description:
      'Replace paper attendance registers with fast Present, Absent, and Late toggles plus one-tap bulk marking for teachers.',
    bullets: ['P / A / L quick toggles', 'Mark all present in 1 click', 'Auto-tracked daily cutoff'],
    image: '/screenshots/attendance.png',
    alt: 'Vidyut Attendance Management view with class and section selectors and student status toggles'
  },
  {
    number: '04',
    shortLabel: 'Fees',
    eyebrow: 'Fees & A4 Receipts',
    title: 'Fees, dues, and dual-copy A4 receipts synced.',
    description:
      'Configure tabular class-wise fee structures, accept Cash/UPI/Bank payments, and print clean Office + Student Copy A4 receipts.',
    bullets: ['Dual-copy A4 print receipts', 'Class-wise collection tracker', 'Pending balance follow-ups'],
    image: '/screenshots/fees.png',
    alt: 'Vidyut Fee Dashboard showing total revenue collected, outstanding dues, and class-wise fee breakdown'
  },
  {
    number: '05',
    shortLabel: 'Bulk SMS',
    eyebrow: 'Parent Communication',
    title: 'Send parent alerts & fee reminders effortlessly.',
    description:
      'Choose all parents or a specific class, load editable SMS presets, and broadcast announcements without calling families one by one.',
    bullets: ['Editable SMS presets', 'Class-wise or school-wide send', 'Delivery audit logs'],
    image: '/screenshots/sms.png',
    alt: 'Vidyut Bulk SMS Broadcast and Presets Portal for parent announcements and fee reminders'
  },
  {
    number: '06',
    shortLabel: 'Staff',
    eyebrow: 'Staff & Permissions',
    title: 'Clean role-based access for every team member.',
    description:
      'Give Principals full control and teachers only the modules they need—attendance, student lists, or fee collection.',
    bullets: ['Admin & Teacher portals', 'Granular permission toggles', 'Dedicated login credentials'],
    image: '/screenshots/staff.png',
    alt: 'Vidyut Staff and Teacher Directory showing employee IDs, roles, and permissions'
  }
];

const NAV_SECTIONS = [
  { id: 'modules', label: 'Modules' },
  { id: 'onboarding', label: 'Onboarding' },
  { id: 'faq', label: 'FAQ' },
  { id: 'pssr', label: 'PSSR Studio' },
  { id: 'book', label: 'Contact' }
];

const PSSR_SERVICES = [
  {
    title: 'Custom Software Development',
    detail: 'Software engineered around your organization’s operational workflows and reporting needs.'
  },
  {
    title: 'Web Application Development',
    detail: 'Fast, responsive browser applications built with modern TypeScript, React, and dependable APIs.'
  },
  {
    title: 'Business Management Systems',
    detail: 'Centralized portals for customer records, billing, staff operations, and role-based access.'
  },
  {
    title: 'Workflow Automation',
    detail: 'Practical automation for notifications, SMS alerts, document generation, and office tasks.'
  },
  {
    title: 'Digital Transformation Solutions',
    detail: 'Structured digital infrastructure that replaces scattered spreadsheets and paper registers.'
  },
  {
    title: 'Custom Application Development',
    detail: 'Tailored multi-tenant platforms and product engineering for startups and enterprises.'
  }
];

const FAQS = [
  {
    q: 'How long does it take to set up Vidyut for our school?',
    a: 'Your dedicated school portal (LKG to Class 10, fee structures, and Admin/Staff accounts) is provisioned within 24 hours with full onboarding support from our team.'
  },
  {
    q: 'Do we need extra hardware or server storage?',
    a: 'No. Vidyut runs smoothly in any modern browser on your existing school office PC, laptop, or mobile phone with cloud-synced storage.'
  },
  {
    q: 'Can we print dual-copy A4 fee receipts?',
    a: 'Yes. Every fee payment generates a print-ready A4 dual-copy receipt (Office Copy + Student Copy) with automatic receipt numbers and fee breakdown.'
  },
  {
    q: 'How does teacher and staff access work?',
    a: 'Administrators sign in to the Admin Portal, while teachers get their own Staff Portal with permission-controlled access to attendance, student lists, or fee recording.'
  },
  {
    q: 'Is each school’s data kept separate?',
    a: 'Yes. Each institution gets its own unique School Code, dedicated campus login portal, and strictly isolated student, attendance, and fee records.'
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
    <div ref={ref} className={`reveal-section ${visible ? 'is-visible' : ''} ${className}`}>
      {children}
    </div>
  );
};

export const SaasLandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { isLight } = useTheme();

  const [hasScrolled, setHasScrolled] = useState(false);
  const [showFloatingBar, setShowFloatingBar] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isCarouselHovered, setIsCarouselHovered] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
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
        if (res.data.success && Array.isArray(res.data.schools) && res.data.schools.length > 0) {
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
      const y = window.scrollY;
      setHasScrolled(y > 16);
      setShowFloatingBar(y > 520);
      const scrollY = y + 140;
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
      if (e.key === 'Escape') setLightboxIndex(null);
      else if (e.key === 'ArrowRight') setLightboxIndex((p) => (p === null ? null : (p + 1) % CAROUSEL_SLIDES.length));
      else if (e.key === 'ArrowLeft') setLightboxIndex((p) => (p === null ? null : (p - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length));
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
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
      setEnquiryError('Please describe your school or requirement (at least 10 characters).');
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
            'Thank you! Your demo request has been received. Our team will contact you shortly.',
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
      setEnquiryError(
        err.response?.data?.message || 'Unable to reach the server right now. Please call us directly.'
      );
    } finally {
      setIsSubmittingEnquiry(false);
    }
  };

  const activeSlide = CAROUSEL_SLIDES[currentSlide];
  const nextSlide = CAROUSEL_SLIDES[(currentSlide + 1) % CAROUSEL_SLIDES.length];

  const pageBg = isLight ? 'bg-white text-[#0F172A]' : 'bg-[#070B14] text-[#F8FAFC]';
  const softWash = isLight
    ? 'bg-gradient-to-br from-[#EFF6FF] via-[#F8FAFC] to-[#F5F7FA]'
    : 'bg-gradient-to-br from-[#0B1528] via-[#090F1D] to-[#070B14]';
  const surfaceSoft = isLight ? 'bg-[#F6F8FB]' : 'bg-[#0B1120]';
  const cardSurface = isLight
    ? 'bg-white border-[#E2E8F0] shadow-[0_8px_30px_rgba(15,23,42,0.05)]'
    : 'bg-[#0F172A] border-[#1E293B]';
  const headingText = isLight ? 'text-[#0F172A]' : 'text-white';
  const mutedText = isLight ? 'text-[#475569]' : 'text-[#CBD5E1]';
  const subtleText = isLight ? 'text-[#64748B]' : 'text-[#94A3B8]';
  const accentText = isLight ? 'text-[#2563EB]' : 'text-[#60A5FA]';

  return (
    <div className={`min-h-screen font-sans antialiased overflow-x-clip transition-colors ${pageBg}`}>
      <ScrollProgressBar />

      {/* 1. STICKY TOP HEADER */}
      <header
        className={`sticky top-0 z-40 h-16 border-b backdrop-blur-md transition-all ${
          isLight
            ? hasScrolled
              ? 'bg-white/95 border-[#E2E8F0] shadow-xs'
              : 'bg-white/85 border-[#E2E8F0]/70'
            : hasScrolled
              ? 'bg-[#070B14]/95 border-[#1E293B]'
              : 'bg-[#070B14]/85 border-[#1E293B]/60'
        }`}
      >
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 h-full flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="flex items-center focus:outline-none shrink-0"
          >
            <VidyutWordmark className="h-7" />
          </button>

          <nav className="hidden lg:flex items-center gap-1 text-[13px] font-medium">
            {NAV_SECTIONS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`relative px-3 py-1.5 rounded-full transition-colors ${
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
                        isLight ? 'bg-blue-50' : 'bg-[#1E293B]'
                      }`}
                    />
                  )}
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            <a
              href="tel:+919121454554"
              className={`h-9 px-3 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                isLight
                  ? 'border-[#E2E8F0] text-[#0F172A] hover:border-[#2563EB]'
                  : 'border-[#334155] text-[#E2E8F0] hover:border-[#60A5FA]'
              }`}
            >
              <Phone className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>+91 91214 54554</span>
            </a>

            <ThemeToggle compact className="!h-9 !w-9" />

            <button
              type="button"
              onClick={() => navigate('/portal')}
              className={`h-9 px-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 v-press ${
                isLight
                  ? 'border-[#CBD5E1] text-[#0F172A] hover:border-[#2563EB]'
                  : 'border-[#334155] text-white hover:border-[#60A5FA]'
              }`}
            >
              <LogIn className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>School Login</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('book')}
              className="h-9 px-4 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 v-press"
            >
              <span>Book free demo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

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
        </div>

        {mobileMenuOpen && (
          <div className={`lg:hidden border-b px-5 py-4 space-y-2 ${isLight ? 'bg-white border-[#E2E8F0]' : 'bg-[#0B1120] border-[#1E293B]'}`}>
            {NAV_SECTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`block w-full text-left py-2 text-sm font-medium ${mutedText}`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => navigate('/portal')}
                className="h-10 rounded-full border border-[#CBD5E1] text-xs font-semibold"
              >
                School Login
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('book')}
                className="h-10 rounded-full bg-[#2563EB] text-white text-xs font-semibold"
              >
                Book free demo
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 2. SPLIT HERO & ABOVE-THE-FOLD LEAD CAPTURE */}
      <section id="home" className={`border-b transition-colors ${softWash} ${isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'}`}>
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* LEFT 7 COLUMNS: VALUE PROPOSITION */}
            <div className="lg:col-span-7 space-y-6 pt-1">
              <div className="v-text-rise flex flex-wrap items-center gap-2.5">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                  isLight ? 'bg-blue-50 text-[#2563EB] border-blue-200' : 'bg-blue-950/50 text-[#60A5FA] border-blue-800/60'
                }`}>
                  School ERP · Made for Indian Schools
                </span>
              </div>

              <div className="v-text-rise v-delay-1">
                <img
                  src={isLight ? '/vidyut-logo-full.png' : '/vidyut-logo-full-white.png'}
                  alt="Vidyut — Schools, Made Simpler."
                  className="h-16 sm:h-20 w-auto object-contain select-none mb-4"
                />
                <h1 className={`font-['Plus_Jakarta_Sans',sans-serif] text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] ${headingText}`}>
                  School Management Software{' '}
                  <span className={subtleText}>Built for Clarity.</span>
                </h1>
              </div>

              <p className={`text-base sm:text-lg leading-relaxed max-w-xl v-text-rise v-delay-2 ${mutedText}`}>
                Admissions, daily attendance registers, dual-copy A4 fee receipts, and parent Bulk SMS — unified in one dedicated campus portal.
              </p>

              {/* Highlighted Setup Card */}
              <div className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 v-card-rise v-delay-3 ${cardSurface}`}>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] block">
                    24-Hour Campus Onboarding
                  </span>
                  <p className={`text-sm font-semibold ${headingText}`}>
                    Dedicated portal, LKG–Class 10 setup &amp; ₹0 migration support.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => scrollToSection('modules')}
                  className="h-10 px-5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 v-press"
                >
                  <span>Explore Modules</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 3 Checkmark Trust Bullets */}
              <div className={`space-y-2.5 text-sm v-text-rise v-delay-4 ${mutedText}`}>
                {[
                  'Dedicated School Code & isolated portal for every institution',
                  'Print-ready dual-copy A4 receipts (Office + Student copy)',
                  'Go live in 1 working day with direct onboarding support'
                ].map((bullet) => (
                  <div key={bullet} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                    <span>{bullet}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-semibold v-text-rise v-delay-5">
                <button
                  type="button"
                  onClick={() => navigate('/portal')}
                  className={`inline-flex items-center gap-1.5 hover:underline ${accentText}`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Already registered? Sign in to your school portal →</span>
                </button>
              </div>
            </div>

            {/* RIGHT 5 COLUMNS: ELEVATED LEAD-CAPTURE CARD (#book) */}
            <div id="book" className="lg:col-span-5 scroll-mt-24 v-card-rise v-delay-2">
              <div className={`rounded-2xl border overflow-hidden ${cardSurface}`}>
                <div className={`px-6 py-5 border-b ${isLight ? 'bg-gradient-to-r from-[#EFF6FF] to-[#F8FAFC] border-[#E2E8F0]' : 'bg-[#0B1528] border-[#1E293B]'}`}>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white text-[10px] font-bold uppercase tracking-wider mb-2">
                    15-Min Live Walkthrough
                  </span>
                  <h2 className={`font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold tracking-tight ${headingText}`}>
                    Book your free school demo.
                  </h2>
                  <p className={`text-xs mt-1 ${subtleText}`}>
                    See Vidyut on your school&apos;s workflow. Takes 30 seconds to book.
                  </p>
                </div>

                <div className="p-6">
                  {enquirySuccess ? (
                    <div className="py-6 text-center space-y-4 v-alert-in">
                      <div className="w-12 h-12 rounded-full border bg-emerald-950/40 border-emerald-800/50 text-emerald-400 flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <h3 className={`text-lg font-bold ${headingText}`}>Demo Request Received</h3>
                      <p className={`text-xs leading-relaxed ${mutedText}`}>{enquirySuccess.message}</p>
                      {enquirySuccess.enquiryId && (
                        <p className={`text-xs font-mono ${accentText}`}>Reference ID: {enquirySuccess.enquiryId}</p>
                      )}
                      <button
                        type="button"
                        onClick={() => setEnquirySuccess(null)}
                        className="h-9 px-5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-full v-press"
                      >
                        Send Another Request
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleEnquirySubmit} className="space-y-3.5" noValidate>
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

                      <div>
                        <label htmlFor="enquiry-fullName" className={`block text-xs font-medium mb-1 ${mutedText}`}>
                          Your Name *
                        </label>
                        <input
                          id="enquiry-fullName"
                          type="text"
                          required
                          value={enquiryForm.fullName}
                          onChange={(e) => setEnquiryForm({ ...enquiryForm, fullName: e.target.value })}
                          placeholder="e.g. Dr. Ramesh Kumar"
                          className={`w-full h-10 px-3 text-sm border rounded-xl focus:outline-none focus:border-[#2563EB] ${
                            isLight ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]' : 'bg-[#0B1120] border-[#334155] text-white placeholder:text-slate-500'
                          }`}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="enquiry-phone" className={`block text-xs font-medium mb-1 ${mutedText}`}>
                            Phone / WhatsApp *
                          </label>
                          <input
                            id="enquiry-phone"
                            type="tel"
                            required
                            value={enquiryForm.phone}
                            onChange={(e) => setEnquiryForm({ ...enquiryForm, phone: e.target.value })}
                            placeholder="+91 98765 43210"
                            className={`w-full h-10 px-3 text-sm border rounded-xl focus:outline-none focus:border-[#2563EB] ${
                              isLight ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]' : 'bg-[#0B1120] border-[#334155] text-white placeholder:text-slate-500'
                            }`}
                          />
                        </div>

                        <div>
                          <label htmlFor="enquiry-email" className={`block text-xs font-medium mb-1 ${mutedText}`}>
                            Email Address *
                          </label>
                          <input
                            id="enquiry-email"
                            type="email"
                            required
                            value={enquiryForm.email}
                            onChange={(e) => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
                            placeholder="principal@school.com"
                            className={`w-full h-10 px-3 text-sm border rounded-xl focus:outline-none focus:border-[#2563EB] ${
                              isLight ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]' : 'bg-[#0B1120] border-[#334155] text-white placeholder:text-slate-500'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="enquiry-organization" className={`block text-xs font-medium mb-1 ${mutedText}`}>
                            School / Organisation
                          </label>
                          <input
                            id="enquiry-organization"
                            type="text"
                            value={enquiryForm.organization}
                            onChange={(e) => setEnquiryForm({ ...enquiryForm, organization: e.target.value })}
                            placeholder="School name"
                            className={`w-full h-10 px-3 text-sm border rounded-xl focus:outline-none focus:border-[#2563EB] ${
                              isLight ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]' : 'bg-[#0B1120] border-[#334155] text-white placeholder:text-slate-500'
                            }`}
                          />
                        </div>

                        <div>
                          <label htmlFor="enquiry-type" className={`block text-xs font-medium mb-1 ${mutedText}`}>
                            Interest *
                          </label>
                          <select
                            id="enquiry-type"
                            value={enquiryForm.enquiryType}
                            onChange={(e) => setEnquiryForm({ ...enquiryForm, enquiryType: e.target.value as any })}
                            className={`w-full h-10 px-3 text-sm border rounded-xl focus:outline-none focus:border-[#2563EB] ${
                              isLight ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]' : 'bg-[#0B1120] border-[#334155] text-white'
                            }`}
                          >
                            <option value="School OS">Vidyut School ERP</option>
                            <option value="Custom Software">Custom Software</option>
                            <option value="Web Development">Web Application</option>
                            <option value="Automation">Automation</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label htmlFor="enquiry-description" className={`block text-xs font-medium ${mutedText}`}>
                            Requirement *
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setEnquiryForm((p) => ({
                                ...p,
                                enquiryType: 'School OS',
                                description: 'We would like a live demo of Vidyut for our school.'
                              }))
                            }
                            className={`text-[11px] font-medium hover:underline ${accentText}`}
                          >
                            + Auto-fill demo request
                          </button>
                        </div>
                        <textarea
                          id="enquiry-description"
                          rows={2}
                          required
                          value={enquiryForm.description}
                          onChange={(e) => setEnquiryForm({ ...enquiryForm, description: e.target.value })}
                          placeholder="Tell us your student count or requirements..."
                          className={`w-full p-3 text-sm border rounded-xl focus:outline-none focus:border-[#2563EB] ${
                            isLight ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]' : 'bg-[#0B1120] border-[#334155] text-white placeholder:text-slate-500'
                          }`}
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmittingEnquiry}
                        className="w-full h-11 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-sm font-semibold rounded-full inline-flex items-center justify-center gap-2 v-press"
                      >
                        <span>{isSubmittingEnquiry ? 'Submitting...' : 'Claim my free demo'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <p className={`text-[11px] text-center ${subtleText}`}>
                        Free, no obligation · Direct response from PSSR Technologies
                      </p>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. TRUSTED CAMPUSES BAND */}
      <section className={`py-8 border-b ${surfaceSoft} ${isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'}`}>
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <span className={`text-[11px] font-bold uppercase tracking-[0.18em] ${subtleText}`}>
            Verified Institutions Running on Vidyut
          </span>

          <div className="flex flex-wrap items-center gap-3">
            {verifiedSchools.map((school) => (
              <div
                key={school.id || school.schoolCode}
                className={`flex items-center gap-3 px-4 py-2 rounded-full border ${cardSurface}`}
              >
                <img
                  src={school.logoUrl || '/pssr-logo.png'}
                  alt={school.name}
                  className="w-6 h-6 rounded-full bg-white object-contain"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/pssr-logo.png';
                  }}
                />
                <span className={`text-xs font-semibold ${headingText}`}>{school.name}</span>
                <span className={`text-[11px] font-mono font-semibold ${accentText}`}>
                  {school.schoolCode}
                </span>
                <button
                  type="button"
                  onClick={() => navigate(`/school/${school.schoolCode}`)}
                  className={`text-xs font-semibold inline-flex items-center gap-1 ml-1 hover:underline ${accentText}`}
                >
                  <span>Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE 6-TAB MODULE SHOWCASE */}
      <section id="modules" className="py-16 sm:py-22 scroll-mt-20">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 space-y-10">
          <Reveal className="text-center max-w-2xl mx-auto space-y-3">
            <span className={`text-xs font-semibold uppercase tracking-[0.18em] block ${accentText}`}>
              Core Modules
            </span>
            <h2 className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] ${headingText}`}>
              Everything your school runs on.{' '}
              <span className={subtleText}>In one place.</span>
            </h2>
          </Reveal>

          {/* Segmented Pill Switcher */}
          <div className="flex justify-center">
            <div className={`inline-flex flex-wrap justify-center gap-1.5 p-1.5 rounded-full border ${
              isLight ? 'bg-[#F1F5F9] border-[#E2E8F0]' : 'bg-[#0F172A] border-[#1E293B]'
            }`}>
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
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-[#2563EB] text-white shadow-xs'
                        : isLight
                          ? 'text-[#475569] hover:text-[#0F172A]'
                          : 'text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {slide.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2-Column Split Module Panel */}
          <Reveal>
            <div className={`rounded-3xl border p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center ${cardSurface}`}>
              {/* Left 5 Columns: Module Details */}
              <div className="lg:col-span-5 space-y-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSlide}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24 }}
                    className="space-y-4"
                  >
                    <span className={`text-xs font-bold uppercase tracking-[0.16em] block ${accentText}`}>
                      {activeSlide.number} · {activeSlide.eyebrow}
                    </span>
                    <h3 className={`font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-bold tracking-tight leading-tight ${headingText}`}>
                      {activeSlide.title}
                    </h3>
                    <p className={`text-sm leading-relaxed ${mutedText}`}>{activeSlide.description}</p>

                    <div className={`pt-4 border-t space-y-2.5 ${isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'}`}>
                      {activeSlide.bullets.map((b) => (
                        <div key={b} className={`flex items-center gap-2.5 text-xs font-medium ${headingText}`}>
                          <Check className="w-4 h-4 text-[#10B981] shrink-0" />
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('book')}
                    className="h-10 px-5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 v-press"
                  >
                    <span>See it in your demo</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAutoPlaying(false);
                      setCurrentSlide((currentSlide + 1) % CAROUSEL_SLIDES.length);
                    }}
                    className={`h-10 px-4 rounded-full border text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
                      isLight ? 'border-[#CBD5E1] text-[#0F172A] hover:border-[#2563EB]' : 'border-[#334155] text-white hover:border-[#60A5FA]'
                    }`}
                  >
                    <span>Next: {nextSlide.shortLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Right 7 Columns: Framed Interactive Screenshot */}
              <div className="lg:col-span-7">
                <div
                  onMouseEnter={() => setIsCarouselHovered(true)}
                  onMouseLeave={() => setIsCarouselHovered(false)}
                  className={`rounded-2xl p-3 sm:p-4 ${softWash} border ${isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'}`}
                >
                  <div
                    onClick={() => setLightboxIndex(currentSlide)}
                    className="rounded-xl overflow-hidden border border-[#1E293B] bg-[#0D1117] shadow-xl cursor-zoom-in group"
                  >
                    <div className="h-8 px-3.5 flex items-center justify-between bg-[#0F172A] border-b border-[#1E293B]">
                      <span className="text-[11px] font-mono text-slate-400">
                        vidyut.app / {activeSlide.shortLabel.toLowerCase()}
                      </span>
                      <span className="text-[11px] text-blue-400 inline-flex items-center gap-1">
                        <Maximize2 className="w-3 h-3" /> Zoom
                      </span>
                    </div>
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={currentSlide}
                        src={activeSlide.image}
                        alt={activeSlide.alt}
                        initial={{ opacity: 0, scale: 1.01 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="w-full h-auto block"
                      />
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. 24-HOUR ONBOARDING & SWITCHING BANNER */}
      <section id="onboarding" className="py-12 sm:py-16 scroll-mt-20">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className={`rounded-3xl border p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center ${softWash} ${isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'}`}>
              <div className="lg:col-span-6 space-y-6">
                <div className="space-y-2">
                  <span className={`text-xs font-semibold uppercase tracking-[0.18em] block ${accentText}`}>
                    Zero-Hassle Onboarding
                  </span>
                  <h2 className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] ${headingText}`}>
                    Switching is on us.{' '}
                    <span className={subtleText}>Live tomorrow.</span>
                  </h2>
                </div>

                <div className={`divide-y border-y ${isLight ? 'divide-[#E2E8F0] border-[#E2E8F0]' : 'divide-[#1E293B] border-[#1E293B]'}`}>
                  {[
                    { metric: '15 min', title: 'Live Walkthrough', desc: 'See Vidyut with your principal and office accountant.' },
                    { metric: '₹0', title: 'Setup & Migration', desc: 'We configure your classes (LKG–10) and fee structures.' },
                    { metric: '1 day', title: 'Campus Ready', desc: 'Issue A4 receipts, mark attendance, and send Bulk SMS.' }
                  ].map((step) => (
                    <div key={step.title} className="py-3.5 flex items-center gap-4">
                      <span className={`w-16 font-mono text-sm font-bold shrink-0 ${accentText}`}>{step.metric}</span>
                      <div>
                        <p className={`text-sm font-semibold ${headingText}`}>{step.title}</p>
                        <p className={`text-xs ${mutedText}`}>{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('book')}
                    className="h-10 px-5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 v-press"
                  >
                    <span>Start my switch</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href="tel:+919121454554"
                    className={`h-10 px-4 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 ${
                      isLight ? 'bg-white border-[#CBD5E1] text-[#0F172A]' : 'bg-[#0F172A] border-[#334155] text-white'
                    }`}
                  >
                    <Phone className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Talk to us</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className={`relative rounded-2xl overflow-hidden border ${cardSurface}`}>
                  <img
                    src="/images/school-collaboration.jpg"
                    alt="School leadership collaborating with Vidyut onboarding team"
                    loading="lazy"
                    className="w-full h-auto block object-cover"
                  />
                  <div className="p-4 flex flex-wrap gap-2 bg-[#0B1528]/90 text-white border-t border-slate-800">
                    {['Portal Ready', 'Staff Trained', 'Live in 24h'].map((pill) => (
                      <span key={pill} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[11px] font-medium">
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>{pill}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. FAQ ACCORDION */}
      <section id="faq" className={`py-16 sm:py-20 border-y scroll-mt-20 ${surfaceSoft} ${isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'}`}>
        <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-8">
          <Reveal className="text-center space-y-2">
            <span className={`text-xs font-semibold uppercase tracking-[0.18em] block ${accentText}`}>
              FAQ
            </span>
            <h2 className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] ${headingText}`}>
              Before you book.
            </h2>
          </Reveal>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className={`rounded-2xl border overflow-hidden ${cardSurface}`}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4"
                  >
                    <span className={`text-sm font-semibold ${headingText}`}>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${subtleText} ${
                        isOpen ? 'rotate-180 text-[#2563EB]' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <p className={`px-5 pb-4 text-xs sm:text-sm leading-relaxed ${mutedText}`}>
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. PSSR TECHNOLOGIES STUDIO */}
      <section id="pssr" className="py-16 sm:py-20 bg-[#070B14] text-white border-b border-[#1E293B] scroll-mt-20">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 space-y-10">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white p-1.5 flex items-center justify-center shrink-0">
                  <img src="/pssr-logo.png" alt="PSSR Technologies" className="w-full h-full object-contain" />
                </div>
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#60A5FA]">
                  PSSR Technologies Studio
                </span>
              </div>
              <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em]">
                Need Custom Software Beyond Schools? We Build It.
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Alongside Vidyut, our engineering studio partners with businesses and institutions to build custom web apps, internal portals, and workflow automation.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setEnquiryForm((p) => ({
                  ...p,
                  enquiryType: 'Custom Software',
                  description: 'We would like to discuss a custom software project with PSSR Technologies.'
                }));
                scrollToSection('book');
              }}
              className="h-10 px-5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-2 shrink-0 v-press"
            >
              <span>Request Custom Quote</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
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

      {/* 8. FINAL CONVERSION BANNER */}
      <section className="py-14 sm:py-18">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8">
          <div className={`rounded-3xl border p-8 sm:p-12 text-center space-y-5 ${softWash} ${isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'}`}>
            <h2 className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] ${headingText}`}>
              See Vidyut on your school&apos;s day.{' '}
              <span className={accentText}>15 minutes. No slides.</span>
            </h2>
            <p className={`text-sm sm:text-base max-w-xl mx-auto ${mutedText}`}>
              Get a live walkthrough of admissions, attendance, A4 fee receipts, and Bulk SMS tailored for your campus.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection('book')}
                className="h-11 px-6 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center gap-2 v-press"
              >
                <span>Book your free demo</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="tel:+919121454554"
                className={`h-11 px-5 rounded-full border text-sm font-semibold inline-flex items-center gap-2 ${
                  isLight ? 'bg-white border-[#CBD5E1] text-[#0F172A]' : 'bg-[#0F172A] border-[#334155] text-white'
                }`}
              >
                <Phone className="w-4 h-4 text-[#2563EB]" />
                <span>Call +91 91214 54554</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 9. MINIMALIST FOOTER */}
      <footer className={`border-t transition-colors ${isLight ? 'bg-white border-[#E2E8F0]' : 'bg-[#070B14] border-[#1E293B]'}`}>
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-start text-xs">
          <div className="md:col-span-5 space-y-3">
            <VidyutWordmark className="h-5" />
            <p className={`leading-relaxed max-w-sm ${mutedText}`}>
              Building practical digital products and custom software solutions by PSSR Technologies.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2">
            <p className={`font-semibold uppercase tracking-wider text-[11px] ${headingText}`}>Navigation</p>
            <div className={`grid grid-cols-2 gap-y-1.5 gap-x-4 ${mutedText}`}>
              {NAV_SECTIONS.map((item) => (
                <button key={item.id} type="button" onClick={() => scrollToSection(item.id)} className="text-left hover:underline">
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
            <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-[#2563EB]" /> pssr0930@gmail.com</p>
            <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-[#2563EB]" /> +91 91214 54554</p>
            <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-[#2563EB]" /> Kakinada, Andhra Pradesh</p>
          </div>
        </div>

        <div className={`border-t py-4 px-5 sm:px-8 text-center text-[11px] ${isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'} ${subtleText}`}>
          © 2026 PSSR Technologies. All rights reserved.
        </div>
      </footer>

      {/* 10. PERSISTENT FLOATING OFFER BAR */}
      <AnimatePresence>
        {showFloatingBar && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 px-4 w-full max-w-md pointer-events-none"
          >
            <div className="pointer-events-auto rounded-full bg-[#0B1528]/95 backdrop-blur-md border border-slate-700 px-4 py-2 shadow-2xl flex items-center justify-between gap-3 text-xs text-white">
              <span className="inline-flex items-center gap-2 font-medium truncate">
                <Clock className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
                <span className="truncate">24h campus setup · Free live demo</span>
              </span>
              <button
                type="button"
                onClick={() => scrollToSection('book')}
                className="px-3.5 py-1.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold inline-flex items-center gap-1 shrink-0"
              >
                <span>Book demo</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
                  onClick={() => setLightboxIndex((lightboxIndex - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length)}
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
