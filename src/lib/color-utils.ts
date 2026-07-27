// Pure color utility functions - no API dependency for core conversions

export interface RGB { r: number; g: number; b: number }
export interface HSL { h: number; s: number; l: number }
export interface CMYK { c: number; m: number; y: number; k: number }

export interface ColorInfo {
  hex: string;
  rgb: RGB;
  hsl: HSL;
  cmyk: CMYK;
  name?: string;
}

export type SchemeMode = 'analogous' | 'complement' | 'triad' | 'monochrome' | 'split-complement';

// --- Conversions ---

export function hexToRgb(hex: string): RGB {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
}

export function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  h /= 360; s /= 100; l /= 100;
  if (s === 0) { const v = Math.round(l * 255); return { r: v, g: v, b: v }; }
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1; if (t > 1) t -= 1;
    if (t < 1/6) return p + (q - p) * 6 * t;
    if (t < 1/2) return q;
    if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: Math.round(hue2rgb(p, q, h + 1/3) * 255),
    g: Math.round(hue2rgb(p, q, h) * 255),
    b: Math.round(hue2rgb(p, q, h - 1/3) * 255),
  };
}

export function rgbToCmyk(r: number, g: number, b: number): CMYK {
  r /= 255; g /= 255; b /= 255;
  const k = 1 - Math.max(r, g, b);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  return {
    c: Math.round(((1 - r - k) / (1 - k)) * 100),
    m: Math.round(((1 - g - k) / (1 - k)) * 100),
    y: Math.round(((1 - b - k) / (1 - k)) * 100),
    k: Math.round(k * 100),
  };
}

export function parseColorInput(input: string): string | null {
  const trimmed = input.trim();
  // HEX
  if (/^#?[0-9a-fA-F]{3,6}$/.test(trimmed)) {
    const hex = trimmed.startsWith('#') ? trimmed : '#' + trimmed;
    return hex.length === 4
      ? '#' + hex[1]+hex[1]+hex[2]+hex[2]+hex[3]+hex[3]
      : hex;
  }
  // rgb(r, g, b)
  const rgbMatch = trimmed.match(/^rgb\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i);
  if (rgbMatch) return rgbToHex(+rgbMatch[1], +rgbMatch[2], +rgbMatch[3]);
  // hsl(h, s%, l%)
  const hslMatch = trimmed.match(/^hsl\s*\(\s*(\d+)\s*,\s*(\d+)%?\s*,\s*(\d+)%?\s*\)$/i);
  if (hslMatch) {
    const { r, g, b } = hslToRgb(+hslMatch[1], +hslMatch[2], +hslMatch[3]);
    return rgbToHex(r, g, b);
  }
  return null;
}

export function getColorInfo(hex: string): ColorInfo {
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);
  return { hex: hex.toUpperCase(), rgb, hsl, cmyk };
}

// --- Palette generation (local, no API needed) ---

export function generateScheme(hex: string, mode: SchemeMode, count = 5): string[] {
  const { hsl } = getColorInfo(hex);
  const colors: string[] = [];

  switch (mode) {
    case 'analogous':
      for (let i = 0; i < count; i++) {
        const offset = (i - Math.floor(count / 2)) * 30;
        const { r, g, b } = hslToRgb((hsl.h + offset + 360) % 360, hsl.s, hsl.l);
        colors.push(rgbToHex(r, g, b));
      }
      break;
    case 'complement':
      colors.push(hex);
      for (let i = 1; i < count; i++) {
        const ratio = i / (count - 1);
        const h = (hsl.h + 180 * ratio) % 360;
        const { r, g, b } = hslToRgb(h, hsl.s, hsl.l);
        colors.push(rgbToHex(r, g, b));
      }
      break;
    case 'triad': {
      const angles = [0, 120, 240];
      for (let i = 0; i < count; i++) {
        const baseAngle = angles[i % 3];
        const variation = Math.floor(i / 3) * 15;
        const { r, g, b } = hslToRgb((hsl.h + baseAngle + variation) % 360, hsl.s, hsl.l);
        colors.push(rgbToHex(r, g, b));
      }
      break;
    }
    case 'monochrome':
      for (let i = 0; i < count; i++) {
        const l = Math.max(10, Math.min(90, 20 + (i * 60) / (count - 1)));
        const { r, g, b } = hslToRgb(hsl.h, hsl.s, l);
        colors.push(rgbToHex(r, g, b));
      }
      break;
    case 'split-complement': {
      const angles = [0, 150, 210];
      for (let i = 0; i < count; i++) {
        const baseAngle = angles[i % 3];
        const variation = Math.floor(i / 3) * 10;
        const { r, g, b } = hslToRgb((hsl.h + baseAngle + variation) % 360, hsl.s, hsl.l);
        colors.push(rgbToHex(r, g, b));
      }
      break;
    }
  }
  return colors.slice(0, count);
}

// --- Contrast / WCAG ---

function luminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map(v => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function contrastRatio(hex1: string, hex2: string): number {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  const l1 = luminance(rgb1.r, rgb1.g, rgb1.b);
  const l2 = luminance(rgb2.r, rgb2.g, rgb2.b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getWcagRating(ratio: number): { aa: boolean; aaa: boolean; aaLarge: boolean; aaaLarge: boolean } {
  return {
    aa: ratio >= 4.5,
    aaa: ratio >= 7,
    aaLarge: ratio >= 3,
    aaaLarge: ratio >= 4.5,
  };
}

// --- Trending palettes ---

export const trendingPalettes = [
  { name: 'Ocean Breeze', colors: ['#0D1B2A', '#1B2838', '#2A4858', '#3D8B8B', '#5CBDB9'] },
  { name: 'Sunset Glow', colors: ['#2D1B69', '#8B3A62', '#E85D4A', '#F2994A', '#F2C94C'] },
  { name: 'Forest Mist', colors: ['#1A3C34', '#2D6A4F', '#40916C', '#74C69D', '#B7E4C7'] },
  { name: 'Neon Tokyo', colors: ['#0A0A0F', '#1A1A2E', '#E94560', '#533483', '#0F3460'] },
  { name: 'Warm Sand', colors: ['#3D2C2E', '#7B4B3A', '#C4956A', '#E8C39E', '#F5E6D3'] },
  { name: 'Arctic Dawn', colors: ['#1B1B3A', '#2E4057', '#048A81', '#54C6EB', '#8EE3EF'] },
  { name: 'Berry Crush', colors: ['#2D0A31', '#6B1D5E', '#C02F87', '#F07DAB', '#FFB5CC'] },
  { name: 'Moss Garden', colors: ['#1E2019', '#3C4A2E', '#6B8F4E', '#A5C882', '#D4E8B8'] },
];

// --- Export ---

export function exportPaletteCSS(colors: string[]): string {
  return `:root {\n${colors.map((c, i) => `  --palette-${i + 1}: ${c};`).join('\n')}\n}`;
}

export function exportPaletteTailwind(colors: string[]): string {
  const obj: Record<string, string> = {};
  colors.forEach((c, i) => { obj[`palette-${i + 1}`] = c; });
  return `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: ${JSON.stringify(obj, null, 8).replace(/^/gm, '      ').trim()}\n    }\n  }\n}`;
}

export function exportPaletteJSON(colors: string[]): string {
  return JSON.stringify(colors.map((hex, i) => ({
    index: i + 1,
    ...getColorInfo(hex),
  })), null, 2);
}
