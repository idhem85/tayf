import type { SchemeMode } from '@/lib/color-utils';

/**
 * Palette state that can be serialized to URL params.
 */
export interface PaletteState {
  hex: string;
  scheme: SchemeMode;
  colors: string[];
}

const PARAM_HEX = 'h';
const PARAM_SCHEME = 's';
const PARAM_COLORS = 'c';

/**
 * Encode palette state into URLSearchParams.
 */
export function encodePaletteToParams(state: PaletteState): URLSearchParams {
  const params = new URLSearchParams();
  params.set(PARAM_HEX, state.hex);
  params.set(PARAM_SCHEME, state.scheme);
  if (state.colors.length > 0) {
    params.set(PARAM_COLORS, state.colors.join(','));
  }
  return params;
}

/**
 * Decode palette state from URLSearchParams.
 * Returns null if the params are invalid or missing required fields.
 */
export function decodePaletteFromParams(params: URLSearchParams): PaletteState | null {
  const hex = params.get(PARAM_HEX);
  const scheme = params.get(PARAM_SCHEME) as SchemeMode | null;
  const colorsRaw = params.get(PARAM_COLORS);

  if (!hex || !scheme) return null;

  const validSchemes: SchemeMode[] = ['analogous', 'complement', 'triad', 'monochrome', 'split-complement'];
  if (!validSchemes.includes(scheme)) return null;

  const colors = colorsRaw
    ? colorsRaw.split(',').map(c => c.trim()).filter(c => /^#[0-9a-fA-F]{3,6}$/.test(c))
    : [];

  return {
    hex: hex.startsWith('#') ? hex : `#${hex}`,
    scheme,
    colors,
  };
}

/**
 * Generate a shareable URL for the current palette state.
 */
export function generateShareUrl(state: PaletteState): string {
  const params = encodePaletteToParams(state);
  const base = window.location.origin + window.location.pathname;
  return `${base}?${params.toString()}`;
}

/**
 * Check if the current URL has palette params.
 */
export function hasPaletteInUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.has(PARAM_HEX) && params.has(PARAM_SCHEME);
}

/**
 * Get the page title for a shared palette.
 */
export function getPalettePageTitle(state: PaletteState): string {
  return `TAYF — ${state.hex} · ${state.scheme} palette`;
}

/**
 * Get the page description for a shared palette.
 */
export function getPalettePageDescription(state: PaletteState): string {
  const colorList = state.colors.slice(0, 5).join(', ');
  return `Explore the ${state.scheme} palette starting from ${state.hex}: ${colorList}. Generated with TAYF Color Spectrum.`;
}
