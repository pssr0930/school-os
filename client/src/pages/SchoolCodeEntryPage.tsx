import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  X,
  ShieldCheck,
  UserCheck,
  Sparkles,
  MapPin
} from 'lucide-react';
import api from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from '../components/ThemeToggle';

interface PublicSchoolItem {
  id: string;
  name: string;
  schoolCode: string;
  city?: string;
  logoUrl?: string;
}

export const SchoolCodeEntryPage: React.FC = () => {
  const navigate = useNavigate();
  const { isLight } = useTheme();

  const [schoolCode, setSchoolCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [registeredSchools, setRegisteredSchools] = useState<PublicSchoolItem[]>([
    {
      id: 'ec18034a-1640-4e97-a5c2-097a36152a8b',
      name: 'Murthy High School',
      schoolCode: 'MHS',
      city: 'Kakinada',
      logoUrl: '/pssr-logo.png'
    }
  ]);

  // Recover last visited school for 1-click continuity
  const lastVisitedSchool: PublicSchoolItem | null = (() => {
    try {
      const raw = localStorage.getItem('selected_school_data');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.schoolCode && parsed?.name) return parsed;
      }
    } catch {
      // Ignore storage parse error
    }
    return null;
  })();

  // Fetch available schools for quick selection discovery
  useEffect(() => {
    const fetchSchoolsList = async () => {
      try {
        const res = await api.get('/schools/public-list');
        if (res.data.success && res.data.schools?.length > 0) {
          setRegisteredSchools(res.data.schools);
        }
      } catch (err) {
        console.warn('Could not fetch schools list, using defaults:', err);
      }
    };
    fetchSchoolsList();
  }, []);

  const handleLookupSchool = async (codeToSearch?: string) => {
    const targetCode = (codeToSearch || schoolCode).trim().toUpperCase();
    setErrorMessage('');

    if (!targetCode) {
      setErrorMessage('Please enter your school code to continue.');
      return;
    }

    // Fast path for preloaded public schools
    const localMatch = registeredSchools.find(
      (s) => (s.schoolCode || '').toUpperCase() === targetCode
    );
    if (localMatch && (targetCode === 'MHS' || localMatch.id)) {
      const fastSchoolData = {
        id: localMatch.id || 'ec18034a-1640-4e97-a5c2-097a36152a8b',
        name: localMatch.name || 'Murthy High School',
        schoolCode: targetCode,
        logoUrl: localMatch.logoUrl || '/pssr-logo.png',
        city: localMatch.city || 'Kakinada',
        motto: 'Empowering Minds, Shaping Futures & Inspiring Leaders'
      };
      localStorage.setItem('selected_school_code', targetCode);
      localStorage.setItem('selected_school_id', fastSchoolData.id);
      localStorage.setItem('selected_school_data', JSON.stringify(fastSchoolData));
      navigate(`/school/${targetCode}`, { state: { school: fastSchoolData } });
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.get(`/schools/lookup/${targetCode}`);
      if (res.data.success && res.data.school) {
        localStorage.setItem('selected_school_code', targetCode);
        localStorage.setItem('selected_school_id', res.data.school.id);
        localStorage.setItem('selected_school_data', JSON.stringify(res.data.school));
        navigate(`/school/${targetCode}`, { state: { school: res.data.school } });
      }
    } catch (err: any) {
      const serverMsg = err.response?.data?.message;
      setErrorMessage(
        serverMsg ||
          `No active institution found for code "${targetCode}". Please verify with your school administration.`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLookupSchool();
  };

  const handleQuickSelect = (code: string) => {
    setSchoolCode(code);
    handleLookupSchool(code);
  };

  const filteredSchools = registeredSchools.filter((s) => {
    const q = schoolCode.trim().toLowerCase();
    if (!q) return true;
    return (
      s.schoolCode.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q) ||
      (s.city || '').toLowerCase().includes(q)
    );
  });

  // Shared Editorial Palette Tokens
  const bgPage = isLight ? 'bg-[#F8FAFC] text-[#0F172A]' : 'bg-[#0B1120] text-[#F8FAFC]';
  const headerBg = isLight
    ? 'bg-white/95 border-[#E2E8F0]'
    : 'bg-[#0B1120]/95 border-[#1E293B]';
  const cardBg = isLight ? 'bg-white border-[#E2E8F0]' : 'bg-[#0F172A] border-[#334155]';
  const subSurface = isLight ? 'bg-[#F8FAFC] border-[#E2E8F0]' : 'bg-[#0B1120] border-[#1E293B]';
  const headingText = isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]';
  const mutedText = isLight ? 'text-[#475569]' : 'text-[#CBD5E1]';
  const subtleText = isLight ? 'text-[#64748B]' : 'text-[#94A3B8]';
  const accentText = isLight ? 'text-[#2563EB]' : 'text-[#60A5FA]';

  return (
    <div className={`min-h-screen flex flex-col justify-between font-sans antialiased transition-colors ${bgPage}`}>
      {/* CONTINUOUS EDITORIAL TOP BAR */}
      <header className={`sticky top-0 z-30 border-b backdrop-blur-sm transition-colors ${headerBg}`}>
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-3 text-left focus:outline-none"
            >
              <div className="w-9 h-9 rounded bg-white border border-[#E2E8F0] p-1 flex items-center justify-center shrink-0">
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
                  Campus Access Gateway
                </span>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle compact className="!h-9 !w-9" />
            <button
              type="button"
              onClick={() => navigate('/')}
              className={`h-9 px-3.5 rounded border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                isLight
                  ? 'bg-white hover:bg-[#F8FAFC] text-[#0F172A] border-[#CBD5E1]'
                  : 'bg-[#0F172A] hover:bg-[#1E293B] text-[#F8FAFC] border-[#334155]'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/agent/login')}
              className={`hidden sm:inline-flex h-9 px-3.5 rounded border text-xs font-medium items-center gap-1.5 transition-colors ${
                isLight
                  ? 'bg-white hover:bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]'
                  : 'bg-[#0F172A] hover:bg-[#1E293B] text-[#CBD5E1] border-[#334155]'
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 ${accentText}`} />
              <span>Agent Portal</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN TWO-COLUMN PORTAL CONTINUITY LAYOUT */}
      <main className="flex-1 max-w-[1180px] w-full mx-auto px-5 sm:px-8 py-12 sm:py-16 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Context & Step Continuity (5 cols) */}
          <div className="lg:col-span-5 space-y-6 pt-2">
            <div className="space-y-3">
              <span className={`text-xs font-semibold uppercase tracking-[0.16em] block ${accentText}`}>
                Campus Access Gateway
              </span>
              <h1
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight ${headingText}`}
              >
                Access Your School Portal.
              </h1>
              <p className={`text-base leading-[1.7] ${mutedText}`}>
                Enter your school&apos;s unique institution code to open your campus entrance for administrators, teachers, and staff.
              </p>
            </div>

            {/* Continue to Recent School Shortcut */}
            {lastVisitedSchool && (
              <div className={`rounded-lg border p-4 space-y-3 ${cardBg}`}>
                <div className="flex items-center justify-between text-[11px]">
                  <span className={`font-semibold uppercase tracking-wider ${subtleText}`}>
                    Recent Campus
                  </span>
                  <span className={`font-mono font-semibold ${accentText}`}>
                    {lastVisitedSchool.schoolCode}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0">
                      <img
                        src={lastVisitedSchool.logoUrl || '/pssr-logo.png'}
                        alt={lastVisitedSchool.name}
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = '/pssr-logo.png';
                        }}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className={`text-sm font-semibold truncate ${headingText}`}>
                        {lastVisitedSchool.name}
                      </p>
                      {lastVisitedSchool.city && (
                        <p className={`text-xs capitalize ${subtleText}`}>{lastVisitedSchool.city}</p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuickSelect(lastVisitedSchool.schoolCode)}
                    className="h-8 px-3 rounded bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Direct Role Sign-In Shortcuts */}
            <div className={`pt-4 border-t space-y-2.5 ${isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'}`}>
              <span className={`text-xs font-semibold uppercase tracking-wider block ${subtleText}`}>
                Already Know Your Role?
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate('/admin/login')}
                  className={`p-3 rounded-lg border text-left transition-colors flex items-center gap-2.5 ${cardBg} hover:border-[#2563EB]`}
                >
                  <ShieldCheck className={`w-4 h-4 shrink-0 ${accentText}`} />
                  <div>
                    <span className={`text-xs font-semibold block ${headingText}`}>
                      Admin Sign In
                    </span>
                    <span className={`text-[11px] block ${subtleText}`}>
                      Full school controls
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/staff/login')}
                  className={`p-3 rounded-lg border text-left transition-colors flex items-center gap-2.5 ${cardBg} hover:border-[#2563EB]`}
                >
                  <UserCheck className={`w-4 h-4 shrink-0 ${accentText}`} />
                  <div>
                    <span className={`text-xs font-semibold block ${headingText}`}>
                      Staff / Teacher
                    </span>
                    <span className={`text-[11px] block ${subtleText}`}>
                      Attendance &amp; classes
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Right School Code Lookup Card (7 cols) */}
          <div className="lg:col-span-7">
            <div
              className={`rounded-lg border p-6 sm:p-8 shadow-[0_14px_40px_-16px_rgba(36,43,50,0.12)] space-y-6 ${cardBg}`}
            >
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="school-code-input"
                    className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${mutedText}`}
                  >
                    Institution Code
                  </label>

                  <div className="relative flex items-center">
                    <Building2 className={`w-4 h-4 absolute left-3.5 pointer-events-none ${subtleText}`} />
                    <input
                      id="school-code-input"
                      type="text"
                      autoFocus
                      required
                      value={schoolCode}
                      onChange={(e) => {
                        setSchoolCode(e.target.value.toUpperCase());
                        if (errorMessage) setErrorMessage('');
                      }}
                      placeholder="Enter code (e.g. MHS)"
                      className={`w-full h-12 rounded border pl-10 pr-10 text-base font-mono font-semibold uppercase tracking-widest focus:outline-none focus:border-[#2563EB] transition-colors ${
                        isLight
                          ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A] placeholder:text-[#8B949E]'
                          : 'bg-[#0B1120] border-[#334155] text-[#F8FAFC] placeholder:text-slate-500'
                      }`}
                    />
                    {schoolCode && (
                      <button
                        type="button"
                        onClick={() => setSchoolCode('')}
                        className={`absolute right-3 p-1 transition-colors ${subtleText} hover:${headingText}`}
                        aria-label="Clear school code"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {errorMessage && (
                  <div className="p-3 rounded border border-red-300 bg-red-50 text-red-700 text-xs font-medium flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading || !schoolCode.trim()}
                  className="w-full h-11 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm rounded transition-colors flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Connecting to Campus...</span>
                    </>
                  ) : (
                    <>
                      <span>Access School Portal</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Quick Select Campuses */}
              <div className={`pt-5 border-t space-y-3 ${isLight ? 'border-[#E2E8F0]' : 'border-[#334155]'}`}>
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-semibold uppercase tracking-wider ${subtleText}`}>
                    Verified Campuses ({filteredSchools.length})
                  </span>
                  <span className={`text-[11px] ${subtleText}`}>Click to open portal</span>
                </div>

                {filteredSchools.length === 0 ? (
                  <p className={`text-xs py-3 ${subtleText}`}>
                    No matching campus in the quick list. Press &ldquo;Access School Portal&rdquo; to look up code &ldquo;{schoolCode}&rdquo; directly.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {filteredSchools.map((s) => (
                      <button
                        key={s.id || s.schoolCode}
                        type="button"
                        onClick={() => handleQuickSelect(s.schoolCode)}
                        className={`p-3 rounded border text-left transition-colors flex items-center justify-between gap-3 ${subSurface} hover:border-[#2563EB]`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0">
                            <img
                              src={s.logoUrl || '/pssr-logo.png'}
                              alt={s.name}
                              className="w-full h-full object-contain"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = '/pssr-logo.png';
                              }}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className={`text-xs font-semibold truncate ${headingText}`}>
                              {s.name}
                            </p>
                            <p className={`text-[11px] flex items-center gap-1.5 ${subtleText}`}>
                              <span className={`font-mono font-semibold ${accentText}`}>
                                {s.schoolCode}
                              </span>
                              {s.city && (
                                <>
                                  <span>·</span>
                                  <span className="inline-flex items-center gap-0.5 truncate capitalize">
                                    <MapPin className="w-2.5 h-2.5 shrink-0" />
                                    {s.city}
                                  </span>
                                </>
                              )}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className={`w-3.5 h-3.5 shrink-0 ${subtleText}`} />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Trust Strip */}
              <div className={`pt-4 border-t flex flex-wrap items-center justify-between gap-3 text-[11px] ${isLight ? 'border-[#E2E8F0]' : 'border-[#334155]'} ${subtleText}`}>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className={`w-3.5 h-3.5 ${accentText}`} />
                  Dedicated Campus Entrance
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className={`w-3.5 h-3.5 ${accentText}`} />
                  Role-Based Authentication
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className={`w-3.5 h-3.5 ${accentText}`} />
                  Dual-Copy A4 Receipts
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className={`border-t transition-colors ${headerBg}`}>
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 h-12 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px]">
          <span className={subtleText}>
            Need your institution code? Contact your school principal&apos;s office.
          </span>
          <span className={subtleText}>
            Powered by <strong className={headingText}>School OS</strong> · © 2026 PSSR Technologies
          </span>
        </div>
      </footer>
    </div>
  );
};

export default SchoolCodeEntryPage;
