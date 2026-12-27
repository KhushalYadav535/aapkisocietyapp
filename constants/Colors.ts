import { Platform } from 'react-native';

export const Colors = {
  light: {
    // Awwwards 2026 Quiet Luxury Light Palette
    primary: '#3B49DF',          // Yves Klein / Electric Indigo
    primaryDark: '#2D37B8',
    primaryLight: '#EEF0FC',     // Soft Indigo Silk
    secondary: '#141413',        // Deep Espresso Obsidian
    accent: '#C2410C',           // Warm Terracotta
    background: '#F6F4EF',       // Warm Parchment / Alabaster
    surface: '#FCFBF8',          // Porcelain Ivory
    surfaceSecondary: '#EFECE6', // Soft Warm Stone
    card: '#FFFFFF',             // Crisp Pure Card
    cardBorder: '#E8E4DC',       // Hairline Warm Border
    text: '#141413',             // Deep Espresso Ink
    textSecondary: '#57534E',    // Warm Stone 600
    textMuted: '#9C968E',        // Muted Sand
    error: '#BE123C',            // Editorial Crimson
    errorBg: '#FFF1F2',
    success: '#047857',          // Botanical Emerald
    successBg: '#ECFDF5',
    warning: '#B45309',          // Warm Amber
    warningBg: '#FFFBEB',
    info: '#0369A1',             // Deep Ocean
    infoBg: '#F0F9FF',
    tabBar: '#FFFFFF',
    tabBarBorder: '#E8E4DC',
    tabIconDefault: '#9C968E',
    tabIconSelected: '#141413',
    inputBg: '#F6F4EF',
    inputBorder: '#E2DDD3',
    inputFocus: '#3B49DF',
    separator: '#F0EDE6',
    overlay: 'rgba(20, 20, 19, 0.45)',
  },
  dark: {
    primary: '#818CF8',
    primaryDark: '#6366F1',
    primaryLight: '#1E1B4B',
    secondary: '#C084FC',
    accent: '#22D3EE',
    background: '#090D16',
    surface: '#111827',
    surfaceSecondary: '#1E293B',
    card: '#111827',
    cardBorder: '#1F2937',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    error: '#FB7185',
    errorBg: '#4C0519',
    success: '#34D399',
    successBg: '#064E3B',
    warning: '#FBBF24',
    warningBg: '#451A03',
    info: '#38BDF8',
    infoBg: '#0C4A6E',
    tabBar: '#111827',
    tabBarBorder: '#1F2937',
    tabIconDefault: '#475569',
    tabIconSelected: '#818CF8',
    inputBg: '#0F172A',
    inputBorder: '#1E293B',
    inputFocus: '#818CF8',
    separator: '#1E293B',
    overlay: 'rgba(0, 0, 0, 0.72)',
  },
};

export const Gradients = {
  primary: ['#3B49DF', '#5B67F1'] as [string, string],
  obsidian: ['#141413', '#292524'] as [string, string],
  success: ['#047857', '#10B981'] as [string, string],
  warning: ['#B45309', '#F59E0B'] as [string, string],
  error: ['#BE123C', '#F43F5E'] as [string, string],
  info: ['#0369A1', '#0EA5E9'] as [string, string],
  orange: ['#C2410C', '#EA580C'] as [string, string],
  pink: ['#BE185D', '#EC4899'] as [string, string],
  teal: ['#0F766E', '#14B8A6'] as [string, string],
  dark: ['#141413', '#292524'] as [string, string],
  royal: ['#3730A3', '#6D28D9'] as [string, string],
  lightHero: ['#FFFFFF', '#F6F4EF'] as [string, string],
};

export const Typography = {
  tabular: { fontVariant: ['tabular-nums'] as ('tabular-nums')[] },
  serif: {
    fontFamily: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'Georgia, serif',
    }),
  },
};
