import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  UserCheck,
  ArrowRight,
  ArrowLeft,
  Globe,
  HelpCircle,
  Phone,
  Mail,
  MapPin,
  Sparkles,
  X,
  Building
} from 'lucide-react';
import api from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from '../components/ThemeToggle';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isLight } = useTheme();
  const { schoolCode: paramSchoolCode } = useParams<{ schoolCode?: string }>();

  const cachedSchool =
    (location.state as any)?.school ||
    (() => {
      try {
        const raw = localStorage.getItem('selected_school_data');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (
            !paramSchoolCode ||
            (parsed.schoolCode || '').toUpperCase() === paramSchoolCode.toUpperCase()
          ) {
            return parsed;
          }
        }
      } catch {
        // Ignore storage errors
      }
      return null;
    })();

  const [schoolInfo, setSchoolInfo] = useState<{
    name: string;
    schoolCode: string;
    motto: string;
    logoUrl: string;
    address: string;
    city: string;
    phone: string;
    email: string;
  }>(() => {
    const rawLogo = cachedSchool?.logoUrl || cachedSchool?.logo_url || '/pssr-logo.png';
    const cleanLogo = rawLogo.includes('murthy-school-website.vercel.app')
      ? '/pssr-logo.png'
      : rawLogo;
    return {
      name: cachedSchool?.name || 'Murthy High School',
      schoolCode: cachedSchool?.schoolCode || paramSchoolCode?.toUpperCase() || 'MHS',
      motto:
        cachedSchool?.motto || 'Empowering Minds, Shaping Futures & Inspiring Leaders',
      logoUrl: cleanLogo,
      address:
        cachedSchool?.address || 'Sarpavaram police station road, near SRMT mall, Kakinada',
      city: cachedSchool?.city || 'Kakinada',
      phone: cachedSchool?.phone || '9121454554',
      email: cachedSchool?.email || 'pssr0930@gmail.com'
    };
  });

  const [language, setLanguage] = useState<'EN' | 'TE' | 'HI'>('EN');
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  useEffect(() => {
    const fetchPublicSchoolInfo = async () => {
      if (
        cachedSchool &&
        cachedSchool.name &&
        (!paramSchoolCode ||
          (cachedSchool.schoolCode || '').toUpperCase() === paramSchoolCode.toUpperCase())
      ) {
        return;
      }

      try {
        const activeCode =
          paramSchoolCode || localStorage.getItem('selected_school_code') || '';
        const url = activeCode
          ? `/schools/public-info?code=${encodeURIComponent(activeCode)}`
          : '/schools/public-info';
        const res = await api.get(url);
        if (res.data.success && res.data.school) {
          const s = res.data.school;
          const rawLogo = s.logoUrl || s.logo_url || '/pssr-logo.png';
          const cleanLogo = rawLogo.includes('murthy-school-website.vercel.app')
            ? '/pssr-logo.png'
            : rawLogo;
          setSchoolInfo((prev) => ({
            ...prev,
            ...s,
            logoUrl: cleanLogo
          }));
        }
      } catch (err) {
        console.warn('Could not fetch public school info, using defaults', err);
      }
    };
    fetchPublicSchoolInfo();
  }, [paramSchoolCode]);

  const bgPage = isLight ? 'bg-[#F6F5F1] text-[#242B32]' : 'bg-[#191E24] text-[#F6F5F1]';
  const headerBg = isLight ? 'bg-white/95 border-[#E4E1D8]' : 'bg-[#191E24]/95 border-[#323B45]';
  const cardBg = isLight ? 'bg-white border-[#E4E1D8]' : 'bg-[#242B32] border-[#35404B]';
  const subSurface = isLight ? 'bg-[#F6F5F1] border-[#E4E1D8]' : 'bg-[#191E24] border-[#323B45]';
  const headingText = isLight ? 'text-[#242B32]' : 'text-[#F6F5F1]';
  const mutedText = isLight ? 'text-[#525B64]' : 'text-[#B8C0C8]';
  const subtleText = isLight ? 'text-[#6B747D]' : 'text-[#949EA8]';
  const accentText = isLight ? 'text-[#536B80]' : 'text-[#89A4BC]';

  return (
    <div className={`min-h-screen flex flex-col justify-between font-sans antialiased transition-colors ${bgPage}`}>
      {/* TOP NAVIGATION HEADER */}
      <header className={`sticky top-0 z-30 border-b backdrop-blur-sm transition-colors ${headerBg}`}>
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded bg-white border border-[#E4E1D8] p-1 flex items-center justify-center shrink-0">
              <img
                src={schoolInfo.logoUrl}
                alt={schoolInfo.name}
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/pssr-logo.png';
                }}
              />
            </div>
            <div className="min-w-0">
              <span
                className={`font-['Plus_Jakarta_Sans',sans-serif] font-bold text-[15px] tracking-tight block leading-tight truncate ${headingText}`}
              >
                {schoolInfo.name}
              </span>
              <span className={`text-[11px] font-medium block leading-tight ${subtleText}`}>
                Official Digital Campus · <span className="font-mono">{schoolInfo.schoolCode}</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium shrink-0">
            <button
              type="button"
              onClick={() => navigate('/portal')}
              className={`h-9 inline-flex items-center gap-1.5 text-xs font-medium px-3 rounded border transition-colors ${
                isLight
                  ? 'bg-white hover:bg-[#F6F5F1] text-[#242B32] border-[#D5D0C5]'
                  : 'bg-[#242B32] hover:bg-[#2F3841] text-[#F6F5F1] border-[#35404B]'
              }`}
            >
              <ArrowLeft className={`w-3.5 h-3.5 ${accentText}`} />
              <span className="hidden sm:inline">Switch School</span>
            </button>

            <button
              type="button"
              onClick={() => setIsHelpOpen(true)}
              className={`h-9 px-2.5 rounded border inline-flex items-center gap-1.5 transition-colors ${
                isLight
                  ? 'bg-white hover:bg-[#F6F5F1] text-[#525B64] border-[#E4E1D8]'
                  : 'bg-[#242B32] hover:bg-[#2F3841] text-[#B8C0C8] border-[#35404B]'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Help</span>
            </button>

            <button
              type="button"
              onClick={() => setIsContactOpen(true)}
              className={`h-9 px-2.5 rounded border inline-flex items-center gap-1.5 transition-colors ${
                isLight
                  ? 'bg-white hover:bg-[#F6F5F1] text-[#525B64] border-[#E4E1D8]'
                  : 'bg-[#242B32] hover:bg-[#2F3841] text-[#B8C0C8] border-[#35404B]'
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Contact</span>
            </button>

            <div className={`hidden sm:flex items-center gap-1 rounded border px-2 h-9 text-[11px] font-medium ${cardBg}`}>
              <Globe className={`w-3 h-3 ${subtleText}`} />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className={`bg-transparent focus:outline-none cursor-pointer text-[11px] ${headingText}`}
              >
                <option value="EN" className="bg-white text-slate-900">EN</option>
                <option value="TE" className="bg-white text-slate-900">TE</option>
                <option value="HI" className="bg-white text-slate-900">HI</option>
              </select>
            </div>

            <ThemeToggle compact className="!h-9 !w-9" />
          </div>
        </div>
      </header>

      {/* MAIN TWO-COLUMN CAMPUS ENTRANCE */}
      <main className="flex-1 max-w-[1180px] w-full mx-auto px-5 sm:px-8 py-12 sm:py-16 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT: OFFICIAL SCHOOL IDENTITY & CONTACT CARD */}
          <div className="lg:col-span-5">
            <div className={`rounded-lg border overflow-hidden shadow-[0_14px_40px_-16px_rgba(36,43,50,0.12)] ${cardBg}`}>
              <div className="h-1.5 bg-[#536B80]" />
              <div className="p-6 sm:p-8 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-lg bg-white border border-[#E4E1D8] p-2 flex items-center justify-center shrink-0">
                    <img
                      src={schoolInfo.logoUrl}
                      alt={schoolInfo.name}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        if (!target.src.endsWith('/pssr-logo.png')) {
                          target.src = '/pssr-logo.png';
                        } else {
                          target.style.display = 'none';
                        }
                      }}
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <span className={`text-[11px] font-semibold uppercase tracking-[0.14em] block ${accentText}`}>
                      Official Campus Portal
                    </span>
                    <h2 className={`font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold leading-snug ${headingText}`}>
                      {schoolInfo.name}
                    </h2>
                    <p className={`text-xs font-mono font-semibold ${subtleText}`}>
                      CODE: {schoolInfo.schoolCode}
                    </p>
                  </div>
                </div>

                <div className={`pt-4 border-t space-y-3 text-xs ${isLight ? 'border-[#E4E1D8]' : 'border-[#35404B]'}`}>
                  <div className="flex items-start gap-2.5">
                    <MapPin className={`w-4 h-4 shrink-0 mt-0.5 ${accentText}`} />
                    <div>
                      <span className={`block text-[10px] uppercase tracking-wider font-semibold ${subtleText}`}>
                        Campus Address
                      </span>
                      <span className={mutedText}>{schoolInfo.address}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="flex items-start gap-2">
                      <Phone className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${accentText}`} />
                      <div>
                        <span className={`block text-[10px] uppercase tracking-wider font-semibold ${subtleText}`}>
                          Help Desk
                        </span>
                        <span className={`font-mono ${headingText}`}>{schoolInfo.phone}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 min-w-0">
                      <Mail className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${accentText}`} />
                      <div className="min-w-0">
                        <span className={`block text-[10px] uppercase tracking-wider font-semibold ${subtleText}`}>
                          Email
                        </span>
                        <span className={`truncate block ${headingText}`}>{schoolInfo.email}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: SCHOOL PORTAL SIGN-IN OPTIONS */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <span className={`text-xs font-semibold uppercase tracking-[0.16em] block ${accentText}`}>
                Campus Entrance Portal
              </span>
              <h1
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.025em] leading-tight ${headingText}`}
              >
                {schoolInfo.name}
              </h1>
              <p className={`text-sm sm:text-base italic ${mutedText}`}>
                &ldquo;{schoolInfo.motto}&rdquo;
              </p>
              <p className={`text-sm leading-relaxed ${mutedText}`}>
                Sign in with your authorised school credentials to access academic records, daily attendance, fee receipts, and parent communication.
              </p>
            </div>

            <div className="space-y-3 pt-1">
              {/* School Administrator Login */}
              <button
                type="button"
                onClick={() => navigate('/admin/login')}
                className="w-full p-4 bg-[#536B80] hover:bg-[#43586A] text-white rounded-lg flex items-center justify-between transition-colors shadow-xs"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded bg-white/15 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-left">
                    <span className="block font-semibold text-sm">
                      School Administrator Login
                    </span>
                    <span className="block text-xs text-white/80">
                      Full school management, fee receipts, SMS &amp; staff controls
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-white/85 shrink-0" />
              </button>

              {/* Staff / Teacher Login */}
              <button
                type="button"
                onClick={() => navigate('/staff/login')}
                className={`w-full p-4 rounded-lg border flex items-center justify-between transition-colors ${cardBg} hover:border-[#536B80]`}
              >
                <div className="flex items-center gap-3.5">
                  <div className={`w-10 h-10 rounded border flex items-center justify-center shrink-0 ${subSurface}`}>
                    <UserCheck className={`w-5 h-5 ${accentText}`} />
                  </div>
                  <div className="text-left">
                    <span className={`block font-semibold text-sm ${headingText}`}>
                      Staff / Teacher Login
                    </span>
                    <span className={`block text-xs ${subtleText}`}>
                      Classroom attendance, student directory &amp; teaching tools
                    </span>
                  </div>
                </div>
                <ArrowRight className={`w-4 h-4 shrink-0 ${subtleText}`} />
              </button>

              {/* Portal Capabilities Strip */}
              <div className={`pt-4 mt-2 border-t grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs ${isLight ? 'border-[#E4E1D8]' : 'border-[#35404B]'}`}>
                <div>
                  <span className={`font-semibold block ${headingText}`}>Attendance &amp; Rosters</span>
                  <span className={subtleText}>Daily class tracking</span>
                </div>
                <div>
                  <span className={`font-semibold block ${headingText}`}>Fee Ledgers</span>
                  <span className={subtleText}>Dual-copy A4 receipts</span>
                </div>
                <div>
                  <span className={`font-semibold block ${headingText}`}>Parent SMS</span>
                  <span className={subtleText}>Bulk notices &amp; alerts</span>
                </div>
              </div>

              {/* Bottom Utility Links */}
              <div className="pt-2 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className={`hover:underline ${subtleText}`}
                >
                  ← Back to School OS Home
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/agent/login')}
                  className={`inline-flex items-center gap-1.5 font-medium transition-colors ${mutedText}`}
                >
                  <Sparkles className={`w-3.5 h-3.5 ${accentText}`} />
                  <span>Agent Portal Access</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className={`border-t transition-colors ${headerBg}`}>
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 h-14 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px]">
          <div className={`flex items-center gap-2 truncate ${subtleText}`}>
            <Building className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{schoolInfo.address}</span>
          </div>
          <div className={`flex items-center gap-3 shrink-0 ${subtleText}`}>
            <span>
              Powered by <strong className={headingText}>School OS</strong>
            </span>
            <span>•</span>
            <span>© 2026 {schoolInfo.name}</span>
          </div>
        </div>
      </footer>

      {/* CONTACT MODAL */}
      {isContactOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsContactOpen(false)}
        >
          <div
            className={`border rounded-lg p-6 max-w-md w-full space-y-4 relative shadow-xl ${cardBg}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsContactOpen(false)}
              className={`absolute top-4 right-4 p-1 ${subtleText}`}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded border flex items-center justify-center ${subSurface}`}>
                <Phone className={`w-4 h-4 ${accentText}`} />
              </div>
              <div>
                <h3 className={`font-semibold text-sm ${headingText}`}>{schoolInfo.name}</h3>
                <p className={`text-xs ${subtleText}`}>Campus Contact Details</p>
              </div>
            </div>

            <div className="space-y-3 pt-2 text-xs">
              <div className={`p-3 rounded border space-y-1 ${subSurface}`}>
                <span className={`font-medium uppercase text-[10px] block ${subtleText}`}>Address</span>
                <p className={`font-medium flex items-start gap-2 ${headingText}`}>
                  <MapPin className={`w-4 h-4 shrink-0 mt-0.5 ${accentText}`} />
                  <span>{schoolInfo.address}</span>
                </p>
              </div>

              <div className={`p-3 rounded border space-y-1 ${subSurface}`}>
                <span className={`font-medium uppercase text-[10px] block ${subtleText}`}>
                  Phone / Help Desk
                </span>
                <p className={`font-mono font-medium flex items-center gap-2 ${headingText}`}>
                  <Phone className={`w-4 h-4 shrink-0 ${accentText}`} />
                  <span>{schoolInfo.phone}</span>
                </p>
              </div>

              <div className={`p-3 rounded border space-y-1 ${subSurface}`}>
                <span className={`font-medium uppercase text-[10px] block ${subtleText}`}>
                  Email Inquiry
                </span>
                <p className={`font-mono font-medium flex items-center gap-2 ${headingText}`}>
                  <Mail className={`w-4 h-4 shrink-0 ${accentText}`} />
                  <span>{schoolInfo.email}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsContactOpen(false)}
              className="w-full h-9 bg-[#536B80] hover:bg-[#43586A] text-white font-medium text-xs rounded transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* HELP MODAL */}
      {isHelpOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsHelpOpen(false)}
        >
          <div
            className={`border rounded-lg p-6 max-w-md w-full space-y-4 relative shadow-xl ${cardBg}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsHelpOpen(false)}
              className={`absolute top-4 right-4 p-1 ${subtleText}`}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded border flex items-center justify-center ${subSurface}`}>
                <HelpCircle className={`w-4 h-4 ${accentText}`} />
              </div>
              <div>
                <h3 className={`font-semibold text-sm ${headingText}`}>Portal Support</h3>
                <p className={`text-xs ${subtleText}`}>Login Assistance &amp; FAQs</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs pt-1">
              <div className={`p-3 rounded border space-y-1 ${subSurface}`}>
                <h4 className={`font-semibold ${headingText}`}>
                  Administrator Sign In
                </h4>
                <p className={`leading-relaxed ${mutedText}`}>
                  School principals and administrators should select &ldquo;School Administrator Login&rdquo; and sign in using their assigned Admin ID or email.
                </p>
              </div>

              <div className={`p-3 rounded border space-y-1 ${subSurface}`}>
                <h4 className={`font-semibold ${headingText}`}>
                  Staff / Teacher Login Credentials
                </h4>
                <p className={`leading-relaxed ${mutedText}`}>
                  Faculty and staff members should use their authorized staff login email, employee ID, or phone number assigned by school administration.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsHelpOpen(false)}
              className="w-full h-9 bg-[#536B80] hover:bg-[#43586A] text-white font-medium text-xs rounded transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
