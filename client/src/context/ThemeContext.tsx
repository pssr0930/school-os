import { inPreview } from '../demo/session';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { computeTenantPalette, type ComputedTenantPalette } from '../theme/tokens';

export type ThemeMode = 'dark' | 'light';

interface ThemeContextType {
  theme: ThemeMode;
  isLight: boolean;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  tenantAccentId: string;
  tenantPalette: ComputedTenantPalette;
  setTenantAccent: (presetIdOrHex: string, schoolId?: string) => void;
}

const THEME_STORAGE_KEY = 'school_os_theme';
const ACCENT_STORAGE_PREFIX = 'vidyut_tenant_accent_';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const getInitialTheme = (): ThemeMode => {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'dark';
};

const getActiveSchoolKey = (explicitSchoolId?: string): string => {
  if (explicitSchoolId) return `${ACCENT_STORAGE_PREFIX}${explicitSchoolId}`;
  try {
    const sid = localStorage.getItem('selected_school_id') || 'default';
    return `${ACCENT_STORAGE_PREFIX}${sid}`;
  } catch {
    return `${ACCENT_STORAGE_PREFIX}default`;
  }
};

const getInitialAccent = (): string => {
  if (inPreview) return 'default';
  try {
    const perSchool = localStorage.getItem(getActiveSchoolKey());
    if (perSchool) return perSchool;
    const globalFallback = localStorage.getItem(`${ACCENT_STORAGE_PREFIX}default`);
    if (globalFallback) return globalFallback;
  } catch {
    // Ignore storage access errors
  }
  return 'default';
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const [tenantAccentId, setTenantAccentId] = useState<string>(getInitialAccent);

  const tenantPalette = useMemo(
    () => computeTenantPalette(tenantAccentId, theme),
    [tenantAccentId, theme]
  );

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
    try {
      if (!inPreview) localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  useEffect(() => {
    const style = document.documentElement.style;
    style.setProperty('--tenant-accent', tenantPalette.accent);
    style.setProperty('--tenant-accent-hover', tenantPalette.hover);
    style.setProperty('--tenant-accent-soft', tenantPalette.soft);
    style.setProperty('--tenant-accent-ring', tenantPalette.ring);
    style.setProperty('--tenant-on-accent', tenantPalette.onAccent);
  }, [tenantPalette]);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
  };

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const setTenantAccent = (presetIdOrHex: string, schoolId?: string) => {
    setTenantAccentId(presetIdOrHex);
    if (inPreview) return;
    try {
      localStorage.setItem(getActiveSchoolKey(schoolId), presetIdOrHex);
      localStorage.setItem(`${ACCENT_STORAGE_PREFIX}default`, presetIdOrHex);
    } catch {
      // Ignore storage access errors
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isLight: theme === 'light',
        setTheme,
        toggleTheme,
        tenantAccentId,
        tenantPalette,
        setTenantAccent
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
};
