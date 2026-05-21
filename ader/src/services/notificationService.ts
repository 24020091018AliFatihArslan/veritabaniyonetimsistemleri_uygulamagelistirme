/**
 * services/notificationService.ts
 *
 * Expo Notifications ile yerel bildirim yönetimi.
 * Günlük hatırlatma bildirimi gönderir.
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { isExpoGo } from '../utils/expoNotificationBypass';
import { NotificationSettings } from '../types';
import { Logger } from '../utils/logger';

if (isExpoGo) {
  Logger.warn(
    'Notification',
    'Expo Go environment detected - utilizing local notifications only'
  );
}

// ─── Bildirim Yapılandırması ────────────────────────────────────────

/** Bildirim görünüm ayarları */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// ─── İzin Yönetimi ──────────────────────────────────────────────────

/** Bildirim izni ister */
export async function requestNotificationPermission(): Promise<boolean> {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      Logger.warn('Notification', 'Bildirim izni reddedildi');
      return false;
    }

    // Android kanal
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('daily-reminder', {
        name: 'Günlük Hatırlatma',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
      });
    }

    Logger.success('Notification', 'Bildirim izni verildi');
    return true;
  } catch (error) {
    Logger.error('Notification', 'İzin isteme hatası', error);
    return false;
  }
}

// ─── Bildirim Planlama ──────────────────────────────────────────────

/** Günlük hatırlatma bildirimini planlar */
export async function scheduleDailyReminder(settings: NotificationSettings): Promise<void> {
  try {
    // Mevcut bildirimleri temizle
    await Notifications.cancelAllScheduledNotificationsAsync();

    if (!settings.enabled) {
      Logger.info('Notification', 'Bildirimler kapalı');
      return;
    }

    const hasPermission = await requestNotificationPermission();
    if (!hasPermission) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '📝 Günün Mesajı',
        body: "Bugünkü mesajını yazmayı unutma! ✨",
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: settings.hour,
        minute: settings.minute,
      },
    });

    Logger.success('Notification', `Günlük bildirim planlandı: ${settings.hour}:${settings.minute.toString().padStart(2, '0')}`);
  } catch (error) {
    Logger.error('Notification', 'Bildirim planlama hatası', error);
  }
}

/** Tüm planlanmış bildirimleri iptal eder */
export async function cancelAllNotifications(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    Logger.info('Notification', 'Tüm bildirimler iptal edildi');
  } catch (error) {
    Logger.error('Notification', 'Bildirim iptal hatası', error);
  }
}
