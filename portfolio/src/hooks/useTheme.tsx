'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { SITE_CONFIG } from '@/config/site.config';
import type { ThemeMode } from '@/config/theme.config';

interface ThemeContextValue {
  theme: ThemeMode;
  mounted: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  followsSiteDefault: boolean;
  followSiteDefault: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readThemePreference(): ThemeMode | null {
  try {
    const stored = window.localStorage.getItem(SITE_CONFIG.themeStorageKey);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function ThemeProvider({
  children,
  defaultTheme = SITE_CONFIG.defaultTheme,
}: {
  children: ReactNode;
  defaultTheme?: ThemeMode;
}) {
  const [preference, setPreference] = useState<ThemeMode | null>(null);
  const [mounted, setMounted] = useState(false);
  const theme = preference ?? defaultTheme;

  useEffect(() => {
    setPreference(readThemePreference());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [defaultTheme, theme, mounted]);

  const setTheme = useCallback((next: ThemeMode) => {
    setPreference(next);
    try {
      window.localStorage.setItem(SITE_CONFIG.themeStorageKey, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const followSiteDefault = useCallback(() => {
    setPreference(null);
    try {
      window.localStorage.removeItem(SITE_CONFIG.themeStorageKey);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [setTheme, theme]);

  return (
    <ThemeContext.Provider value={{ theme, mounted, setTheme, toggleTheme, followsSiteDefault: preference === null, followSiteDefault }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
