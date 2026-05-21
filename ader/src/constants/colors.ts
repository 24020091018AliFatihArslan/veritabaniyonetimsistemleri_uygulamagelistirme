/**
 * constants/colors.ts
 *
 * Uygulama renk paletleri — Light ve Dark tema renkleri.
 * Tüm bileşenler bu renkleri ThemeContext üzerinden kullanır.
 */

import { ThemeColors } from '../types';

/** Light tema renk paleti */
export const LIGHT_COLORS: ThemeColors = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  text: '#0F172A',
  textSecondary: '#475569',
  textTertiary: '#94A3B8',
  primary: '#2563EB',
  primaryLight: '#EFF6FF',
  primaryDark: '#1D4ED8',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  danger: '#DC2626',
  dangerLight: '#FEF2F2',
  success: '#16A34A',
  successLight: '#F0FDF4',
  warning: '#D97706',
  warningLight: '#FFFBEB',
  inputBg: '#F1F5F9',
  headerGradientStart: '#2563EB',
  headerGradientEnd: '#7C3AED',
  tabBar: '#FFFFFF',
  tabBarBorder: '#E2E8F0',
  shadow: '#000000',
  overlay: 'rgba(0,0,0,0.5)',
  favorite: '#EF4444',
};

/** Dark tema renk paleti */
export const DARK_COLORS: ThemeColors = {
  background: '#0B1120',
  surface: '#151D2E',
  card: '#1C2640',
  text: '#E8ECF4',
  textSecondary: '#94A3C0',
  textTertiary: '#5A6A8A',
  primary: '#60A5FA',
  primaryLight: '#172040',
  primaryDark: '#3B82F6',
  border: '#243050',
  borderLight: '#1C2640',
  danger: '#F87171',
  dangerLight: '#2A1520',
  success: '#4ADE80',
  successLight: '#0D2818',
  warning: '#FBBF24',
  warningLight: '#2A2010',
  inputBg: '#1C2640',
  headerGradientStart: '#1E40AF',
  headerGradientEnd: '#5B21B6',
  tabBar: '#151D2E',
  tabBarBorder: '#243050',
  shadow: '#000000',
  overlay: 'rgba(0,0,0,0.7)',
  favorite: '#F87171',
};
