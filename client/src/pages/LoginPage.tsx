import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from '../components/ThemeToggle';
import {
  ShieldCheck,
  UserCheck,
  ArrowRight,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  CheckCircle2
} from 'lucide-react';

interface LoginPageProps {
  defaultRole?: 'admin' | 'staff';
}

export const LoginPage: React.FC<LoginPageProps> = ({ defaultRole }) => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { isLight } = useTheme();

  const detectedRole =
    defaultRole ||
    (location.pathname.includes('/staff')
      ? 'staff'
      : location.pathname.includes('/admin')
        ? 'admin'
        : searchParams.get('role') === 'staff'
          ? 'staff'
          : 'admin');

  const [activeTab, setActiveTab] = useState<'admin' | 'staff'>(detectedRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const { user, login } = useAuth();
  const navigate = useNavigate();

  const selectedSchool: { name?: string; schoolCode?: string; logoUrl?: string } | null = (() => {
    try {
      const raw = localStorage.getItem('selected_school_data');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  useEffect(() => {
    setActiveTab(detectedRole);
  }, [detectedRole]);

  useEffect(() => {
    if (user) {
      if (detectedRole === 'admin' && user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else if (
        detectedRole === 'staff' &&
        (user.role === 'staff' || user.role === 'teacher')
      ) {
        navigate('/staff/dashboard', { replace: true });
      }
    }
  }, [user, detectedRole, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const targetEmail = email.trim().toLowerCase();
    if (
      targetEmail === 'agent@pssr.com' ||
      targetEmail === 'agent@schoolos.com' ||
      targetEmail === 'agent'
    ) {
      setError('Invalid ID / Username or Password.');
      return;
    }

    setIsLoading(true);
    try {
      const currentRole = location.pathname.includes('/staff') ? 'staff' : activeTab;
      const success = await login(email, password, currentRole);
      if (success) {
        navigate(currentRole === 'admin' ? '/admin/dashboard' : '/staff/dashboard');
      } else {
        setError(
          currentRole === 'admin'
            ? 'Invalid Admin ID / Username or Password.'
            : 'Invalid Staff ID / Phone / Employee ID or Password.'
        );
      }
    } catch {
      setError('Login failed. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const rightPanelBg = isLight
    ? 'bg-white text-[#0F172A]'
    : 'bg-[#0B1120] text-[#F8FAFC]';
  const surfaceCard = isLight
    ? 'bg-[#F8FAFC] border-[#E2E8F0]'
    : 'bg-[#0F172A] border-[#1E293B]';
  const inputBg = isLight
    ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A] placeholder:text-[#94A3B8]'
    : 'bg-[#0F172A] border-[#334155] text-white placeholder:text-slate-500';
  const headingText = isLight ? 'text-[#0F172A]' : 'text-white';
  const mutedText = isLight ? 'text-[#475569]' : 'text-[#CBD5E1]';
  const subtleText = isLight ? 'text-[#64748B]' : 'text-[#94A3B8]';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row font-sans antialiased">
      {/* LEFT BRAND & SCHOOL CONTEXT PANEL (DEEP NAVY) */}
      <aside className="dark-panel lg:w-[44%] xl:w-[42%] bg-[#0B1528] text-white p-6 sm:p-10 lg:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
        {/* Top Back Link */}
        <div className="flex items-center justify-between gap-4">
          <Link
            to={selectedSchool?.schoolCode ? `/school/${selectedSchool.schoolCode}` : '/portal'}
            className="h-8 px-3 rounded border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>
              {selectedSchool?.schoolCode ? `Back to ${selectedSchool.schoolCode}` : 'Back to Portal'}
            </span>
          </Link>

          <span className="text-[11px] font-mono uppercase tracking-wider text-blue-400">
            {activeTab === 'admin' ? 'ADMINISTRATION' : 'STAFF & FACULTY'}
          </span>
        </div>

        {/* Center School Identity */}
        <div className="py-10 lg:py-0 space-y-6 max-w-md">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-lg bg-white p-1.5 flex items-center justify-center shrink-0">
              <img
                src={selectedSchool?.logoUrl || '/pssr-logo.png'}
                alt="School OS Logo"
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/pssr-logo.png';
                }}
              />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-400 block">
                {selectedSchool?.name
                  ? `${selectedSchool.name} (${selectedSchool.schoolCode})`
                  : 'School OS Platform'}
              </span>
              <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-2xl font-bold text-white leading-tight mt-0.5">
                {activeTab === 'admin'
                  ? 'Administrative Control Center'
                  : 'Classroom & Staff Workspace'}
              </h2>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            {activeTab === 'admin'
              ? 'Manage student admissions, daily attendance, fee ledgers, dual-copy A4 receipts, Bulk SMS announcements, and staff permissions.'
              : 'Mark daily classroom attendance, look up student records, and manage authorised school operations.'}
          </p>

          <div className="pt-4 border-t border-slate-800 space-y-2.5 text-xs text-slate-300">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Role-scoped session &amp; institution data isolation</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Real-time attendance &amp; fee ledger sync</span>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-4 border-t border-slate-800/80">
          <span>© 2026 PSSR Technologies</span>
          <Link to="/" className="text-slate-300 hover:text-white transition-colors">
            School OS Home →
          </Link>
        </div>
      </aside>

      {/* RIGHT AUTHENTICATION WORKSPACE */}
      <main className={`flex-1 flex flex-col justify-between p-6 sm:p-10 lg:p-12 transition-colors ${rightPanelBg}`}>
        {/* Top Utility Bar */}
        <div className="flex items-center justify-between gap-4">
          <div className={`text-xs font-medium ${subtleText}`}>
            Authorized School Sign In
          </div>
          <ThemeToggle compact className="!h-9 !w-9" />
        </div>

        {/* Centered Sign-In Form */}
        <div className="w-full max-w-md mx-auto py-10 space-y-6">
          <div className="space-y-1.5">
            <h1 className={`font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-bold tracking-tight ${headingText}`}>
              {activeTab === 'admin' ? 'School Administrator Sign In' : 'Teacher / Staff Sign In'}
            </h1>
            <p className={`text-sm ${mutedText}`}>
              {activeTab === 'admin'
                ? 'Enter your administrator credentials to continue.'
                : 'Enter your staff ID, email, or registered phone number.'}
            </p>
          </div>

          {/* Role Tab Switcher on generic /login route */}
          {!defaultRole &&
            !location.pathname.includes('/staff') &&
            !location.pathname.includes('/admin') && (
              <div className={`p-1 rounded-lg grid grid-cols-2 gap-1 border ${surfaceCard}`}>
                <button
                  type="button"
                  onClick={() => setActiveTab('admin')}
                  className={`flex items-center justify-center gap-2 py-2 rounded text-xs font-semibold transition-colors ${
                    activeTab === 'admin' ? 'bg-[#2563EB] text-white' : mutedText
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Portal</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('staff')}
                  className={`flex items-center justify-center gap-2 py-2 rounded text-xs font-semibold transition-colors ${
                    activeTab === 'staff' ? 'bg-[#2563EB] text-white' : mutedText
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Staff Portal</span>
                </button>
              </div>
            )}

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${mutedText}`}>
                {activeTab === 'admin' ? 'Admin ID / Username *' : 'Staff Phone / Email *'}
              </label>
              <div className="relative">
                <Mail className={`w-4 h-4 absolute left-3 top-3 ${subtleText}`} />
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    activeTab === 'admin'
                      ? 'admin@school.com or MHS01ADM'
                      : 'staff@school.com, MHS01TCR, or 9876543210'
                  }
                  className={`w-full h-10 border rounded pl-9 pr-3 text-xs focus:outline-none focus:border-[#2563EB] transition-colors ${inputBg}`}
                />
              </div>
            </div>

            <div>
              <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${mutedText}`}>
                Password *
              </label>
              <div className="relative">
                <Lock className={`w-4 h-4 absolute left-3 top-3 ${subtleText}`} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full h-10 border rounded pl-9 pr-9 text-xs focus:outline-none focus:border-[#2563EB] transition-colors ${inputBg}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute right-3 top-3 ${subtleText}`}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <Link to="/forgot-password" className="text-[#2563EB] hover:underline font-medium">
                Forgot password?
              </Link>
              <Link to="/portal" className={`hover:underline ${subtleText}`}>
                Switch School
              </Link>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 font-semibold text-sm rounded transition-colors flex items-center justify-center gap-2 mt-2 text-white bg-[#2563EB] hover:bg-[#1D4ED8]"
            >
              <span>
                {isLoading
                  ? 'Authenticating...'
                  : `Sign In to ${activeTab === 'admin' ? 'Admin' : 'Staff'} Portal`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        <div className={`text-[11px] text-center ${subtleText}`}>
          Licensed Product · Contact School Administrator for Account Access
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
