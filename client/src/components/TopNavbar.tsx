import { inPreview } from '../demo/session';
import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, ChevronRight, ShieldCheck, ArrowLeft } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';

export const TopNavbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isAgentSession = !inPreview &&
    Boolean(localStorage.getItem('agent_token')) &&
    Boolean(localStorage.getItem('agent_impersonating_school'));

  const handleLogout = () => {
    logout();
    if (!inPreview) navigate('/login', { replace: true });
  };

  const { pathname, search } = useLocation();
  const [, portal, section, subpage] = pathname.split('/');
  const names: Record<string, string> = {
    dashboard: 'Dashboard', students: 'Students', attendance: 'Attendance', staff: 'Staff',
    sms: 'Messages', 'fee-dashboard': 'Fee overview', payments: 'Payments', fees: 'Fee structure',
    settings: 'School settings', profile: 'My profile'
  };
  const current = section === 'payments' && /[?&](record=1|studentId=)/.test(search)
    ? 'Record payment'
    : subpage === 'new' ? (section === 'staff' ? 'Add staff member' : 'Add student') : names[section];

  return (
    <header className="workspace-top h-14 shrink-0 bg-[#1F2937] border-b border-[#303B4D] px-6 flex items-center justify-between sticky top-0 z-30 text-[#F3F4F6]">
      <nav className="workspace-path" aria-label="Breadcrumb">
        <Link to={`/${portal}/dashboard`}>{portal === 'admin' ? 'Admin' : 'Staff'} portal</Link>
        {current && <><ChevronRight size={14} /><span aria-current="page">{current}</span></>}
      </nav>
      <div className="flex items-center gap-3 sm:gap-4">
        {isAgentSession && (
          <button
            type="button"
            onClick={() => navigate('/agent/dashboard')}
            className="h-7 px-2.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-medium inline-flex items-center gap-1 transition-colors"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Agent Portal</span>
          </button>
        )}

        <ThemeToggle compact />

        {user?.role !== 'admin' && <span className="text-xs px-2.5 py-0.5 rounded-md font-medium capitalize bg-[#111827] text-slate-300 border border-[#303B4D] flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
          {user?.role || 'admin'}
        </span>}

        <div className="h-5 w-px bg-[#303B4D]" />

        <div className="flex items-center gap-3">
          <span className="account-initial" aria-hidden="true">{(user?.fullName || 'School Admin').trim().charAt(0)}</span>
          <div className="account-label hidden xl:block">
            <p className="text-xs font-medium text-[#F3F4F6] leading-none">{user?.fullName || 'School Admin'}</p>
            <p className="text-[11px] text-[#9CA3AF] mt-0.5">{user?.email}</p>
          </div>
          {!inPreview && <button
            onClick={handleLogout}
            title="Logout"
            className="p-1.5 text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-[#111827] rounded-md transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>}
        </div>
      </div>
    </header>
  );
};

export default TopNavbar;
