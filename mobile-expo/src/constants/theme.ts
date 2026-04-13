import type { UiColorMode } from '../services/storage/uiPreferences';

const spacing = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
} as const;

const radius = {
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
  pill: 999,
} as const;

const typography = {
  caption: 12,
  bodySm: 14,
  body: 16,
  titleSm: 20,
  title: 28,
  hero: 36,
} as const;

const shared = {
  spacing,
  radius,
  typography,
} as const;

export const lightTheme = {
  ...shared,
  colors: {
    bg: '#f7f2ff',
    bgSecondary: '#efe4ff',
    bgTertiary: '#e2d1ff',
    surface: '#ffffff',
    card: '#ffffff',
    surfaceMuted: '#f9f5ff',
    text: '#201334',
    textMuted: '#75688d',
    textSoft: '#9486ac',
    primary: '#5f35d5',
    primaryDark: '#44209f',
    primarySoft: '#efe8ff',
    primaryTint: '#d9c7ff',
    accent: '#a27df7',
    success: '#1fa971',
    warning: '#ffb34d',
    danger: '#dc4c7d',
    border: '#e4d8fb',
    borderStrong: '#ccb6f5',
    shadow: 'rgba(68, 32, 159, 0.16)',
    overlay: 'rgba(32, 19, 52, 0.08)',
  },
  shadows: {
    soft: {
      shadowColor: '#44209f',
      shadowOpacity: 0.09,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 10 },
      elevation: 3,
    },
    card: {
      shadowColor: '#44209f',
      shadowOpacity: 0.14,
      shadowRadius: 22,
      shadowOffset: { width: 0, height: 14 },
      elevation: 5,
    },
  },
} as const;

export const darkTheme = {
  ...shared,
  colors: {
    bg: '#120f1b',
    bgSecondary: '#1a1626',
    bgTertiary: '#261f38',
    surface: '#1c1728',
    card: '#1c1728',
    surfaceMuted: '#251f34',
    text: '#f6efff',
    textMuted: '#c1b5d7',
    textSoft: '#9f91b7',
    primary: '#9b7dff',
    primaryDark: '#c8b7ff',
    primarySoft: '#2b2340',
    primaryTint: '#433166',
    accent: '#c7afff',
    success: '#4ad59f',
    warning: '#ffc86e',
    danger: '#ff7da3',
    border: '#382d50',
    borderStrong: '#5d4c86',
    shadow: 'rgba(0, 0, 0, 0.36)',
    overlay: 'rgba(255, 255, 255, 0.08)',
  },
  shadows: {
    soft: {
      shadowColor: '#000000',
      shadowOpacity: 0.22,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 10 },
      elevation: 3,
    },
    card: {
      shadowColor: '#000000',
      shadowOpacity: 0.28,
      shadowRadius: 22,
      shadowOffset: { width: 0, height: 14 },
      elevation: 5,
    },
  },
} as const;

export interface AppTheme {
  colors: {
    bg: string;
    bgSecondary: string;
    bgTertiary: string;
    surface: string;
    card: string;
    surfaceMuted: string;
    text: string;
    textMuted: string;
    textSoft: string;
    primary: string;
    primaryDark: string;
    primarySoft: string;
    primaryTint: string;
    accent: string;
    success: string;
    warning: string;
    danger: string;
    border: string;
    borderStrong: string;
    shadow: string;
    overlay: string;
  };
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  shadows: {
    soft: {
      shadowColor: string;
      shadowOpacity: number;
      shadowRadius: number;
      shadowOffset: { width: number; height: number };
      elevation: number;
    };
    card: {
      shadowColor: string;
      shadowOpacity: number;
      shadowRadius: number;
      shadowOffset: { width: number; height: number };
      elevation: number;
    };
  };
}

export function getTheme(mode: UiColorMode): AppTheme {
  return mode === 'dark' ? darkTheme : lightTheme;
}

export const theme = lightTheme;
