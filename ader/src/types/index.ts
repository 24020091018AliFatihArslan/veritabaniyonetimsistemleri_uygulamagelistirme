/**
 * types/index.ts
 *
 * Uygulama genelinde kullanılan TypeScript tip tanımlamaları.
 * Strict typing ile tip güvenliği sağlanır.
 */

// ─── Veritabanı Modelleri ───────────────────────────────────────────

/** SQLite 'messages' tablosundaki bir satırı temsil eder */
export interface Message {
  id: number;
  title: string;
  content: string;
  created_at: string;
  favorite: number;       // 0 = değil, 1 = favori
  category: string;       // Kategori adı
  is_pinned: number;      // 0 = değil, 1 = pinlenmiş
  color_label: string;    // Renk etiketi (hex)
}

/** Yeni mesaj oluştururken kullanılır */
export interface NewMessage {
  title: string;
  content: string;
  category: string;
  color_label?: string;
}

/** Mesaj güncellerken kullanılır */
export interface UpdateMessagePayload {
  id: number;
  title: string;
  content: string;
  category: string;
  color_label?: string;
}

// ─── İstatistik Tipleri ─────────────────────────────────────────────

export interface MessageStats {
  totalCount: number;
  favoriteCount: number;
  pinnedCount: number;
  topCategory: string;
  lastMessageDate: string | null;
  categoryCounts: CategoryCount[];
  dailyCounts: DailyCount[];
}

export interface CategoryCount {
  category: string;
  count: number;
}

export interface DailyCount {
  date: string;
  count: number;
}

// ─── Tema Tipleri ───────────────────────────────────────────────────

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeColors {
  background: string;
  surface: string;
  card: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  primary: string;
  primaryLight: string;
  primaryDark: string;
  border: string;
  borderLight: string;
  danger: string;
  dangerLight: string;
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  inputBg: string;
  headerGradientStart: string;
  headerGradientEnd: string;
  tabBar: string;
  tabBarBorder: string;
  shadow: string;
  overlay: string;
  favorite: string;
}

// ─── Kategori Tipleri ───────────────────────────────────────────────

export interface Category {
  id: string;
  label: string;
  icon: string;
  color: string;
}

// ─── Navigation Tipleri ─────────────────────────────────────────────

export type RootTabParamList = {
  HomeTab: undefined;
  StatisticsTab: undefined;
  SettingsTab: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  Detail: { messageId: number };
};

// ─── Filter Tipleri ─────────────────────────────────────────────────

export type FilterMode = 'all' | 'favorites' | 'pinned';

// ─── Export/Import Tipleri ───────────────────────────────────────────

export interface ExportData {
  version: string;
  exportDate: string;
  messages: Message[];
}

// ─── Notification Tipleri ───────────────────────────────────────────

export interface NotificationSettings {
  enabled: boolean;
  hour: number;
  minute: number;
}

// ─── Form Validation Tipleri ────────────────────────────────────────

export interface ValidationError {
  field: string;
  message: string;
}

export interface FormState {
  title: string;
  content: string;
  category: string;
  color_label: string;
  errors: ValidationError[];
  isValid: boolean;
}
