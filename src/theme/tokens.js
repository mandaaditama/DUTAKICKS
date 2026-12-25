// Obsidian Street Auth Design System Tokens (dari DESIGN.md)

export const COLORS = {
  // Brand & Semantic
  obsidian: '#111111',
  primary: '#000000',
  primaryContainer: '#1c1b1b',
  crimson: '#E11D48',
  crimsonDark: '#ba0035',
  crimsonSoft: '#ffdada',
  emerald: '#10B981',
  emeraldDark: '#005236',
  emeraldSoft: '#d1fae5',
  emeraldBright: '#6ffbbe',
  amber: '#F59E0B',
  amberSoft: '#FEF3C7',

  // Surfaces
  canvas: '#F8F9FA',
  surface: '#f9f9ff',
  surfaceLowest: '#ffffff',
  surfaceLow: '#f0f3ff',
  surfaceContainer: '#e7eefe',
  surfaceHigh: '#e2e8f8',
  surfaceHighest: '#dce2f3',

  // Text & Borders
  textDark: '#111111',
  onSurface: '#151c27',
  textSubtle: '#6B7280',
  onSurfaceVariant: '#444748',
  borderLight: '#F3F4F6',
  borderDefault: '#E5E7EB',
  outline: '#747878',
  white: '#FFFFFF',
  error: '#ba1a1a',
  errorContainer: '#ffdad6',
};

export const FONTS = {
  displayExtraBold: 'PlusJakartaSans_800ExtraBold',
  displayBold: 'PlusJakartaSans_700Bold',
  displaySemiBold: 'PlusJakartaSans_600SemiBold',
  bodyRegular: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
};

export const RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
};

export const SHADOWS = {
  level1: {
    shadowColor: '#111111',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  level2: {
    shadowColor: '#111111',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
};

export function formatRp(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return 'Rp\u00A00';
  }
  const num = Math.round(Number(value));
  const abs = Math.abs(num);
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${num < 0 ? '-' : ''}Rp\u00A0${formatted}`;
}

export function formatShortM(value) {
  if (!value) return '-';
  const millions = Number(value) / 1000000;
  return `${millions.toFixed(2).replace(/\.00$/, '')}M`;
}
