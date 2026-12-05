export const Colors = {
  primary: '#2563EB',
  primaryLight: '#EFF6FF',
  primaryDark: '#1D4ED8',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceAlt: '#F1F5F9',
  textPrimary: '#111827',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  success: '#16A34A',
  successLight: '#DCFCE7',
  error: '#DC2626',
  errorLight: '#FEE2E2',
  warning: '#D97706',
  warningLight: '#FEF3C7',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;

export const Typography = {
  h1: { fontSize: 24, fontWeight: '700' as const, lineHeight: 32, color: Colors.textPrimary },
  h2: { fontSize: 20, fontWeight: '700' as const, lineHeight: 28, color: Colors.textPrimary },
  h3: { fontSize: 16, fontWeight: '600' as const, lineHeight: 24, color: Colors.textPrimary },
  body: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20, color: Colors.textPrimary },
  bodyMedium: { fontSize: 14, fontWeight: '500' as const, lineHeight: 20, color: Colors.textPrimary },
  caption: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16, color: Colors.textSecondary },
  captionMedium: { fontSize: 12, fontWeight: '600' as const, lineHeight: 16, color: Colors.textSecondary },
  label: { fontSize: 13, fontWeight: '600' as const, lineHeight: 18, color: Colors.textPrimary },
} as const;
