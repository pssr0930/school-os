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

  const rightPanelBg = isLight
    ? 'bg-white text-[#0F172A]'
    : 'bg-[#0B1120] text-[#F8FAFC]';
  const surfaceCard = isLight
    ? 'bg-[#F8FAFC] border-[#E2E8F0]'
    : 'bg-[#0F172A] border-[#1E293B]';
  const headingText = isLight ? 'text-[#0F172A]' : 'text-white';
  const mutedText = isLight ? 'text-[#475569]' : 'text-[#CBD5E1]';
  const subtleText = isLight ? 'text-[#64748B]' : 'text-[#94A3B8]';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row font-sans antialiased">
      {/* LEFT BRAND & CONTEXT PANEL (DEEP NAVY) */}
      <aside className="dark-panel lg:w-[44%] xl:w-[42%] bg-[#0B1528] text-white p-6 sm:p-10 lg:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
        {/* Top Brand + Back Link */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-3 text-left focus:outline-none"
          >
            <div className="w-9 h-9 rounded bg-white p-1 flex items-center justify-center shrink-0">
              <img
                src="/pssr-logo.png"
                alt="PSSR Technologies"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-sm text-white block leading-tight">
                School OS
              </span>
              <span className="text-[11px] text-slate-400 block leading-tight">
                by PSSR Technologies
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="h-8 px-3 rounded border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>
        </div>

        {/* Center Hero Copy */}
        <div className="py-10 lg:py-0 space-y-6 max-w-md">
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-400 block">
            Campus Access Gateway
          </span>
          <h1 className="font-['Plus_Jakarta_Sans',sans-serif] text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight text-white">
            Connect to Your School Workspace.
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Enter your institution&apos;s unique school code to reach your campus portal for administration, attendance, fee receipts, and parent communication.
          </p>

          <div className="pt-4 border-t border-slate-800 space-y-3 text-xs text-slate-300">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Dedicated campus entrance isolated per institution</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Role-based access for Administrators &amp; Teachers</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Dual-copy A4 receipts &amp; Bulk SMS communication</span>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-4 border-t border-slate-800/80">
          <span>© 2026 PSSR Technologies</span>
          <button
            type="button"
            onClick={() => navigate('/agent/login')}
            className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Agent Portal</span>
          </button>
        </div>
      </aside>

      {/* RIGHT INTERACTIVE WORKSPACE PANEL */}
      <main className={`flex-1 flex flex-col justify-between p-6 sm:p-10 lg:p-12 transition-colors ${rightPanelBg}`}>
        {/* Top Utility Bar */}
        <div className="flex items-center justify-between gap-4">
          <div className={`text-xs font-medium ${subtleText}`}>
            School OS · Campus Lookup
          </div>
          <ThemeToggle compact className="!h-9 !w-9" />
        </div>

        {/* Centered Form Workspace */}
        <div className="w-full max-w-md mx-auto py-10 space-y-7">
          <div className="space-y-1.5">
            <h2 className={`font-['Plus_Jakarta_Sans',sans-serif] text-2xl font-bold tracking-tight ${headingText}`}>
              Enter Your School Code
            </h2>
            <p className={`text-sm ${mutedText}`}>
              Type your institution code below or select a verified campus.
            </p>
          </div>

          {/* Recent Campus Quick Resume */}
          {lastVisitedSchool && (
            <div className={`rounded-lg border p-3.5 flex items-center justify-between gap-3 ${surfaceCard}`}>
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
                  <span className={`text-[10px] font-semibold uppercase tracking-wider block ${subtleText}`}>
                    Recent Campus · {lastVisitedSchool.schoolCode}
                  </span>
                  <p className={`text-xs font-semibold truncate ${headingText}`}>
                    {lastVisitedSchool.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleQuickSelect(lastVisitedSchool.schoolCode)}
                className="h-8 px-3 rounded bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors"
              >
                <span>Resume</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Code Entry Form */}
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
                  placeholder="e.g. MHS"
                  className={`w-full h-11 rounded border pl-10 pr-10 text-sm font-mono font-semibold uppercase tracking-widest focus:outline-none focus:border-[#2563EB] transition-colors ${
                    isLight
                      ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A] placeholder:text-[#94A3B8]'
                      : 'bg-[#0F172A] border-[#334155] text-white placeholder:text-slate-500'
                  }`}
                />
                {schoolCode && (
                  <button
                    type="button"
                    onClick={() => setSchoolCode('')}
                    className={`absolute right-3 p-1 transition-colors ${subtleText}`}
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
                  <span>Connecting...</span>
                </>
              ) : (
                <>
                  <span>Access School Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Verified Campuses */}
          <div className={`pt-5 border-t space-y-3 ${isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'}`}>
            <div className="flex items-center justify-between text-xs">
              <span className={`font-semibold uppercase tracking-wider ${subtleText}`}>
                Verified Campuses ({filteredSchools.length})
              </span>
            </div>

            {filteredSchools.length === 0 ? (
              <p className={`text-xs ${subtleText}`}>
                No matching campus in the quick list. Submit &ldquo;{schoolCode}&rdquo; above to look it up.
              </p>
            ) : (
              <div className="space-y-2">
                {filteredSchools.map((s) => (
                  <button
                    key={s.id || s.schoolCode}
                    type="button"
                    onClick={() => handleQuickSelect(s.schoolCode)}
                    className={`w-full p-3 rounded border text-left transition-colors flex items-center justify-between gap-3 ${surfaceCard} hover:border-[#2563EB]`}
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
                          <span className="font-mono font-semibold text-[#2563EB]">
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
                    <ArrowRight className={`w-4 h-4 shrink-0 ${subtleText}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Direct Role Shortcuts */}
          <div className={`pt-4 border-t grid grid-cols-2 gap-2.5 ${isLight ? 'border-[#E2E8F0]' : 'border-[#1E293B]'}`}>
            <button
              type="button"
              onClick={() => navigate('/admin/login')}
              className={`p-2.5 rounded border text-left transition-colors flex items-center gap-2 ${surfaceCard} hover:border-[#2563EB]`}
            >
              <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span className={`text-xs font-semibold ${headingText}`}>Admin Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/staff/login')}
              className={`p-2.5 rounded border text-left transition-colors flex items-center gap-2 ${surfaceCard} hover:border-[#2563EB]`}
            >
              <UserCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span className={`text-xs font-semibold ${headingText}`}>Staff Sign In</span>
            </button>
          </div>
        </div>

        <div className={`text-[11px] text-center ${subtleText}`}>
          Need your school code? Contact your institution&apos;s principal office.
        </div>
      </main>
    </div>
  );
};

export default SchoolCodeEntryPage;
