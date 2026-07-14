export const colors = {
  black: '#000000',
  white: '#FFFFFF',

  gray950: '#0A0A0B',
  gray900: '#111113',
  gray850: '#17171A',
  gray800: '#1E1E22',
  gray700: '#2A2A30',
  gray600: '#3F3F48',
  gray500: '#6B6B76',
  gray400: '#9A9AA5',
  gray300: '#C8C8D0',
  gray200: '#E4E4EA',

  blue500: '#3B82F6',
  blue400: '#60A5FA',
  blue600: '#2563EB',

  green500: '#22C55E',
  green400: '#4ADE80',
  green600: '#16A34A',

  red500: '#EF4444',

  glassFill: 'rgba(255, 255, 255, 0.06)',
  glassBorder: 'rgba(255, 255, 255, 0.12)',
  overlay: 'rgba(0, 0, 0, 0.55)',
} as const;

export type ColorToken = keyof typeof colors;

export const darkThemeColors = {
  background: colors.gray950,
  backgroundElevated: colors.gray900,
  backgroundMuted: colors.gray850,
  surface: colors.gray800,
  surfaceElevated: colors.gray700,
  border: colors.gray700,
  borderSubtle: colors.gray800,

  textPrimary: colors.white,
  textSecondary: colors.gray400,
  textTertiary: colors.gray500,
  textInverse: colors.black,

  accent: colors.blue500,
  accentMuted: colors.blue400,
  accentStrong: colors.blue600,

  success: colors.green500,
  successMuted: colors.green400,
  successStrong: colors.green600,

  danger: colors.red500,

  glassFill: colors.glassFill,
  glassBorder: colors.glassBorder,
  overlay: colors.overlay,

  buttonPrimaryBg: colors.white,
  buttonPrimaryText: colors.black,
  buttonSecondaryBg: colors.gray800,
  buttonSecondaryText: colors.white,
  buttonDisabledBg: colors.gray700,
  buttonDisabledText: colors.gray500,

  inputBg: colors.gray850,
  inputBorder: colors.gray700,
  inputPlaceholder: colors.gray500,

  chipBg: colors.gray800,
  chipText: colors.gray300,
  chipSelectedBg: colors.blue500,
  chipSelectedText: colors.white,

  progressTrack: colors.gray700,
  progressFill: colors.blue500,
} as const;

export type ThemeColors = typeof darkThemeColors;
