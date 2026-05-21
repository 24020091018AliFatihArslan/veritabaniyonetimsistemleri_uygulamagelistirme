/**
 * services/storageService.ts
 *
 * AsyncStorage üzerinden kalıcı veri yönetimi.
 * Tema seçimi ve bildirim ayarları burada saklanır.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeMode, NotificationSettings } from '../types';
import { Logger } from '../utils/logger';

const KEYS = {
  THEME_MODE: '@app_theme_mode',
  NOTIFICATION_SETTINGS: '@app_notification_settings',
} as const;

// ─── Tema Ayarları ──────────────────────────────────────────────────

/** Kaydedilmiş tema modunu getirir */
export async function getStoredThemeMode(): Promise<ThemeMode> {
  try {
    const value = await AsyncStorage.getItem(KEYS.THEME_MODE);
    if (value === 'light' || value === 'dark' || value === 'system') {
      return value;
    }
    return 'system';
  } catch (error) {
    Logger.error('StorageService', 'Tema modu okunamadı', error);
    return 'system';
  }
}

/** Tema modunu kaydeder */
export async function setStoredThemeMode(mode: ThemeMode): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.THEME_MODE, mode);
    Logger.success('StorageService', `Tema kaydedildi: ${mode}`);
  } catch (error) {
    Logger.error('StorageService', 'Tema kaydedilemedi', error);
  }
}

// ─── Bildirim Ayarları ──────────────────────────────────────────────

const DEFAULT_NOTIFICATION: NotificationSettings = {
  enabled: false,
  hour: 9,
  minute: 0,
};

/** Kaydedilmiş bildirim ayarlarını getirir */
export async function getStoredNotificationSettings(): Promise<NotificationSettings> {
  try {
    const value = await AsyncStorage.getItem(KEYS.NOTIFICATION_SETTINGS);
    if (value) {
      return JSON.parse(value) as NotificationSettings;
    }
    return DEFAULT_NOTIFICATION;
  } catch (error) {
    Logger.error('StorageService', 'Bildirim ayarları okunamadı', error);
    return DEFAULT_NOTIFICATION;
  }
}

/** Bildirim ayarlarını kaydeder */
export async function setStoredNotificationSettings(
  settings: NotificationSettings
): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.NOTIFICATION_SETTINGS, JSON.stringify(settings));
    Logger.success('StorageService', 'Bildirim ayarları kaydedildi');
  } catch (error) {
    Logger.error('StorageService', 'Bildirim ayarları kaydedilemedi', error);
  }
}
