import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { ShieldCheck, UserCheck, ArrowRight, Lock, Mail, Eye, EyeOff, ArrowLeft } from 'lucide-react';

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

  const bgPage = isLight ? 'bg-[#F8FAFC] text-[#0F172A]' : 'bg-[#0B1120] text-[#F8FAFC]';
  const cardBg = isLight ? 'bg-white border-[#E2E8F0]' : 'bg-[#0F172A] border-[#334155]';
  const inputBg = isLight
    ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A] placeholder:text-[#8B949E]'
    : 'bg-[#0B1120] border-[#334155] text-[#F8FAFC] placeholder:text-slate-500';
  const headingText = isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]';
  const mutedText = isLight ? 'text-[#475569]' : 'text-[#CBD5E1]';
  const subtleText = isLight ? 'text-[#64748B]' : 'text-[#94A3B8]';
  const accentText = isLight ? 'text-[#2563EB]' : 'text-[#60A5FA]';

  return (
    <div className={`min-h-screen flex flex-col justify-center items-center p-5 sm:p-6 font-sans antialiased transition-colors ${bgPage}`}>
      {/* Top Continuity Bar */}
      <div className="w-full max-w-md flex justify-between items-center mb-6">
        <Link
          to={selectedSchool?.schoolCode ? `/school/${selectedSchool.schoolCode}` : '/portal'}
          className={`inline-flex items-center gap-2 px-3 h-9 rounded border text-xs font-medium transition-colors ${cardBg} hover:border-[#2563EB]`}
        >
          <ArrowLeft className={`w-3.5 h-3.5 ${accentText}`} />
          <span>{selectedSchool?.schoolCode ? `Back to ${selectedSchool.schoolCode}` : 'Back to Portal'}</span>
        </Link>
        <ThemeToggle compact className="!h-9 !w-9" />
      </div>

      <div className="w-full max-w-md">
        {/* Header Logo & Title */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center p-2 rounded-lg bg-white border border-[#E2E8F0] mb-3">
            <img
              src={selectedSchool?.logoUrl || '/pssr-logo.png'}
              alt="School OS Logo"
              className="w-10 h-10 object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/pssr-logo.png';
              }}
            />
          </div>
          {selectedSchool?.name && (
            <p className={`text-xs font-semibold uppercase tracking-wider mb-1 ${accentText}`}>
              {selectedSchool.name} ({selectedSchool.schoolCode})
            </p>
          )}
          <h1
            className={`font-['Plus_Jakarta_Sans',sans-serif] text-2xl font-bold tracking-tight ${headingText}`}
          >
            {activeTab === 'admin' ? 'School Administrator Sign In' : 'Teacher / Staff Sign In'}
          </h1>
          <p className={`text-xs mt-1 ${subtleText}`}>
            {activeTab === 'admin'
              ? 'School Management & Administrative Controls'
              : 'School OS Classroom Operations & Staff Register'}
          </p>
        </div>

        {/* Tab Switcher on generic /login route */}
        {!defaultRole &&
          !location.pathname.includes('/staff') &&
          !location.pathname.includes('/admin') && (
            <div className={`p-1 rounded-lg mb-5 grid grid-cols-2 gap-1 border ${cardBg}`}>
              <button
                type="button"
                onClick={() => setActiveTab('admin')}
                className={`flex items-center justify-center gap-2 py-2 rounded text-xs font-semibold transition-colors ${
                  activeTab === 'admin'
                    ? 'bg-[#2563EB] text-white'
                    : mutedText
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Portal</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('staff')}
                className={`flex items-center justify-center gap-2 py-2 rounded text-xs font-semibold transition-colors ${
                  activeTab === 'staff'
                    ? 'bg-[#2563EB] text-white'
                    : mutedText
                }`}
              >
                <UserCheck className="w-4 h-4" />
                <span>Staff Portal</span>
              </button>
            </div>
          )}

        {/* Form Card */}
        <div className={`border p-6 sm:p-8 rounded-lg shadow-xs ${cardBg}`}>
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded text-center mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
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
              <label className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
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
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <Link to="/forgot-password" className={`hover:underline font-medium ${accentText}`}>
                Forgot password?
              </Link>
              <Link to="/" className={`hover:underline ${subtleText}`}>
                Home
              </Link>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-10 font-semibold text-xs rounded transition-colors flex items-center justify-center gap-2 mt-2 text-white bg-[#2563EB] hover:bg-[#1D4ED8]"
            >
              <span>
                {isLoading
                  ? 'Authenticating...'
                  : `Sign In to ${activeTab === 'admin' ? 'Admin' : 'Staff'} Portal`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div
            className={`text-center text-[11px] border-t pt-4 mt-6 ${
              isLight ? 'border-[#E2E8F0]' : 'border-[#334155]'
            } ${subtleText}`}
          >
            Licensed Product • Contact Administrator for Account Access
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
