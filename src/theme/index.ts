/**
 * Central design tokens. Content-first, minimalist (Apple News / Medium vibe).
 * Consume via the useTheme() hook so dark mode swaps automatically.
 */
export const palette = {
  // Brand
  accent: '#FF4D4D',
  accentSoft: '#FF7A7A',

  // Light scheme
  lightBg: '#FFFFFF',
  lightSurface: '#F6F7F9',
  lightSurfaceAlt: '#EEF0F3',
  lightText: '#0B0B0F',
  lightTextMuted: '#6B7280',
  lightBorder: '#E5E7EB',

  // Dark scheme
  darkBg: '#0B0B0F',
  darkSurface: '#16161D',
  darkSurfaceAlt: '#1F1F29',
  darkText: '#F5F5F7',
  darkTextMuted: '#9AA0AC',
  darkBorder: '#262630',

  white: '#FFFFFF',
  black: '#000000',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
} as const;

export const typography = {
  // Sizes tuned for readability across small Androids and iPhone Pro Max.
  display: { fontSize: 30, fontWeight: '800' as const, letterSpacing: -0.5 },
  title: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3 },
  headline: { fontSize: 18, fontWeight: '700' as const },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 26 },
  caption: { fontSize: 13, fontWeight: '500' as const },
  overline: { fontSize: 11, fontWeight: '700' as const, letterSpacing: 1 },
} as const;

export interface Theme {
  dark: boolean;
  colors: {
    bg: string;
    surface: string;
    surfaceAlt: string;
    text: string;
    textMuted: string;
    border: string;
    accent: string;
    accentSoft: string;
  };
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
}

export const lightTheme: Theme = {
  dark: false,
  colors: {
    bg: palette.lightBg,
    surface: palette.lightSurface,
    surfaceAlt: palette.lightSurfaceAlt,
    text: palette.lightText,
    textMuted: palette.lightTextMuted,
    border: palette.lightBorder,
    accent: palette.accent,
    accentSoft: palette.accentSoft,
  },
  spacing,
  radius,
  typography,
};

export const darkTheme: Theme = {
  dark: true,
  colors: {
    bg: palette.darkBg,
    surface: palette.darkSurface,
    surfaceAlt: palette.darkSurfaceAlt,
    text: palette.darkText,
    textMuted: palette.darkTextMuted,
    border: palette.darkBorder,
    accent: palette.accent,
    accentSoft: palette.accentSoft,
  },
  spacing,
  radius,
  typography,
};
