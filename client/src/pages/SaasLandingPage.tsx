import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Expand,
  Mail,
  MapPin,
  Menu,
  X
} from 'lucide-react';
import api from '../services/api';

interface PublicSchool {
  id: string;
  name: string;
  schoolCode: string;
  city?: string;
  state?: string;
  logoUrl?: string;
}

interface FeatureModule {
  id: string;
  index: string;
  category: string;
  headline: string;
  description: string;
  points: string[];
  screenshot: string;
  screenshotAlt: string;
  caption: string;
  surface: 'navy' | 'charcoal' | 'ivory';
}

interface ShowcaseScreen {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  image: string;
}

const FEATURES: FeatureModule[] = [
  {
    id: 'students',
    index: '01',
    category: 'Student Management',
    headline: 'Every student record, structured and accessible.',
    description:
      'Maintain admission profiles, class and section assignments, guardian contacts, and academic history in a single organised directory.',
    points: [
      'Structured student profiles with admission and class mapping',
      'Instant lookup by name, admission number, or class section',
      'Clean editing workflows without scattered spreadsheets'
    ],
    screenshot: '/screenshots/students.png',
    screenshotAlt: 'VIDYUT Student Management directory interface',
    caption: 'Student Directory & Admission Profiles',
    surface: 'navy'
  },
  {
    id: 'attendance',
    index: '02',
    category: 'Attendance Management',
    headline: 'Daily attendance recorded in seconds, not hours.',
    description:
      'Teachers mark class-wise attendance from any browser while school leadership gets immediate visibility into daily presence and absence trends.',
    points: [
      'Class and section-based daily attendance marking',
      'Automated SMS alerts to parents on student absence',
      'Historical attendance logs ready for administrative review'
    ],
    screenshot: '/screenshots/attendance.png',
    screenshotAlt: 'VIDYUT Attendance Management interface',
    caption: 'Class-Wise Daily Attendance Workspace',
    surface: 'charcoal'
  },
  {
    id: 'fees',
    index: '03',
    category: 'Fee Management',
    headline: 'Transparent fee structures across every grade.',
    description:
      'Configure academic-year fee heads, class-wise schedules, and student-level fee assignments with complete clarity for accounts teams.',
    points: [
      'Class-wise fee structures tailored to your academic year',
      'Clear breakdown of tuition, transport, and term charges',
      'Eliminate manual ledger mismatches across terms'
    ],
    screenshot: '/screenshots/fees.png',
    screenshotAlt: 'VIDYUT Fee Management dashboard',
    caption: 'Academic Fee Structures & Collection Overview',
    surface: 'ivory'
  },
  {
    id: 'payments',
    index: '04',
    category: 'Payment Tracking',
    headline: 'Record payments and track balances with precision.',
    description:
      'Log fee collections, monitor pending dues by student or class, and generate clean receipts without reconciling paper registers.',
    points: [
      'Real-time balance calculation as payments are recorded',
      'Printable fee receipts with transaction references',
      'Clear visibility into paid, partial, and pending accounts'
    ],
    screenshot: '/screenshots/fees.png',
    screenshotAlt: 'VIDYUT Payment Tracking and fee ledger',
    caption: 'Payment Ledger & Pending Dues Tracking',
    surface: 'navy'
  },
  {
    id: 'staff',
    index: '05',
    category: 'Staff Management',
    headline: 'Dedicated portal access for every team member.',
    description:
      'Onboard teachers and administrative staff with individual login credentials and role-based permissions aligned to their responsibilities.',
    points: [
      'Dedicated staff portal separate from administrative controls',
      'Granular module permissions per staff account',
      'Centralised staff directory with active status controls'
    ],
    screenshot: '/screenshots/staff.png',
    screenshotAlt: 'VIDYUT Staff Management and permissions interface',
    caption: 'Staff Directory & Role-Based Permissions',
    surface: 'charcoal'
  },
  {
    id: 'analytics',
    index: '06',
    category: 'Reports and Analytics',
    headline: 'Operational clarity from a single command view.',
    description:
      'Review school-wide enrolment, daily attendance summaries, and fee collection progress in one unified administrative overview.',
    points: [
      'Live school overview across students, staff, and collections',
      'Immediate visibility into daily operational metrics',
      'Structured data ready for leadership reviews'
    ],
    screenshot: '/screenshots/dashboard.png',
    screenshotAlt: 'VIDYUT Reports and Analytics command dashboard',
    caption: 'Executive School Operations Dashboard',
    surface: 'ivory'
  }
];

const SHOWCASE_SCREENS: ShowcaseScreen[] = [
  {
    id: 'overview',
    label: 'Command Dashboard',
    title: 'Unified Administrative Overview',
    subtitle: 'Enrolment, attendance, and fee collection progress in one disciplined workspace.',
    image: '/screenshots/dashboard.png'
  },
  {
    id: 'students',
    label: 'Student Records',
    title: 'Organised Student Directory',
    subtitle: 'Searchable student profiles, guardian details, and class assignments.',
    image: '/screenshots/students.png'
  },
  {
    id: 'attendance',
    label: 'Attendance',
    title: 'Fast Daily Attendance',
    subtitle: 'Mark class attendance cleanly with instant parent communication support.',
    image: '/screenshots/attendance.png'
  },
  {
    id: 'fees',
    label: 'Fees & Payments',
    title: 'Structured Fee Ledger',
    subtitle: 'Track collections, pending dues, and receipts across every class.',
    image: '/screenshots/fees.png'
  },
  {
    id: 'staff',
    label: 'Staff Access',
    title: 'Role-Based Staff Portal',
    subtitle: 'Manage teachers, designations, and granular portal permissions.',
    image: '/screenshots/staff.png'
  },
  {
    id: 'sms',
    label: 'Parent Alerts',
    title: 'School Communication',
    subtitle: 'Send targeted SMS updates and attendance notifications directly to families.',
    image: '/screenshots/sms.png'
  }
];

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

interface BrowserFrameProps {
  src: string;
  alt: string;
  urlLabel: string;
  theme?: 'dark' | 'light';
  onExpand?: () => void;
  priority?: boolean;
}

const BrowserFrame: React.FC<BrowserFrameProps> = ({
  src,
  alt,
  urlLabel,
  theme = 'dark',
  onExpand,
  priority = false
}) => {
  const isLight = theme === 'light';

  return (
    <div
      className={`group relative overflow-hidden rounded-lg border transition-colors duration-300 ${
        isLight
          ? 'border-[#09111F]/12 bg-white shadow-[0_24px_60px_-24px_rgba(9,17,31,0.18)]'
          : 'border-[#F5F5F0]/12 bg-[#0D1626] shadow-[0_32px_80px_-28px_rgba(0,0,0,0.7)]'
      }`}
    >
      {/* Window Chrome */}
      <div
        className={`flex items-center justify-between border-b px-4 py-2.5 ${
          isLight
            ? 'border-[#09111F]/10 bg-[#F7F6F2]'
            : 'border-[#F5F5F0]/10 bg-[#111827]'
        }`}
      >
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isLight ? 'bg-[#09111F]/15' : 'bg-[#F5F5F0]/15'
            }`}
          />
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isLight ? 'bg-[#09111F]/15' : 'bg-[#F5F5F0]/15'
            }`}
          />
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isLight ? 'bg-[#09111F]/15' : 'bg-[#F5F5F0]/15'
            }`}
          />
        </div>

        <span
          className={`font-mono text-[11px] tracking-wide ${
            isLight ? 'text-[#475569]' : 'text-[#A1AAB8]'
          }`}
        >
          {urlLabel}
        </span>

        {onExpand ? (
          <button
            type="button"
            onClick={onExpand}
            aria-label={`Inspect ${alt}`}
            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D6B45C] ${
              isLight
                ? 'text-[#09111F]/70 hover:bg-[#09111F]/5 hover:text-[#09111F]'
                : 'text-[#A1AAB8] hover:bg-[#F5F5F0]/10 hover:text-[#F5F5F0]'
            }`}
          >
            <Expand className="h-3 w-3" />
            <span className="hidden sm:inline">Inspect</span>
          </button>
        ) : (
          <span className="w-10" aria-hidden="true" />
        )}
      </div>

      {/* Product Screenshot */}
      <div className="relative overflow-hidden bg-[#09111F]">
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className="block w-full h-auto object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.01]"
        />
      </div>
    </div>
  );
};

export const SaasLandingPage: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeShowcaseId, setActiveShowcaseId] = useState<string>('overview');
  const [lightboxImage, setLightboxImage] = useState<{ src: string; title: string } | null>(null);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  // Verified schools from backend
  const [publicSchools, setPublicSchools] = useState<PublicSchool[]>([]);
  const [schoolsLoaded, setSchoolsLoaded] = useState(false);

  // Lead Enquiry Form state
  const [formState, setFormState] = useState({
    schoolName: '',
    contactPerson: '',
    phone: '',
    email: '',
    city: '',
    studentStrength: '',
    website: '' // Honeypot
  });
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState<{ enquiryId?: string; message: string } | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const heroFrameRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroFrameRef,
    offset: ['start end', 'end start']
  });
  const heroFrameY = useTransform(heroScrollProgress, [0, 1], [18, -22]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxImage(null);
        setLegalModal(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get('/schools/public-list')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        setPublicSchools(list);
      })
      .catch(() => {
        if (active) setPublicSchools([]);
      })
      .finally(() => {
        if (active) setSchoolsLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(null);

    const schoolName = formState.schoolName.trim();
    const contactPerson = formState.contactPerson.trim();
    const phone = formState.phone.trim();
    const email = formState.email.trim();
    const city = formState.city.trim();
    const studentStrength = formState.studentStrength.trim();

    if (schoolName.length < 2) {
      setFormError('Please enter your school name.');
      return;
    }
    if (contactPerson.length < 2) {
      setFormError('Please enter the contact person name.');
      return;
    }
    if (phone.length < 7 || !/^[0-9+\-\s()]+$/.test(phone)) {
      setFormError('Please enter a valid phone number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (city.length < 2) {
      setFormError('Please enter your city.');
      return;
    }
    if (!studentStrength) {
      setFormError('Please select or enter your approximate student strength.');
      return;
    }

    setIsSubmitting(true);
    try {
      const description = `Personalised demo request for ${schoolName} in ${city}. Approximate student strength: ${studentStrength}.`;
      const res = await api.post('/enquiries', {
        fullName: contactPerson,
        email,
        phone,
        organization: schoolName,
        enquiryType: 'School OS',
        description,
        website: formState.website
      });

      if (res.data?.success) {
        setFormSuccess({
          enquiryId: res.data?.data?.enquiryId,
          message:
            res.data?.message ||
            'Your demonstration request has been received. Our team will contact you shortly.'
        });
        setFormState({
          schoolName: '',
          contactPerson: '',
          phone: '',
          email: '',
          city: '',
          studentStrength: '',
          website: ''
        });
      }
    } catch (err: any) {
      setFormError(
        err?.response?.data?.message ||
          'Unable to submit your request right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeShowcase =
    SHOWCASE_SCREENS.find((s) => s.id === activeShowcaseId) || SHOWCASE_SCREENS[0];

  return (
    <div className="min-h-screen bg-[#09111F] text-[#F5F5F0] font-sans antialiased selection:bg-[#D6B45C] selection:text-[#09111F]">
      {/* A. STICKY MINIMAL NAVIGATION */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#09111F]/95 border-b border-[#F5F5F0]/10 backdrop-blur-md'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-6 lg:px-10">
          {/* Left: VIDYUT Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D6B45C] rounded"
            aria-label="VIDYUT Home"
          >
            <img
              src="/vidyut-wordmark-white.png"
              alt="VIDYUT"
              className="h-7 w-auto object-contain"
            />
          </a>

          {/* Center Navigation */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Primary navigation">
            {[
              { label: 'Platform', target: 'platform' },
              { label: 'Features', target: 'features' },
              { label: 'Solutions', target: 'solutions' },
              { label: 'About', target: 'about' }
            ].map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => scrollToSection(item.target)}
                className="text-sm font-medium text-[#A1AAB8] transition-colors hover:text-[#F5F5F0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D6B45C] rounded px-1 py-0.5"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              to="/portal"
              className="text-sm font-medium text-[#F5F5F0]/90 transition-colors hover:text-[#D6B45C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D6B45C] rounded px-2 py-1.5"
            >
              School Login
            </Link>
            <button
              type="button"
              onClick={() => scrollToSection('demo')}
              className="inline-flex h-9 items-center gap-2 rounded-md bg-[#D6B45C] px-4 text-sm font-semibold text-[#09111F] transition-colors hover:bg-[#e1c26f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6B45C]"
            >
              <span>Book a Demo</span>
            </button>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center rounded-md p-2 text-[#F5F5F0] hover:bg-[#111827] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D6B45C]"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
              className="md:hidden border-b border-[#F5F5F0]/10 bg-[#09111F] px-6 pb-6 pt-3 overflow-hidden"
            >
              <nav className="flex flex-col space-y-3" aria-label="Mobile navigation">
                {[
                  { label: 'Platform', target: 'platform' },
                  { label: 'Features', target: 'features' },
                  { label: 'Solutions', target: 'solutions' },
                  { label: 'About', target: 'about' }
                ].map((item) => (
                  <button
                    key={item.target}
                    type="button"
                    onClick={() => scrollToSection(item.target)}
                    className="py-1.5 text-left text-sm font-medium text-[#A1AAB8] hover:text-[#F5F5F0]"
                  >
                    {item.label}
                  </button>
                ))}
                <div className="pt-3 border-t border-[#F5F5F0]/10 flex flex-col gap-2.5">
                  <Link
                    to="/portal"
                    className="inline-flex h-10 items-center justify-center rounded-md border border-[#F5F5F0]/15 text-sm font-medium text-[#F5F5F0]"
                  >
                    School Login
                  </Link>
                  <button
                    type="button"
                    onClick={() => scrollToSection('demo')}
                    className="inline-flex h-10 items-center justify-center rounded-md bg-[#D6B45C] text-sm font-semibold text-[#09111F]"
                  >
                    Book a Demo
                  </button>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main id="top">
        {/* B. HERO SECTION */}
        <section className="relative bg-[#09111F] pt-32 pb-24 lg:pt-44 lg:pb-32 border-b border-[#F5F5F0]/10">
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <div className="max-w-3xl">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
                className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D6B45C]"
              >
                VIDYUT · Schools, Made Simpler.
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.08, ease: EASE_EDITORIAL }}
                className="mt-6 text-5xl font-semibold tracking-[-0.03em] text-[#F5F5F0] sm:text-6xl lg:text-[76px] lg:leading-[1.03]"
              >
                Your school.
                <br />
                <span className="text-[#A1AAB8]">Simplified.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.16, ease: EASE_EDITORIAL }}
                className="mt-7 max-w-2xl text-lg leading-relaxed text-[#A1AAB8] sm:text-xl"
              >
                One connected platform to manage students, attendance, fees and everyday school
                operations. Less administrative complexity. More time for what matters.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.24, ease: EASE_EDITORIAL }}
                className="mt-10 flex flex-wrap items-center gap-4"
              >
                <button
                  type="button"
                  onClick={() => scrollToSection('demo')}
                  className="inline-flex h-12 items-center gap-2.5 rounded-md bg-[#D6B45C] px-6 text-sm font-semibold text-[#09111F] transition-colors hover:bg-[#e1c26f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6B45C]"
                >
                  <span>Book a Demo</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('platform')}
                  className="inline-flex h-12 items-center gap-2 rounded-md border border-[#F5F5F0]/18 bg-transparent px-6 text-sm font-medium text-[#F5F5F0] transition-colors hover:border-[#F5F5F0]/40 hover:bg-[#111827] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D6B45C]"
                >
                  <span>Explore the Platform</span>
                </button>
              </motion.div>
            </div>

            {/* Large Desktop Browser Frame showcasing real School OS dashboard */}
            <motion.div
              ref={heroFrameRef}
              style={{ y: heroFrameY }}
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.3, ease: EASE_EDITORIAL }}
              className="mt-16 lg:mt-20"
            >
              <BrowserFrame
                src="/screenshots/dashboard.png"
                alt="VIDYUT School OS live administrative dashboard"
                urlLabel="app.vidyut.school / admin / dashboard"
                theme="dark"
                priority
                onExpand={() =>
                  setLightboxImage({
                    src: '/screenshots/dashboard.png',
                    title: 'VIDYUT Administrative Dashboard'
                  })
                }
              />
            </motion.div>
          </div>
        </section>

        {/* C. PRODUCT INTRODUCTION */}
        <section
          id="platform"
          className="bg-[#F7F6F2] text-[#09111F] py-24 lg:py-32 border-b border-[#09111F]/10"
        >
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
              className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end"
            >
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6F21]">
                  The Platform
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-[#09111F] sm:text-5xl lg:leading-[1.08]">
                  Everything your school needs. In one place.
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-base leading-relaxed text-[#334155] sm:text-lg">
                  Instead of juggling separate registers, fee books, and disconnected spreadsheets,
                  VIDYUT brings admissions, daily attendance, fee collection, staff roles, and
                  parent communication into a single unified workspace.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, delay: 0.1, ease: EASE_EDITORIAL }}
              className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start"
            >
              <div className="lg:col-span-8">
                <BrowserFrame
                  src="/screenshots/students.png"
                  alt="VIDYUT connected student operations interface"
                  urlLabel="app.vidyut.school / admin / students"
                  theme="light"
                  onExpand={() =>
                    setLightboxImage({
                      src: '/screenshots/students.png',
                      title: 'Connected Student Records'
                    })
                  }
                />
              </div>

              <div className="lg:col-span-4 space-y-6 border-t border-[#09111F]/12 pt-6 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-2">
                <div>
                  <h3 className="text-base font-semibold text-[#09111F]">
                    One source of truth
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    When a student is admitted, their record immediately connects to class
                    attendance, fee structures, and parent contact alerts.
                  </p>
                </div>
                <div className="border-t border-[#09111F]/10 pt-5">
                  <h3 className="text-base font-semibold text-[#09111F]">
                    Separate Admin &amp; Staff Portals
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    Administrators oversee school-wide operations while teachers access focused
                    workflows for their assigned classes.
                  </p>
                </div>
                <div className="border-t border-[#09111F]/10 pt-5">
                  <h3 className="text-base font-semibold text-[#09111F]">
                    Dedicated School Entrance
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    Each school receives its own dedicated portal code so staff and leadership sign
                    in directly to their institution’s workspace.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* D. FEATURES (6 Distinct Sections) */}
        <section id="features" aria-label="Platform Features">
          {FEATURES.map((feature, idx) => {
            const isIvory = feature.surface === 'ivory';
            const bgClass =
              feature.surface === 'navy'
                ? 'bg-[#09111F] text-[#F5F5F0] border-[#F5F5F0]/10'
                : feature.surface === 'charcoal'
                  ? 'bg-[#111827] text-[#F5F5F0] border-[#F5F5F0]/10'
                  : 'bg-[#F7F6F2] text-[#09111F] border-[#09111F]/10';

            const reverseOrder = idx % 2 === 1;

            return (
              <div key={feature.id} className={`border-b py-20 lg:py-28 ${bgClass}`}>
                <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
                  <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
                    className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center"
                  >
                    <div className={`lg:col-span-5 ${reverseOrder ? 'lg:order-2' : 'lg:order-1'}`}>
                      <div className="flex items-center gap-3">
                        <span
                          className={`font-mono text-xs font-semibold ${
                            isIvory ? 'text-[#8E6F21]' : 'text-[#D6B45C]'
                          }`}
                        >
                          {feature.index}
                        </span>
                        <span
                          className={`h-px w-8 ${
                            isIvory ? 'bg-[#09111F]/20' : 'bg-[#F5F5F0]/20'
                          }`}
                        />
                        <span
                          className={`text-xs font-semibold uppercase tracking-[0.16em] ${
                            isIvory ? 'text-[#475569]' : 'text-[#A1AAB8]'
                          }`}
                        >
                          {feature.category}
                        </span>
                      </div>

                      <h3
                        className={`mt-5 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl lg:leading-[1.12] ${
                          isIvory ? 'text-[#09111F]' : 'text-[#F5F5F0]'
                        }`}
                      >
                        {feature.headline}
                      </h3>

                      <p
                        className={`mt-5 text-base leading-relaxed ${
                          isIvory ? 'text-[#334155]' : 'text-[#A1AAB8]'
                        }`}
                      >
                        {feature.description}
                      </p>

                      <ul className="mt-7 space-y-3">
                        {feature.points.map((point) => (
                          <li key={point} className="flex items-start gap-3 text-sm">
                            <Check
                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                isIvory ? 'text-[#8E6F21]' : 'text-[#D6B45C]'
                              }`}
                            />
                            <span className={isIvory ? 'text-[#1E293B]' : 'text-[#F5F5F0]/90'}>
                              {point}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className={`lg:col-span-7 ${reverseOrder ? 'lg:order-1' : 'lg:order-2'}`}>
                      <BrowserFrame
                        src={feature.screenshot}
                        alt={feature.screenshotAlt}
                        urlLabel={feature.caption}
                        theme={isIvory ? 'light' : 'dark'}
                        onExpand={() =>
                          setLightboxImage({
                            src: feature.screenshot,
                            title: `${feature.category} — ${feature.caption}`
                          })
                        }
                      />
                    </div>
                  </motion.div>
                </div>
              </div>
            );
          })}
        </section>

        {/* E. THE VIDYUT DIFFERENCE */}
        <section
          id="solutions"
          className="bg-[#09111F] text-[#F5F5F0] py-24 lg:py-32 border-b border-[#F5F5F0]/10"
        >
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
              className="grid grid-cols-1 gap-12 lg:grid-cols-12"
            >
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B45C]">
                  The VIDYUT Difference
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-[#F5F5F0] sm:text-5xl lg:leading-[1.08]">
                  Less paperwork. More progress.
                </h2>
                <p className="mt-6 text-base leading-relaxed text-[#A1AAB8]">
                  Schools spend hours every week reconciling attendance registers, writing fee
                  receipts by hand, and chasing scattered spreadsheets. VIDYUT replaces manual
                  friction with calm, structured digital workflows.
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 border border-[#F5F5F0]/12 rounded-lg overflow-hidden">
                <div className="p-8 bg-[#111827] border-b sm:border-b-0 sm:border-r border-[#F5F5F0]/12">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A1AAB8]">
                    Manual Administration
                  </p>
                  <ul className="mt-6 space-y-4 text-sm text-[#A1AAB8]">
                    <li className="border-b border-[#F5F5F0]/8 pb-3">
                      Student files split across paper registers and local folders
                    </li>
                    <li className="border-b border-[#F5F5F0]/8 pb-3">
                      Delayed attendance visibility for school leadership
                    </li>
                    <li className="border-b border-[#F5F5F0]/8 pb-3">
                      Time-consuming manual fee reconciliation at term end
                    </li>
                    <li>Shared or informal logins with no clear role boundaries</li>
                  </ul>
                </div>

                <div className="p-8 bg-[#0D1626]">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D6B45C]">
                    Organised with VIDYUT
                  </p>
                  <ul className="mt-6 space-y-4 text-sm text-[#F5F5F0]">
                    <li className="border-b border-[#F5F5F0]/10 pb-3">
                      Centralised, searchable student records updated in real time
                    </li>
                    <li className="border-b border-[#F5F5F0]/10 pb-3">
                      Class attendance marked digitally with optional parent SMS alerts
                    </li>
                    <li className="border-b border-[#F5F5F0]/10 pb-3">
                      Clear fee ledgers, payment history, and printable receipts
                    </li>
                    <li>Role-based staff accounts tailored to each team member</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* F. BUILT FOR GROWING SCHOOLS */}
        <section
          id="about"
          className="bg-[#111827] text-[#F5F5F0] py-24 lg:py-32 border-b border-[#F5F5F0]/10"
        >
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
              className="max-w-3xl"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B45C]">
                Built for Growing Schools
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-[#F5F5F0] sm:text-5xl lg:leading-[1.08]">
                Designed for individual institutions that value clarity.
              </h2>
              <p className="mt-6 text-base leading-relaxed text-[#A1AAB8] sm:text-lg">
                Whether your school is digitising operations for the first time or moving away from
                fragmented tools, VIDYUT gives your leadership, office staff, and teachers an
                organised workspace that works reliably every school day.
              </p>
            </motion.div>

            <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3 border-t border-[#F5F5F0]/12 pt-10">
              <div>
                <h3 className="text-lg font-semibold text-[#F5F5F0]">Dedicated School Access</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A1AAB8]">
                  Every institution operates in its own isolated school workspace with a dedicated
                  school code for administrators and staff.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[#F5F5F0]">Practical Simplicity</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A1AAB8]">
                  Clean navigation and focused screens mean office teams and teachers can adopt the
                  system without steep training overhead.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[#F5F5F0]">Centralised Administration</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A1AAB8]">
                  Keep academic years, class structures, student profiles, fee ledgers, and staff
                  permissions aligned under one roof.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* G. PRODUCT EXPERIENCE SHOWCASE */}
        <section className="bg-[#09111F] text-[#F5F5F0] py-24 lg:py-32 border-b border-[#F5F5F0]/10">
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
              className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
            >
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B45C]">
                  Product Experience
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-[#F5F5F0] sm:text-4xl">
                  Explore the live application interface.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#A1AAB8]">
                Select any module below to inspect real screens from the VIDYUT School OS
                application.
              </p>
            </motion.div>

            {/* Module Switcher */}
            <div
              className="mt-10 flex flex-wrap gap-2 border-b border-[#F5F5F0]/10 pb-4"
              role="tablist"
              aria-label="Product screens"
            >
              {SHOWCASE_SCREENS.map((screen) => {
                const active = screen.id === activeShowcase.id;
                return (
                  <button
                    key={screen.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveShowcaseId(screen.id)}
                    className={`rounded-md px-4 py-2 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D6B45C] ${
                      active
                        ? 'bg-[#D6B45C] text-[#09111F] font-semibold'
                        : 'bg-[#111827] text-[#A1AAB8] border border-[#F5F5F0]/10 hover:text-[#F5F5F0]'
                    }`}
                  >
                    {screen.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-3 space-y-3">
                <h3 className="text-xl font-semibold text-[#F5F5F0]">{activeShowcase.title}</h3>
                <p className="text-sm leading-relaxed text-[#A1AAB8]">{activeShowcase.subtitle}</p>
                <button
                  type="button"
                  onClick={() => scrollToSection('demo')}
                  className="inline-flex items-center gap-1.5 pt-2 text-xs font-semibold text-[#D6B45C] hover:underline"
                >
                  <span>Schedule a live walkthrough</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="lg:col-span-9">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeShowcase.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
                  >
                    <BrowserFrame
                      src={activeShowcase.image}
                      alt={activeShowcase.title}
                      urlLabel={`VIDYUT · ${activeShowcase.label}`}
                      theme="dark"
                      onExpand={() =>
                        setLightboxImage({
                          src: activeShowcase.image,
                          title: activeShowcase.title
                        })
                      }
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* H. TRUST SECTION (Verified Information Only) */}
        <section className="bg-[#F7F6F2] text-[#09111F] py-24 lg:py-28 border-b border-[#09111F]/10">
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6F21]">
                  Implementation &amp; Trust
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-[#09111F] sm:text-4xl">
                  Guided onboarding and direct support for your school.
                </h2>
                <p className="mt-5 text-sm leading-relaxed text-[#334155]">
                  Every school onboarding is supported directly by our implementation team — from
                  configuring your academic year and fee structure to setting up staff access.
                </p>

                <div className="mt-8 space-y-4 border-t border-[#09111F]/12 pt-6 text-sm text-[#1E293B]">
                  <div>
                    <span className="font-semibold text-[#09111F]">Structured Setup:</span>{' '}
                    Dedicated school code, academic year configuration, and initial admin
                    provisioning.
                  </div>
                  <div>
                    <span className="font-semibold text-[#09111F]">Direct Support:</span> Reach our
                    team directly at{' '}
                    <a
                      href="mailto:support@pssrtech.com"
                      className="underline decoration-[#8E6F21]/50 hover:text-[#8E6F21]"
                    >
                      support@pssrtech.com
                    </a>
                    .
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-lg border border-[#09111F]/12 bg-white p-6 sm:p-8">
                  <div className="flex items-center justify-between border-b border-[#09111F]/10 pb-4">
                    <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#09111F]">
                      Partnering Schools
                    </h3>
                    <Link
                      to="/portal"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#8E6F21] hover:underline"
                    >
                      <span>School Portal Login</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {!schoolsLoaded ? (
                    <p className="py-8 text-sm text-[#475569]">
                      Loading verified partnering schools...
                    </p>
                  ) : publicSchools.length > 0 ? (
                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {publicSchools.map((school) => (
                        <Link
                          key={school.id}
                          to={`/school/${school.schoolCode}`}
                          className="flex items-center gap-3.5 rounded-md border border-[#09111F]/10 bg-[#F7F6F2]/60 p-4 transition-colors hover:border-[#09111F]/25 hover:bg-[#F7F6F2]"
                        >
                          {school.logoUrl ? (
                            <img
                              src={school.logoUrl}
                              alt={`${school.name} logo`}
                              className="h-10 w-10 rounded object-contain bg-white border border-[#09111F]/10 p-1 shrink-0"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-[#09111F] text-xs font-semibold text-[#D6B45C]">
                              {school.schoolCode.slice(0, 3)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#09111F]">
                              {school.name}
                            </p>
                            <p className="truncate text-xs text-[#475569]">
                              {[school.city, school.state].filter(Boolean).join(', ') ||
                                `Portal Code: ${school.schoolCode}`}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="py-8 space-y-2">
                      <p className="text-sm font-medium text-[#09111F]">
                        Ready for your institution
                      </p>
                      <p className="text-sm leading-relaxed text-[#475569]">
                        Partnering institutions listed on the public directory appear here once
                        published. Request a personalised demonstration below to see VIDYUT
                        configured for your school.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* I. LEAD GENERATION SECTION */}
        <section id="demo" className="bg-[#09111F] text-[#F5F5F0] py-24 lg:py-32">
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B45C]">
                  Personalised Demonstration
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-[#F5F5F0] sm:text-5xl lg:leading-[1.08]">
                  Let&apos;s make school management simpler.
                </h2>
                <p className="mt-6 text-base leading-relaxed text-[#A1AAB8]">
                  Discover how VIDYUT can simplify your school&apos;s everyday operations. Schedule
                  a personalised demonstration with our team.
                </p>

                <div className="mt-10 space-y-4 border-t border-[#F5F5F0]/12 pt-8 text-sm text-[#A1AAB8]">
                  <p>During your walkthrough, we cover:</p>
                  <ul className="space-y-2.5 text-[#F5F5F0]/90">
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 text-[#D6B45C] shrink-0" />
                      <span>Student records, class structure, and staff portal setup</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 text-[#D6B45C] shrink-0" />
                      <span>Daily attendance workflows and parent SMS alerts</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 text-[#D6B45C] shrink-0" />
                      <span>Fee schedules, payment tracking, and receipt generation</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-lg border border-[#F5F5F0]/12 bg-[#111827] p-6 sm:p-10">
                  {formSuccess ? (
                    <div className="space-y-4 py-6">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D6B45C]">
                        Request Received
                        {formSuccess.enquiryId ? ` · ${formSuccess.enquiryId}` : ''}
                      </p>
                      <h3 className="text-2xl font-semibold text-[#F5F5F0]">
                        Thank you for requesting a demonstration.
                      </h3>
                      <p className="text-sm leading-relaxed text-[#A1AAB8]">
                        {formSuccess.message}
                      </p>
                      <button
                        type="button"
                        onClick={() => setFormSuccess(null)}
                        className="mt-2 inline-flex h-10 items-center rounded-md border border-[#F5F5F0]/20 px-4 text-xs font-medium text-[#F5F5F0] hover:bg-[#09111F]"
                      >
                        Submit another enquiry
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleEnquirySubmit} noValidate className="space-y-5">
                      {/* Honeypot field */}
                      <div className="hidden" aria-hidden="true">
                        <label htmlFor="demo-website">Website</label>
                        <input
                          id="demo-website"
                          type="text"
                          tabIndex={-1}
                          autoComplete="off"
                          value={formState.website}
                          onChange={(e) =>
                            setFormState({ ...formState, website: e.target.value })
                          }
                        />
                      </div>

                      {formError && (
                        <div
                          role="alert"
                          className="rounded-md border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200"
                        >
                          {formError}
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="school-name"
                            className="block text-xs font-medium text-[#A1AAB8] mb-2"
                          >
                            School Name *
                          </label>
                          <input
                            id="school-name"
                            type="text"
                            required
                            value={formState.schoolName}
                            onChange={(e) =>
                              setFormState({ ...formState, schoolName: e.target.value })
                            }
                            placeholder="e.g. Vidya Bharati High School"
                            className="h-11 w-full rounded-md border border-[#F5F5F0]/15 bg-[#09111F] px-3.5 text-sm text-[#F5F5F0] placeholder-[#A1AAB8]/50 focus:border-[#D6B45C] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="contact-person"
                            className="block text-xs font-medium text-[#A1AAB8] mb-2"
                          >
                            Contact Person *
                          </label>
                          <input
                            id="contact-person"
                            type="text"
                            required
                            value={formState.contactPerson}
                            onChange={(e) =>
                              setFormState({ ...formState, contactPerson: e.target.value })
                            }
                            placeholder="Principal or Administrator Name"
                            className="h-11 w-full rounded-md border border-[#F5F5F0]/15 bg-[#09111F] px-3.5 text-sm text-[#F5F5F0] placeholder-[#A1AAB8]/50 focus:border-[#D6B45C] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="phone-number"
                            className="block text-xs font-medium text-[#A1AAB8] mb-2"
                          >
                            Phone Number *
                          </label>
                          <input
                            id="phone-number"
                            type="tel"
                            required
                            value={formState.phone}
                            onChange={(e) =>
                              setFormState({ ...formState, phone: e.target.value })
                            }
                            placeholder="+91 98765 43210"
                            className="h-11 w-full rounded-md border border-[#F5F5F0]/15 bg-[#09111F] px-3.5 text-sm text-[#F5F5F0] placeholder-[#A1AAB8]/50 focus:border-[#D6B45C] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="email-address"
                            className="block text-xs font-medium text-[#A1AAB8] mb-2"
                          >
                            Email Address *
                          </label>
                          <input
                            id="email-address"
                            type="email"
                            required
                            value={formState.email}
                            onChange={(e) =>
                              setFormState({ ...formState, email: e.target.value })
                            }
                            placeholder="principal@school.edu"
                            className="h-11 w-full rounded-md border border-[#F5F5F0]/15 bg-[#09111F] px-3.5 text-sm text-[#F5F5F0] placeholder-[#A1AAB8]/50 focus:border-[#D6B45C] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="school-city"
                            className="block text-xs font-medium text-[#A1AAB8] mb-2"
                          >
                            City *
                          </label>
                          <input
                            id="school-city"
                            type="text"
                            required
                            value={formState.city}
                            onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                            placeholder="e.g. Hyderabad"
                            className="h-11 w-full rounded-md border border-[#F5F5F0]/15 bg-[#09111F] px-3.5 text-sm text-[#F5F5F0] placeholder-[#A1AAB8]/50 focus:border-[#D6B45C] focus:outline-none"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label
                            htmlFor="student-strength"
                            className="block text-xs font-medium text-[#A1AAB8] mb-2"
                          >
                            Approximate Student Strength *
                          </label>
                          <select
                            id="student-strength"
                            required
                            value={formState.studentStrength}
                            onChange={(e) =>
                              setFormState({ ...formState, studentStrength: e.target.value })
                            }
                            className="h-11 w-full rounded-md border border-[#F5F5F0]/15 bg-[#09111F] px-3.5 text-sm text-[#F5F5F0] focus:border-[#D6B45C] focus:outline-none"
                          >
                            <option value="">Select student range</option>
                            <option value="Under 250 students">Under 250 students</option>
                            <option value="250 – 500 students">250 – 500 students</option>
                            <option value="500 – 1,000 students">500 – 1,000 students</option>
                            <option value="1,000 – 2,500 students">1,000 – 2,500 students</option>
                            <option value="Above 2,500 students">Above 2,500 students</option>
                          </select>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#D6B45C] px-6 text-sm font-semibold text-[#09111F] transition-colors hover:bg-[#e1c26f] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6B45C]"
                      >
                        <span>
                          {isSubmitting ? 'Submitting Request...' : 'Request a Personalised Demo'}
                        </span>
                        {!isSubmitting && <ArrowRight className="h-4 w-4" />}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* J. FOOTER */}
      <footer className="border-t border-[#F5F5F0]/10 bg-[#09111F] py-16 text-[#A1AAB8]">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5 space-y-4">
              <img
                src="/vidyut-wordmark-white.png"
                alt="VIDYUT"
                className="h-7 w-auto object-contain"
              />
              <p className="text-sm font-medium text-[#F5F5F0]">Schools, Made Simpler.</p>
              <p className="max-w-sm text-xs leading-relaxed text-[#A1AAB8]">
                Modern School Management System by PSSR Technologies for student records, daily
                attendance, fee management, and staff administration.
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F5F5F0]">
                Platform
              </p>
              <ul className="space-y-2 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('platform')}
                    className="hover:text-[#F5F5F0]"
                  >
                    Platform Overview
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('features')}
                    className="hover:text-[#F5F5F0]"
                  >
                    Features
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('solutions')}
                    className="hover:text-[#F5F5F0]"
                  >
                    The VIDYUT Difference
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('demo')}
                    className="hover:text-[#F5F5F0]"
                  >
                    Book a Demo
                  </button>
                </li>
                <li>
                  <Link to="/portal" className="hover:text-[#D6B45C]">
                    School Login
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F5F5F0]">
                Contact
              </p>
              <ul className="space-y-2.5 text-sm">
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#D6B45C]" />
                  <a href="mailto:support@pssrtech.com" className="hover:text-[#F5F5F0]">
                    support@pssrtech.com
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#D6B45C]" />
                  <span>Hyderabad, India</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#F5F5F0]/10 pt-8 text-xs sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} VIDYUT · PSSR Technologies. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="hover:text-[#F5F5F0]"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="hover:text-[#F5F5F0]"
              >
                Terms and Conditions
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* SCREENSHOT LIGHTBOX MODAL */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#09111F]/90 p-4 sm:p-8"
            onClick={() => setLightboxImage(null)}
            role="dialog"
            aria-modal="true"
            aria-label={lightboxImage.title}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-6xl overflow-hidden rounded-lg border border-[#F5F5F0]/15 bg-[#111827]"
            >
              <div className="flex items-center justify-between border-b border-[#F5F5F0]/10 px-5 py-3">
                <p className="text-sm font-medium text-[#F5F5F0]">{lightboxImage.title}</p>
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  aria-label="Close preview"
                  className="rounded p-1 text-[#A1AAB8] hover:bg-[#09111F] hover:text-[#F5F5F0]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="max-h-[82vh] overflow-auto bg-[#09111F]">
                <img
                  src={lightboxImage.src}
                  alt={lightboxImage.title}
                  className="block w-full h-auto"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PRIVACY / TERMS MODAL */}
      <AnimatePresence>
        {legalModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#09111F]/85 p-4"
            onClick={() => setLegalModal(null)}
            role="dialog"
            aria-modal="true"
            aria-label={legalModal === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-lg border border-[#F5F5F0]/15 bg-[#111827] p-6 sm:p-8 text-[#F5F5F0]"
            >
              <div className="flex items-center justify-between border-b border-[#F5F5F0]/10 pb-4">
                <h3 className="text-lg font-semibold">
                  {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
                </h3>
                <button
                  type="button"
                  onClick={() => setLegalModal(null)}
                  aria-label="Close dialog"
                  className="rounded p-1 text-[#A1AAB8] hover:text-[#F5F5F0]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 space-y-3 text-sm leading-relaxed text-[#A1AAB8]">
                {legalModal === 'privacy' ? (
                  <>
                    <p>
                      VIDYUT (operated by PSSR Technologies) collects demonstration enquiry details
                      — such as your school name, contact name, phone number, email address, city,
                      and approximate student strength — solely to schedule and conduct product
                      demonstrations and onboarding discussions.
                    </p>
                    <p>
                      School portal data is isolated per institution and accessed only by authorised
                      school administrators and staff members. For privacy questions, contact{' '}
                      <a href="mailto:support@pssrtech.com" className="text-[#D6B45C] underline">
                        support@pssrtech.com
                      </a>
                      .
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      Access to the VIDYUT School Management System is provided to authorised
                      educational institutions under their respective onboarding agreements with
                      PSSR Technologies.
                    </p>
                    <p>
                      Each school is responsible for managing its staff accounts, role permissions,
                      and accuracy of institutional records. For support or licensing enquiries,
                      write to{' '}
                      <a href="mailto:support@pssrtech.com" className="text-[#D6B45C] underline">
                        support@pssrtech.com
                      </a>
                      .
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
