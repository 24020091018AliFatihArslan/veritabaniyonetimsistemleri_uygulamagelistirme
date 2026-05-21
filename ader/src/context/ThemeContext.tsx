/**
 * context/ThemeContext.tsx
 *
 * Uygulama genelinde tema yönetimi sağlayan Context.
 * Light / Dark / System modları desteklenir.
 * Tema seçimi AsyncStorage'a kaydedilir ve uygulama açıldığında geri yüklenir.
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { ThemeMode, ThemeColors } from '../types';
import { LIGHT_COLORS, DARK_COLORS } from '../constants/colors';
import { getStoredThemeMode, setStoredThemeMode } from '../services/storageService';
import { Logger } from '../utils/logger';

// ─── Context Interface ──────────────────────────────────────────────

interface ThemeContextType {
  themeMode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// ─── Provider ───────────────────────────────────────────────────────

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');
  const [isLoaded, setIsLoaded] = useState(false);

  /** Uygulama açıldığında kaydedilmiş temayı yükle */
  useEffect(() => {
    const load = async () => {
      const stored = await getStoredThemeMode();
      setThemeModeState(stored);
      setIsLoaded(true);
      Logger.info('ThemeContext', `Tema yüklendi: ${stored}`);
    };
    load();
  }, []);

  /** Tema modunu değiştir ve kaydet */
  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    setStoredThemeMode(mode);
  }, []);

  /** Güncel dark mod durumu */
  const isDark = useMemo(() => {
    if (themeMode === 'system') {
      return systemColorScheme === 'dark';
    }
    return themeMode === 'dark';
  }, [themeMode, systemColorScheme]);

  /** Güncel renk paleti */
  const colors = useMemo(() => {
    return isDark ? DARK_COLORS : LIGHT_COLORS;
  }, [isDark]);

  const value = useMemo<ThemeContextType>(() => ({
    themeMode,
    isDark,
    colors,
    setThemeMode,
  }), [themeMode, isDark, colors, setThemeMode]);

  // Tema yüklenene kadar flash önleme (kısa bir gecikme)
  if (!isLoaded) return null;

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// ─── Hook ───────────────────────────────────────────────────────────

/**
 * Tema bilgilerine erişim hook'u.
 * Herhangi bir bileşende `const { colors, isDark } = useTheme()` ile kullanılır.
 */
export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
