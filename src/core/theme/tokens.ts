/**
 * LexiCard Theme Tokens
 * Strict color, typography, and spacing constants.
 * Supports dual themes:
 * - 'classic' (Indigo Lavender - calm, professional)
 * - 'sunset' (Sunset Energy - warm orange/magenta high-contrast)
 */

import { Platform } from 'react-native';

export type ThemeId = 'classic' | 'sunset' | 'dark';

export const ClassicColors = {
  // Canvas & Backgrounds (Google Keep Light UI)
  background: '#F1F3F4',       // Google Keep clean light gray canvas
  cardSurface: '#FFFFFF',      // Crisp white Keep note surface
  cardBackSurface: '#FEF7E0',  // Google Keep warm butter-yellow note tint
  cardBorder: '#E0E0E0',       // Material hairline border
  divider: '#E8EAED',          // Google divider
  inputBackground: '#F1F3F4',  // Search / input surface

  // Surface Variants
  chipSurface: '#F1F3F4',      // Inactive chip background
  surfaceElevated: '#FEEFC3',  // Google Keep warm yellow highlight

  // Typography
  textPrimary: '#202124',      // Google Keep charcoal ink
  textSecondary: '#5F6368',    // Google muted slate
  textMuted: '#80868B',        // Subtle caption gray
  textUrdu: '#174EA6',         // Crisp Google Blue for Urdu Nastaliq
  textWhite: '#FFFFFF',

  // Brand Accent (Google Blue + Keep Amber accents)
  accent: '#1A73E8',           // Google Blue 600
  accentLight: '#E8F0FE',      // Google Blue 50
  accentDark: '#1967D2',       // Google Blue 700
  accentBorder: '#FDE293',     // Keep warm amber-yellow border

  // Category Badges (Google Keep warm yellow tag)
  categoryBadgeBg: '#FEEFC3',
  categoryBadgeText: '#B06000',

  // Gestures & Feedback
  knowItGreen: '#1E8E3E',      // Google Green 600
  knowItBg: 'rgba(30, 142, 62, 0.10)',
  laterAmber: '#F9AB00',       // Google Keep Amber
  laterBg: 'rgba(249, 171, 0, 0.12)',
  starGold: '#FBBC04',         // Google Yellow Star
  dangerRed: '#D93025',        // Google Red 600

  // Sync State
  syncSuccess: '#1E8E3E',
  syncPending: '#1A73E8',
  syncOffline: '#80868B',
};

export const ClassicShadows = {
  card: {
    shadowColor: '#3C4043',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 4,
  },
  cardGhost: {
    shadowColor: '#3C4043',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  chip: {
    shadowColor: '#3C4043',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
};

export const SunsetColors = {
  // Canvas & Backgrounds
  background: '#FFFBF5',       // Warm cream canvas
  cardSurface: '#FFFFFF',
  cardBackSurface: '#FFF9F5',  // Warm back face
  cardBorder: '#FED7AA',       // Warm orange-200 border
  divider: '#FEEAD2',          // Warm orange divider
  inputBackground: '#FFF7ED',  // Warm cream input

  // Surface Variants
  chipSurface: '#FFF7ED',      // Orange-50 inactive chip
  surfaceElevated: '#FFEDD5',  // Orange-100 elevated

  // Typography
  textPrimary: '#1A1A2E',      // Deep slate black
  textSecondary: '#78716C',    // Stone secondary
  textMuted: '#A8A29E',        // Stone muted
  textUrdu: '#C2410C',         // Burnt vibrant Orange (Orange-700) for Urdu
  textWhite: '#FFFFFF',

  // Brand Accent (Warm Sunset Energy)
  accent: '#EA580C',           // Orange-600
  accentLight: '#FFF7ED',      // Orange-50
  accentDark: '#C2410C',       // Orange-700
  accentBorder: '#FED7AA',     // Orange-200 border for tags & undo

  // Category Badges (Magenta/Rose punch)
  categoryBadgeBg: '#FFF1F2',  // Rose-50
  categoryBadgeText: '#DB2777', // Pink-600 / Magenta

  // Gestures & Feedback
  knowItGreen: '#059669',
  knowItBg: 'rgba(5, 150, 105, 0.10)',
  laterAmber: '#D97706',
  laterBg: 'rgba(217, 119, 6, 0.10)',
  starGold: '#F59E0B',
  dangerRed: '#DC2626',

  // Sync State
  syncSuccess: '#059669',
  syncPending: '#EA580C',
  syncOffline: '#A8A29E',
};

export const SunsetShadows = {
  card: {
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 28,
    elevation: 6,
  },
  cardGhost: {
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 2,
  },
  chip: {
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
};

export const DarkColors: ThemeColors = {
  // Canvas & Backgrounds
  background: '#0F172A',       // Deep slate navy
  cardSurface: '#1E293B',      // Elevated slate card
  cardBackSurface: '#172033',  // Slightly deeper back face
  cardBorder: '#334155',       // Crisp slate border
  divider: '#293548',          // Subtle divider
  inputBackground: '#0F172A',  // Input recessed canvas

  // Surface Variants
  chipSurface: '#273549',      // Inactive chip background
  surfaceElevated: '#26334D',  // Elevated surface

  // Typography
  textPrimary: '#F8FAFC',      // High-contrast off-white
  textSecondary: '#CBD5E1',    // Readable cool gray
  textMuted: '#94A3B8',        // Muted slate
  textUrdu: '#A5B4FC',         // Soft luminous indigo for Urdu Nastaliq
  textWhite: '#FFFFFF',

  // Brand Accent
  accent: '#6366F1',           // Indigo-500 (high contrast on dark)
  accentLight: 'rgba(99, 102, 241, 0.16)',
  accentDark: '#818CF8',       // Indigo-400
  accentBorder: 'rgba(129, 140, 248, 0.35)',

  // Category Badges
  categoryBadgeBg: 'rgba(99, 102, 241, 0.18)',
  categoryBadgeText: '#A5B4FC',

  // Gestures & Feedback
  knowItGreen: '#34D399',
  knowItBg: 'rgba(52, 211, 153, 0.14)',
  laterAmber: '#FBBF24',
  laterBg: 'rgba(251, 191, 36, 0.14)',
  starGold: '#FBBF24',
  dangerRed: '#F87171',

  // Sync State
  syncSuccess: '#34D399',
  syncPending: '#60A5FA',
  syncOffline: '#94A3B8',
};

export const DarkShadows: ThemeShadows = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 28,
    elevation: 8,
  },
  cardGhost: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 3,
  },
  chip: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 2,
  },
};

export const Themes = {
  classic: {
    id: 'classic' as const,
    name: 'Classic Keep',
    description: 'Google Keep clean white & amber',
    colors: ClassicColors,
    shadows: ClassicShadows,
  },
  sunset: {
    id: 'sunset' as const,
    name: 'Sunset Energy',
    description: 'Warm cream, bold orange & magenta',
    colors: SunsetColors,
    shadows: SunsetShadows,
  },
  dark: {
    id: 'dark' as const,
    name: 'Midnight Dark',
    description: 'Deep slate night mode & crisp contrast',
    colors: DarkColors,
    shadows: DarkShadows,
  },
};

export type ThemeColors = typeof ClassicColors;
export type ThemeShadows = typeof ClassicShadows;

// Fallback exports for backward compatibility
export const Colors = ClassicColors;
export const Shadows = ClassicShadows;

export const Typography = {
  fontFamily: {
    system: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }),
    urdu: Platform.select({
      ios: 'Noto Nastaliq Urdu',
      android: 'serif',
      web: "'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', 'Urdu Typesetting', serif",
      default: 'serif',
    }),
  },
  size: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 18,
    xl: 22,
    heroUrdu: 28,
    heroEnglish: 36,
  },
  weight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    heavy: '800' as const,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};
