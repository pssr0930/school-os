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
  CheckCircle2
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

  const rightPanelBg = isLight
    ? 'bg-white text-[#0F172A]'
    : 'bg-[#0B1120] text-[#F8FAFC]';
  const surfaceCard = isLight
    ? 'bg-[#F8FAFC] border-[#E2E8F0]'
    : 'bg-[#0F172A] border-[#1E293B]';
  const modalBg = isLight
    ? 'bg-white border-[#E2E8F0] text-[#0F172A]'
    : 'bg-[#0F172A] border-[#334155] text-white';
  const headingText = isLight ? 'text-[#0F172A]' : 'text-white';
  const mutedText = isLight ? 'text-[#475569]' : 'text-[#CBD5E1]';
  const subtleText = isLight ? 'text-[#64748B]' : 'text-[#94A3B8]';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row font-sans antialiased">
      {/* LEFT SCHOOL IDENTITY & CAMPUS INFO PANEL (DEEP NAVY) */}
      <aside className="dark-panel lg:w-[44%] xl:w-[42%] bg-[#0B1528] text-white p-6 sm:p-10 lg:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
        {/* Top Controls */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/portal')}
            className="h-8 px-3 rounded border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Switch School</span>
          </button>

          <span className="text-[11px] font-mono uppercase tracking-wider text-blue-400">
            CODE: {schoolInfo.schoolCode}
          </span>
        </div>

        {/* Center School Crest & Details */}
        <div className="py-10 lg:py-0 space-y-6 max-w-md">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-lg bg-white p-2 flex items-center justify-center shrink-0">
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
            <div className="min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-400 block">
                Official Digital Campus
              </span>
              <h1 className="font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
                {schoolInfo.name}
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base italic text-slate-300 leading-relaxed">
            &ldquo;{schoolInfo.motto}&rdquo;
          </p>

          {/* Structured Campus Info */}
          <div className="pt-4 border-t border-slate-800 space-y-3 text-xs text-slate-300">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>{schoolInfo.address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-blue-400 shrink-0" />
              <span className="font-mono">{schoolInfo.phone}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-blue-400 shrink-0" />
              <span>{schoolInfo.email}</span>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-4 border-t border-slate-800/80">
          <span>Powered by School OS</span>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-slate-300 hover:text-white transition-colors"
          >
            School OS Home →
          </button>
        </div>
      </aside>

      {/* RIGHT ROLE SELECTION WORKSPACE */}
      <main className={`flex-1 flex flex-col justify-between p-6 sm:p-10 lg:p-12 transition-colors ${rightPanelBg}`}>
        {/* Top Utility Bar */}
        <div className="flex items-center justify-between gap-3">
          <div className={`text-xs font-medium ${subtleText}`}>
            Campus Entrance Portal
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsHelpOpen(true)}
              className={`h-9 px-3 rounded border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${surfaceCard} ${mutedText}`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Help</span>
            </button>

            <button
              type="button"
              onClick={() => setIsContactOpen(true)}
              className={`h-9 px-3 rounded border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${surfaceCard} ${mutedText}`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Contact</span>
            </button>

            <div className={`flex items-center gap-1 rounded border px-2 h-9 text-[11px] font-medium ${surfaceCard}`}>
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

        {/* Centered Role Selection */}
        <div className="w-full max-w-lg mx-auto py-10 space-y-7">
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2563EB] block">
              Select Your Portal
            </span>
            <h2 className={`font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-bold tracking-tight ${headingText}`}>
              Sign in to {schoolInfo.name}
            </h2>
            <p className={`text-sm ${mutedText}`}>
              Choose your role below to access your School OS workspace.
            </p>
          </div>

          <div className="space-y-3.5">
            {/* School Administrator Login */}
            <button
              type="button"
              onClick={() => navigate('/admin/login')}
              className="w-full p-4 sm:p-5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg flex items-center justify-between transition-colors shadow-xs"
            >
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded bg-white/15 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <span className="block font-semibold text-sm sm:text-base">
                    School Administrator Login
                  </span>
                  <span className="block text-xs text-white/85 mt-0.5">
                    Full school management, fee receipts, Bulk SMS &amp; staff controls
                  </span>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-white/90 shrink-0" />
            </button>

            {/* Staff / Teacher Login */}
            <button
              type="button"
              onClick={() => navigate('/staff/login')}
              className={`w-full p-4 sm:p-5 rounded-lg border flex items-center justify-between transition-colors ${surfaceCard} hover:border-[#2563EB]`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-11 h-11 rounded border flex items-center justify-center shrink-0 ${isLight ? 'bg-white border-[#E2E8F0]' : 'bg-[#1E293B] border-[#334155]'}`}>
                  <UserCheck className="w-5 h-5 text-[#2563EB]" />
                </div>
                <div className="text-left">
                  <span className={`block font-semibold text-sm sm:text-base ${headingText}`}>
                    Staff / Teacher Login
                  </span>
                  <span className={`block text-xs mt-0.5 ${subtleText}`}>
                    Classroom attendance, student directory &amp; teaching tools
                  </span>
                </div>
              </div>
              <ArrowRight className={`w-5 h-5 shrink-0 ${subtleText}`} />
            </button>
          </div>

          {/* Portal Capabilities Summary */}
          <div className={`pt-5 border-t grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs ${isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'}`}>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              <div>
                <span className={`font-semibold block ${headingText}`}>Attendance</span>
                <span className={subtleText}>Daily class registers</span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              <div>
                <span className={`font-semibold block ${headingText}`}>A4 Receipts</span>
                <span className={subtleText}>Dual-copy fee records</span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              <div>
                <span className={`font-semibold block ${headingText}`}>Bulk SMS</span>
                <span className={subtleText}>Parent announcements</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end text-xs">
            <button
              type="button"
              onClick={() => navigate('/agent/login')}
              className={`inline-flex items-center gap-1.5 font-medium transition-colors ${mutedText}`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Agent Portal Access</span>
            </button>
          </div>
        </div>

        <div className={`text-[11px] text-center ${subtleText}`}>
          © 2026 {schoolInfo.name} · Powered by School OS
        </div>
      </main>

      {/* CONTACT MODAL */}
      {isContactOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsContactOpen(false)}
        >
          <div
            className={`border rounded-lg p-6 max-w-md w-full space-y-4 relative shadow-xl ${modalBg}`}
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
              <div className={`w-9 h-9 rounded border flex items-center justify-center ${surfaceCard}`}>
                <Phone className="w-4 h-4 text-[#2563EB]" />
              </div>
              <div>
                <h3 className={`font-semibold text-sm ${headingText}`}>{schoolInfo.name}</h3>
                <p className={`text-xs ${subtleText}`}>Campus Contact Details</p>
              </div>
            </div>

            <div className="space-y-3 pt-2 text-xs">
              <div className={`p-3 rounded border space-y-1 ${surfaceCard}`}>
                <span className={`font-medium uppercase text-[10px] block ${subtleText}`}>Address</span>
                <p className={`font-medium flex items-start gap-2 ${headingText}`}>
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#2563EB]" />
                  <span>{schoolInfo.address}</span>
                </p>
              </div>

              <div className={`p-3 rounded border space-y-1 ${surfaceCard}`}>
                <span className={`font-medium uppercase text-[10px] block ${subtleText}`}>
                  Phone / Help Desk
                </span>
                <p className={`font-mono font-medium flex items-center gap-2 ${headingText}`}>
                  <Phone className="w-4 h-4 shrink-0 text-[#2563EB]" />
                  <span>{schoolInfo.phone}</span>
                </p>
              </div>

              <div className={`p-3 rounded border space-y-1 ${surfaceCard}`}>
                <span className={`font-medium uppercase text-[10px] block ${subtleText}`}>
                  Email Inquiry
                </span>
                <p className={`font-mono font-medium flex items-center gap-2 ${headingText}`}>
                  <Mail className="w-4 h-4 shrink-0 text-[#2563EB]" />
                  <span>{schoolInfo.email}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsContactOpen(false)}
              className="w-full h-9 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-xs rounded transition-colors"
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
            className={`border rounded-lg p-6 max-w-md w-full space-y-4 relative shadow-xl ${modalBg}`}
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
              <div className={`w-9 h-9 rounded border flex items-center justify-center ${surfaceCard}`}>
                <HelpCircle className="w-4 h-4 text-[#2563EB]" />
              </div>
              <div>
                <h3 className={`font-semibold text-sm ${headingText}`}>Portal Support</h3>
                <p className={`text-xs ${subtleText}`}>Login Assistance &amp; FAQs</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs pt-1">
              <div className={`p-3 rounded border space-y-1 ${surfaceCard}`}>
                <h4 className={`font-semibold ${headingText}`}>Administrator Sign In</h4>
                <p className={`leading-relaxed ${mutedText}`}>
                  School principals and administrators should select &ldquo;School Administrator Login&rdquo; and sign in using their assigned Admin ID or email.
                </p>
              </div>

              <div className={`p-3 rounded border space-y-1 ${surfaceCard}`}>
                <h4 className={`font-semibold ${headingText}`}>Staff / Teacher Login Credentials</h4>
                <p className={`leading-relaxed ${mutedText}`}>
                  Faculty and staff members should use their authorized staff login email, employee ID, or phone number assigned by school administration.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsHelpOpen(false)}
              className="w-full h-9 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-xs rounded transition-colors"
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
