import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { prepareLogin } from '../services/loginReady';

export interface UserProfile {
  userId: string;
  fullName: string;
  email: string;
  schoolId: string;
  role: 'admin' | 'teacher' | 'staff';
  permissions: string[];
}

export interface SchoolData {
  id: string;
  name: string;
  schoolCode: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  phone: string;
  email: string;
  website?: string;
  defaultCurrency: string;
  attendanceCutoffTime: string;
  attendanceSmsEnabled: boolean;
  logoUrl?: string;
  logo_url?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  school: SchoolData | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<'admin' | 'staff' | 'agent' | false>;
  logout: () => void;
  hasPermission: (perm: string) => boolean;
  refreshSession: () => Promise<void>;
  updateSchoolData: (updatedSchool: Partial<SchoolData>) => void;
  enterSchoolAsAgent: (token: string, agentUser: UserProfile, targetSchool: SchoolData) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [school, setSchool] = useState<SchoolData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchSession = async () => {
    const path = window.location.pathname;
    const isStaffRoute = path.startsWith('/staff');
    const isAdminRoute = path.startsWith('/admin');

    let activeToken: string | null = null;
    if (isStaffRoute) {
      activeToken = localStorage.getItem('school_os_staff_token');
    } else if (isAdminRoute) {
      activeToken = localStorage.getItem('school_os_admin_token');
    } else {
      activeToken = localStorage.getItem('school_os_admin_token') || localStorage.getItem('school_os_staff_token') || localStorage.getItem('school_os_token');
    }

    if (!activeToken) {
      setUser(null);
      setSchool(null);
      setIsLoading(false);
      return;
    }

    try {
      const res = await api.get('/auth/me');
      if (res.data.success) {
        const fetchedUser = res.data.user;
        if (isAdminRoute && fetchedUser.role !== 'admin') {
          setUser(null);
        } else if (isStaffRoute && fetchedUser.role !== 'staff' && fetchedUser.role !== 'teacher') {
          setUser(null);
        } else {
          setUser(fetchedUser);
          setSchool(res.data.school);
        }
      }
    } catch (err) {
      console.warn('Failed to load session from token', err);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (window.location.pathname === '/login' || window.location.pathname.endsWith('/login')) {
      setIsLoading(false);
      return;
    }
    fetchSession();
  }, []);

  const refreshSession = async (): Promise<void> => {
    try {
      const res = await api.get('/auth/me');
      if (res.data.success) {
        setUser(res.data.user);
        setSchool(res.data.school);
      }
    } catch (err) {
      console.warn('Failed to refresh session', err);
    }
  };

  const updateSchoolData = (updatedSchool: Partial<SchoolData>) => {
    setSchool(prev => prev ? ({ ...prev, ...updatedSchool }) : (updatedSchool as SchoolData));
  };

  const enterSchoolAsAgent = (token: string, agentUser: UserProfile, targetSchool: SchoolData) => {
    localStorage.setItem('school_os_admin_token', token);
    localStorage.setItem('agent_impersonating_school', targetSchool.id);
    localStorage.setItem('selected_school_code', targetSchool.schoolCode || '');
    localStorage.setItem('selected_school_data', JSON.stringify(targetSchool));
    setUser(agentUser);
    setSchool(targetSchool);
  };

  const login: AuthContextType['login'] = async (email, password) => {
    await prepareLogin();
    const { data } = await api.post('/auth/login', { email: email.trim(), password }, { timeout: 30000 });
    if (!data.success || !data.token) return false;
    if (data.agent?.role === 'agent') {
      localStorage.setItem('agent_token', data.token);
      localStorage.setItem('agent_data', JSON.stringify(data.agent));
      setUser(null);
      setSchool(null);
      return 'agent';
    }
    const role = data.user?.role;
    if (!['admin', 'teacher', 'staff'].includes(role) || !data.school) return false;
    const portal = role === 'admin' ? 'admin' : 'staff';
    localStorage.setItem('school_os_' + portal + '_token', data.token);
    if (portal === 'admin') localStorage.removeItem('agent_impersonating_school');
    setUser(data.user);
    setSchool(data.school);
    return portal;
  };

  const logout = (targetRole?: 'admin' | 'staff') => {
    const path = window.location.pathname;
    if (targetRole === 'staff' || path.startsWith('/staff')) {
      localStorage.removeItem('school_os_staff_token');
    } else if (targetRole === 'admin' || path.startsWith('/admin')) {
      localStorage.removeItem('school_os_admin_token');
      localStorage.removeItem('agent_impersonating_school');
    } else {
      localStorage.removeItem('school_os_admin_token');
      localStorage.removeItem('school_os_staff_token');
      localStorage.removeItem('school_os_token');
      localStorage.removeItem('agent_impersonating_school');
    }
    setUser(null);
    setSchool(null);
  };

  const hasPermission = (perm: string): boolean => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    return user.permissions.includes(perm);
  };

  return (
    <AuthContext.Provider value={{ user, school, isLoading, login, logout, hasPermission, refreshSession, updateSchoolData, enterSchoolAsAgent }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
