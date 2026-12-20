import { inPreview } from '../demo/session';
import { useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { SchoolBadge, VidyutMark, WorkspaceNav } from './WorkspaceNav';
import {
  CreditCard, GraduationCap, LayoutDashboard, Menu,
  MessageSquare, PieChart, Receipt, Settings, UserCheck, Users, X,
} from 'lucide-react';

const items = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Students', path: '/admin/students', icon: GraduationCap },
  { label: 'Attendance', path: '/admin/attendance', icon: UserCheck },
  { label: 'Staff', path: '/admin/staff', icon: Users },
  { label: 'Messages', path: '/admin/sms', icon: MessageSquare },
  { label: 'Fee overview', path: '/admin/fee-dashboard', icon: PieChart },
  { label: 'Payments', path: '/admin/payments', icon: Receipt },
  { label: 'Fee structure', path: '/admin/fees/structure', icon: CreditCard },
  { label: 'School settings', path: '/admin/settings', icon: Settings },
];

export function AdminMenu() {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button aria-label="Open navigation" aria-haspopup="dialog" className="p-2"
        onClick={() => dialog.current?.showModal()}>
        <Menu size={20} />
      </button>
      <dialog ref={dialog} aria-label="School navigation" className="admin-menu"
        onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <nav className="p-3" aria-label="Admin navigation">
          <div className="flex items-center justify-between pl-3 mb-2">
            <SchoolBadge />
            <button className="p-3" onClick={() => dialog.current?.close()} aria-label="Close navigation">
              <X size={18} />
            </button>
          </div>
          {items.map(({ label, path, icon: Icon }) => (
            <NavLink key={path} to={path} onClick={() => dialog.current?.close()} className="rail-link">
              <Icon size={18} />{label}
            </NavLink>
          ))}
          <VidyutMark />
        </nav>
      </dialog>
    </>
  );
}

export function AdminSidebar() {
  const [collapsed, setCollapsed] = useState(() =>
    !inPreview && localStorage.getItem('admin_sidebar_collapsed') === 'true');

  function toggle() {
    if (!inPreview) localStorage.setItem('admin_sidebar_collapsed', String(!collapsed));
    setCollapsed(!collapsed);
  }

  return <WorkspaceNav role="Admin" items={items} collapsed={collapsed} toggle={toggle} />;
}

export default AdminSidebar;
