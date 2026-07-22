import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const ThemeContext = createContext(undefined);

/**
 * Resolves the stored theme or falls back to system preference.
 * Values: 'light' | 'dark' | 'system'
 */
function getStoredTheme() {
  if (typeof window === 'undefined') return 'system';
  const stored = localStorage.getItem('edtech-theme');
  if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
  return 'system';
}

/**
 * Given a preference ('light' | 'dark' | 'system'), returns the actual resolved color scheme.
 */
function resolveTheme(preference) {
  if (typeof window === 'undefined') return 'light';
  if (preference === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return preference;
}

function applyThemeToDOM(resolved) {
  const root = document.documentElement;
  if (resolved === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function ThemeProvider({ children }) {
  // 'light' | 'dark' | 'system' — the user's *preference*
  const [preference, setPreference] = useState(getStoredTheme);
  // 'light' | 'dark' — the *resolved* actual theme applied
  const [resolvedTheme, setResolved] = useState(() => resolveTheme(getStoredTheme()));

  // Sync preference changes → resolved theme + DOM + localStorage
  useEffect(() => {
    const resolved = resolveTheme(preference);
    setResolved(resolved);
    applyThemeToDOM(resolved);
    localStorage.setItem('edtech-theme', preference);
  }, [preference]);

  // Listen for OS-level system preference changes when preference is 'system'
  useEffect(() => {
    if (preference !== 'system') return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => {
      const resolved = e.matches ? 'dark' : 'light';
      setResolved(resolved);
      applyThemeToDOM(resolved);
    };
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [preference]);

  /**
   * Toggle between light ↔ dark (cycles: current → opposite).
   * Ignores 'system' — always sets an explicit preference.
   */
  const toggleTheme = useCallback(() => {
    setPreference((prev) => {
      const resolved = resolveTheme(prev);
      return resolved === 'dark' ? 'light' : 'dark';
    });
  }, []);

  /** Set an explicit theme: 'light' | 'dark' | 'system' */
  const setTheme = useCallback((value) => {
    setPreference(value);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme: preference, resolvedTheme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * Hook to consume the theme context.
 * Returns { theme, resolvedTheme, toggleTheme, setTheme }
 *   - theme: 'light' | 'dark' | 'system' (user preference)
 *   - resolvedTheme: 'light' | 'dark' (actual applied theme)
 *   - toggleTheme: toggle between light ↔ dark
 *   - setTheme: set to 'light' | 'dark' | 'system'
 */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
