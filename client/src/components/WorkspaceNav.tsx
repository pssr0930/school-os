import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { School, PanelLeftClose, PanelLeftOpen, type LucideIcon } from 'lucide-react';

interface WorkspaceNavProps {
  items: { label: string; icon: LucideIcon; path: string }[];
  collapsed: boolean;
  toggle: () => void;
  role: 'Admin' | 'Staff';
}

const sections = (admin: boolean) => [
  { label: 'Overview', paths: admin ? ['dashboard'] : ['dashboard', 'fee-dashboard'] },
  { label: 'School', paths: ['students', 'attendance', 'staff', 'sms'] },
  { label: 'Finance', paths: admin ? ['fee-dashboard', 'structure', 'payments'] : ['structure', 'payments'] },
  { label: 'Account', paths: ['profile', 'settings'] },
];

export function SchoolBadge({ compact = false }: { compact?: boolean }) {
  const { school } = useAuth();
  const logo = school?.logoUrl || school?.logo_url;
  const name = school?.name || 'School portal';
  return (
    <div className="rail-school" title={name}>
      {logo ? <img src={logo} alt={compact ? name : ''} /> : <School aria-label={name} size={20} />}
      {!compact && <div>
        <strong>{name}</strong>
        {school?.schoolCode && <small>Code · {school.schoolCode}</small>}
      </div>}
    </div>
  );
}

export function VidyutMark() {
  return <div className="rail-mark">Powered by <img src="/vidyut-wordmark-white.png" alt="Vidyut" /></div>;
}

export function WorkspaceNav({ items, collapsed, toggle, role }: WorkspaceNavProps) {
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;
  return (
    <aside className={`workspace-rail flex flex-col ${role === 'Admin' ? 'admin-rail' : ''} ${collapsed ? 'is-compact' : ''}`}>
      <div className="rail-brand">
        <SchoolBadge compact={collapsed} />
      </div>
      <nav aria-label={`${role} navigation`}>
        {sections(role === 'Admin').map(({ label, paths }) => {
          const links = items.filter(item => paths.some(path => item.path.endsWith('/' + path)));
          if (!links.length) return null;
          return (
            <div key={label} className="rail-section">
              {!collapsed && <p>{label}</p>}
              {links.map(({ icon: Icon, label, path }) => (
                <NavLink className="rail-link" key={path} to={path} title={collapsed ? label : undefined} aria-label={label}>
                  <Icon size={18} strokeWidth={1.7} />
                  {!collapsed && <span>{label}</span>}
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>
      {!collapsed && <VidyutMark />}
      <button className="rail-toggle" onClick={toggle} title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'} aria-expanded={!collapsed}>
        <ToggleIcon size={18} />
        {!collapsed && (role === 'Admin' ? 'Collapse sidebar' : <>{role} Portal <small>v2.5</small></>)}
      </button>
    </aside>
  );
}
