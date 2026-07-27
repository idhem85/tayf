import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type ThemeMode = 'dark' | 'light';
export type ColorFormat = 'hex' | 'rgb' | 'hsl';
export type ColorBlindness = 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';

export interface Settings {
  theme: ThemeMode;
  format: ColorFormat;
  paletteSize: number;
  reducedMotion: boolean;
  colorBlindness: ColorBlindness;
  isPro: boolean;
}

const DEFAULTS: Settings = {
  theme: 'dark',
  format: 'hex',
  paletteSize: 5,
  reducedMotion: false,
  colorBlindness: 'none',
  isPro: false,
};

interface SettingsContextValue extends Settings {
  setTheme: (t: ThemeMode) => void;
  setFormat: (f: ColorFormat) => void;
  setPaletteSize: (n: number) => void;
  setReducedMotion: (v: boolean) => void;
  setColorBlindness: (c: ColorBlindness) => void;
  unlockPro: () => void;
  resetPro: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);
const STORAGE_KEY = 'tayf:settings';

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);

  // Load
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setSettings({ ...DEFAULTS, ...JSON.parse(raw) });
    } catch { /* ignore */ }
  }, []);

  // Persist
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch { /* ignore */ }
  }, [settings]);

  // Apply theme + reduced-motion as document attributes
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.classList.toggle('dark', settings.theme === 'dark');
    root.classList.toggle('light', settings.theme === 'light');
    root.dataset.reducedMotion = settings.reducedMotion ? 'true' : 'false';
    root.dataset.cvd = settings.colorBlindness;

    // Sync PWA theme-color with current theme
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
      themeColor.setAttribute(
        'content',
        settings.theme === 'dark' ? '#0D1117' : '#F5F5FA'
      );
    }
  }, [settings.theme, settings.reducedMotion, settings.colorBlindness]);

  // Also update theme-color on visibility change (iOS Safari quirk)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handler = () => {
      const themeColor = document.querySelector('meta[name="theme-color"]');
      if (themeColor) {
        themeColor.setAttribute(
          'content',
          settings.theme === 'dark' ? '#0D1117' : '#F5F5FA'
        );
      }
    };
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, [settings.theme]);

  const value = useMemo<SettingsContextValue>(() => ({
    ...settings,
    setTheme: t => setSettings(s => ({ ...s, theme: t })),
    setFormat: f => setSettings(s => ({ ...s, format: f })),
    setPaletteSize: n => setSettings(s => ({ ...s, paletteSize: Math.max(3, Math.min(8, n)) })),
    setReducedMotion: v => setSettings(s => ({ ...s, reducedMotion: v })),
    setColorBlindness: c => setSettings(s => ({ ...s, colorBlindness: c })),
    unlockPro: () => setSettings(s => ({ ...s, isPro: true })),
    resetPro: () => setSettings(s => ({ ...s, isPro: false })),
  }), [settings]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}

// Simulate color-blindness on a hex color (Brettel / Machado-style approximations)
export function simulateCvd(hex: string, cvd: ColorBlindness): string {
  if (cvd === 'none') return hex;
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const n = parseInt(full, 16);
  let r = ((n >> 16) & 255) / 255;
  let g = ((n >> 8) & 255) / 255;
  let b = (n & 255) / 255;

  // Simple LMS-based confusion approximations
  const matrices: Record<Exclude<ColorBlindness, 'none'>, number[]> = {
    protanopia:   [0.567, 0.433, 0.0,   0.558, 0.442, 0.0,   0.0,   0.242, 0.758],
    deuteranopia: [0.625, 0.375, 0.0,   0.7,   0.3,   0.0,   0.0,   0.3,   0.7],
    tritanopia:   [0.95,  0.05,  0.0,   0.0,   0.433, 0.567, 0.0,   0.475, 0.525],
  };
  const m = matrices[cvd];
  const nr = m[0]*r + m[1]*g + m[2]*b;
  const ng = m[3]*r + m[4]*g + m[5]*b;
  const nb = m[6]*r + m[7]*g + m[8]*b;
  const to255 = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)));
  return '#' + [to255(nr), to255(ng), to255(nb)].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
}
