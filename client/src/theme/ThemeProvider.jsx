import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'theme-prefs';

export const ACCENTS = [
  { id: 'blue', label: 'Синий', swatch: 'oklch(0.55 0.19 255)' },
  { id: 'emerald', label: 'Изумрудный', swatch: 'oklch(0.55 0.13 160)' },
  { id: 'violet', label: 'Фиолетовый', swatch: 'oklch(0.55 0.2 295)' },
  { id: 'amber', label: 'Янтарный', swatch: 'oklch(0.6 0.16 55)' },
  { id: 'rose', label: 'Розовый', swatch: 'oklch(0.58 0.19 10)' },
];

export const MODES = [
  { id: 'light', label: 'Светлая' },
  { id: 'dark', label: 'Тёмная' },
  { id: 'system', label: 'Как в системе' },
];

const ThemeContext = createContext(null);

function readPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return { mode: p.mode || 'system', accent: p.accent || 'blue' };
  } catch {
    return { mode: 'system', accent: 'blue' };
  }
}

const media = () => window.matchMedia('(prefers-color-scheme: dark)');

export function ThemeProvider({ children }) {
  const [prefs, setPrefs] = useState(readPrefs);
  const [systemDark, setSystemDark] = useState(() => media().matches);

  useEffect(() => {
    const mq = media();
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolved = prefs.mode === 'system' ? (systemDark ? 'dark' : 'light') : prefs.mode;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('theme-transition');
    root.dataset.theme = resolved;
    root.dataset.accent = prefs.accent;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    const t = setTimeout(() => root.classList.remove('theme-transition'), 250);
    return () => clearTimeout(t);
  }, [resolved, prefs]);

  const setMode = useCallback((mode) => setPrefs((p) => ({ ...p, mode })), []);
  const setAccent = useCallback((accent) => setPrefs((p) => ({ ...p, accent })), []);

  const value = useMemo(
    () => ({ ...prefs, resolved, setMode, setAccent }),
    [prefs, resolved, setMode, setAccent],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
