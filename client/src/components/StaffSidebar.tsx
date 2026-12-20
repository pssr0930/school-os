import React, { useState } from 'react';
import { WorkspaceNav } from './WorkspaceNav';
import { 
  LayoutDashboard, 
  PieChart,
  GraduationCap, 
  UserCheck, 
  User, 
  CreditCard, 
  Receipt, 
  MessageSquare
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const StaffSidebar: React.FC = () => {
  const { hasPermission } = useAuth();

  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('staff_sidebar_collapsed') === 'true';
  });

  const toggleCollapse = () => {
    setIsCollapsed(prev => {
      const next = !prev;
      localStorage.setItem('staff_sidebar_collapsed', String(next));
      return next;
    });
  };

  const navItems = [
    { label: 'Staff Dashboard', path: '/staff/dashboard', icon: LayoutDashboard, perm: null },
    { label: 'Fee Dashboard', path: '/staff/fee-dashboard', icon: PieChart, perm: 'fees.view' },
    { label: 'Students List', path: '/staff/students', icon: GraduationCap, perm: 'students.view' },
    { label: 'Mark Attendance', path: '/staff/attendance', icon: UserCheck, perm: 'attendance.mark' },
    { label: 'Fee Structures', path: '/staff/fees/structure', icon: CreditCard, perm: 'fees.view' },
    { label: 'Record Payments', path: '/staff/payments', icon: Receipt, perm: 'payments.record' },
    { label: 'SMS & Broadcast', path: '/staff/sms', icon: MessageSquare, perm: 'sms.send' },
    { label: 'My Profile', path: '/staff/profile', icon: User, perm: null },
  ];

  return (
    <WorkspaceNav
      role="Staff"
      items={navItems.filter(item => !item.perm || hasPermission(item.perm))}
      collapsed={isCollapsed}
      toggle={toggleCollapse}
    />
  );
};
