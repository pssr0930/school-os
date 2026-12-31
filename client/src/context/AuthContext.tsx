import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { currentPortal, forgetSession, rememberedPortal, saveSession, sessionHeaders, tokenKey } from '../services/session';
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
  login: (email: string, password: string, remember?: boolean) => Promise<'admin' | 'staff' | 'agent' | false>;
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

  const navigate = useNavigate();
  useEffect(() => {
    const onLogin = window.location.pathname.endsWith('/login');
    const portal = onLogin ? rememberedPortal() : currentPortal();
    if (!portal || !localStorage.getItem(tokenKey(portal))) {
      setIsLoading(false);
      return;
    }
    let active = true;
    async function restore() {
      if (!portal) return;
      try {
        await prepareLogin();
        if (!active) return;
        const { data } = await api.get(portal === 'agent' ? '/agent/me' : '/auth/me', {
          headers: sessionHeaders(portal), timeout: 30000
        });
        if (!active || !data.success) return;
        if (portal !== 'agent') {
          const expected = portal === 'admin' ? ['admin'] : ['teacher', 'staff'];
          if (!expected.includes(data.user?.role)) {
            forgetSession(portal);
            return;
          }
          setUser(data.user);
          setSchool(data.school);
        }
        if (onLogin) navigate('/' + portal + '/dashboard', { replace: true });
      } catch (err: any) {
        if (active && err.response?.status === 401) forgetSession(portal);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void restore();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    function syncLogout(event: StorageEvent) {
      const portal = currentPortal();
      if (portal && event.key === tokenKey(portal) && !event.newValue) window.location.replace('/login');
    }
    window.addEventListener('storage', syncLogout);
    return () => window.removeEventListener('storage', syncLogout);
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

  const login: AuthContextType['login'] = async (email, password, remember = false) => {
    await prepareLogin();
    const { data } = await api.post('/auth/login', { email: email.trim(), password, remember }, { timeout: 30000 });
    if (!data.success || (!data.token && !data.remembered)) return false;
    if (data.agent?.role === 'agent') {
      saveSession('agent', data.token, data.remembered);
      localStorage.setItem('agent_data', JSON.stringify(data.agent));
      setUser(null);
      setSchool(null);
      return 'agent';
    }
    const role = data.user?.role;
    if (!['admin', 'teacher', 'staff'].includes(role) || !data.school) return false;
    const portal = role === 'admin' ? 'admin' : 'staff';
    saveSession(portal, data.token, data.remembered);
    if (portal === 'admin') localStorage.removeItem('agent_impersonating_school');
    setUser(data.user);
    setSchool(data.school);
    return portal;
  };

  const logout = () => {
    const portal = currentPortal();
    if (portal) {
      forgetSession(portal);
      void fetch('/api/auth/logout', {
        method: 'POST', headers: { 'X-Vidyut-Portal': portal }, keepalive: true
      }).catch(() => {});
    }
    localStorage.removeItem('school_os_token');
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
