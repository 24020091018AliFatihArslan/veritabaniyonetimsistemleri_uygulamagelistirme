/**
 * screens/SettingsScreen.tsx
 *
 * Ayarlar ekranı — tema, bildirimler, veri yönetimi, uygulama hakkında.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert, Switch, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { ThemeMode, NotificationSettings } from '../types';
import { useTheme } from '../context/ThemeContext';
import { getStoredNotificationSettings, setStoredNotificationSettings } from '../services/storageService';
import { scheduleDailyReminder, cancelAllNotifications } from '../services/notificationService';
import { exportMessages } from '../utils/exportImport';
import { clearAllMessages } from '../database/db';
import GradientHeader from '../components/ui/GradientHeader';
import { RADIUS, SPACING, SHADOW, APP_VERSION } from '../constants/layout';

const THEME_OPTIONS: { mode: ThemeMode; label: string; icon: string }[] = [
  { mode: 'system', label: 'Sistem', icon: '📱' },
  { mode: 'light', label: 'Açık', icon: '☀️' },
  { mode: 'dark', label: 'Koyu', icon: '🌙' },
];

const HOURS = Array.from({ length: 24 }, (_, i) => i);

const SettingsScreen: React.FC = () => {
  const { colors, themeMode, setThemeMode } = useTheme();
  const [notifSettings, setNotifSettings] = useState<NotificationSettings>({
    enabled: false,
    hour: 9,
    minute: 0,
  });
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const load = async () => {
      const stored = await getStoredNotificationSettings();
      setNotifSettings(stored);
    };
    load();
  }, []);

  const handleNotifToggle = useCallback(async (enabled: boolean) => {
    const updated = { ...notifSettings, enabled };
    setNotifSettings(updated);
    await setStoredNotificationSettings(updated);
    if (enabled) {
      await scheduleDailyReminder(updated);
    } else {
      await cancelAllNotifications();
    }
  }, [notifSettings]);

  const handleHourChange = useCallback(async (hour: number) => {
    const updated = { ...notifSettings, hour };
    setNotifSettings(updated);
    await setStoredNotificationSettings(updated);
    if (updated.enabled) {
      await scheduleDailyReminder(updated);
    }
  }, [notifSettings]);

  const handleExport = useCallback(async () => {
    setIsExporting(true);
    try {
      await exportMessages();
    } catch (error) {
      Alert.alert('Hata', 'Export sırasında bir hata oluştu.');
    } finally {
      setIsExporting(false);
    }
  }, []);

  const handleClearData = useCallback(() => {
    Alert.alert(
      'Veritabanını Temizle',
      'Tüm mesajlarınız kalıcı olarak silinecek. Bu işlem geri alınamaz. Emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Tümünü Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllMessages();
              Alert.alert('Başarılı', 'Tüm mesajlar silindi.');
            } catch {
              Alert.alert('Hata', 'Veriler silinirken bir hata oluştu.');
            }
          },
        },
      ]
    );
  }, []);

  const renderSection = (title: string, delay: number, children: React.ReactNode) => (
    <Animated.View
      entering={FadeInUp.delay(delay).duration(400)}
      style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }, SHADOW.light]}
    >
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      {children}
    </Animated.View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <GradientHeader title="Ayarlar" subtitle="Uygulamayı özelleştirin" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Tema Ayarı */}
        {renderSection('Tema', 100, (
          <View style={styles.themeRow}>
            {THEME_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.mode}
                style={[
                  styles.themeBtn,
                  {
                    backgroundColor: themeMode === opt.mode ? colors.primary : colors.inputBg,
                    borderColor: themeMode === opt.mode ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setThemeMode(opt.mode)}
                activeOpacity={0.7}
              >
                <Text style={styles.themeIcon}>{opt.icon}</Text>
                <Text style={[
                  styles.themeLabel,
                  { color: themeMode === opt.mode ? '#FFF' : colors.textSecondary },
                ]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}

        {/* Bildirim Ayarı */}
        {renderSection('Bildirimler', 200, (
          <>
            <View style={styles.settingRow}>
              <View>
                <Text style={[styles.settingLabel, { color: colors.text }]}>Günlük Hatırlatma</Text>
                <Text style={[styles.settingDesc, { color: colors.textTertiary }]}>
                  "Mesajını yazmayı unutma" bildirimi
                </Text>
              </View>
              <Switch
                value={notifSettings.enabled}
                onValueChange={handleNotifToggle}
                trackColor={{ false: colors.border, true: colors.primary + '60' }}
                thumbColor={notifSettings.enabled ? colors.primary : colors.textTertiary}
              />
            </View>
            {notifSettings.enabled && (
              <View style={styles.hourPicker}>
                <Text style={[styles.hourLabel, { color: colors.textSecondary }]}>Bildirim saati:</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                  {HOURS.filter((h) => h >= 7 && h <= 22).map((h) => (
                    <TouchableOpacity
                      key={h}
                      style={[
                        styles.hourBtn,
                        {
                          backgroundColor: notifSettings.hour === h ? colors.primary : colors.inputBg,
                          borderColor: notifSettings.hour === h ? colors.primary : colors.border,
                        },
                      ]}
                      onPress={() => handleHourChange(h)}
                    >
                      <Text style={{ fontSize: 13, fontWeight: '600', color: notifSettings.hour === h ? '#FFF' : colors.textSecondary }}>
                        {h.toString().padStart(2, '0')}:00
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </>
        ))}

        {/* Veri Yönetimi */}
        {renderSection('Veri Yönetimi', 300, (
          <>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: colors.primaryLight }]}
              onPress={handleExport}
              disabled={isExporting}
              activeOpacity={0.7}
            >
              <Text style={{ fontSize: 18 }}>📤</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.actionLabel, { color: colors.primary }]}>
                  {isExporting ? 'Export ediliyor...' : 'Mesajları Dışa Aktar'}
                </Text>
                <Text style={[styles.actionDesc, { color: colors.textTertiary }]}>JSON formatında paylaş</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: colors.dangerLight, marginTop: SPACING.sm }]}
              onPress={handleClearData}
              activeOpacity={0.7}
            >
              <Text style={{ fontSize: 18 }}>🗑️</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.actionLabel, { color: colors.danger }]}>Veritabanını Temizle</Text>
                <Text style={[styles.actionDesc, { color: colors.textTertiary }]}>Tüm mesajları kalıcı olarak sil</Text>
              </View>
            </TouchableOpacity>
          </>
        ))}

        {/* Hakkında */}
        {renderSection('Uygulama Hakkında', 400, (
          <>
            <View style={styles.aboutRow}>
              <Text style={[styles.aboutLabel, { color: colors.textSecondary }]}>Uygulama</Text>
              <Text style={[styles.aboutValue, { color: colors.text }]}>Günün Mesajı</Text>
            </View>
            <View style={styles.aboutRow}>
              <Text style={[styles.aboutLabel, { color: colors.textSecondary }]}>Versiyon</Text>
              <Text style={[styles.aboutValue, { color: colors.text }]}>{APP_VERSION}</Text>
            </View>
            <View style={styles.aboutRow}>
              <Text style={[styles.aboutLabel, { color: colors.textSecondary }]}>Teknoloji</Text>
              <Text style={[styles.aboutValue, { color: colors.text }]}>React Native + Expo</Text>
            </View>
            <View style={styles.aboutRow}>
              <Text style={[styles.aboutLabel, { color: colors.textSecondary }]}>Veritabanı</Text>
              <Text style={[styles.aboutValue, { color: colors.text }]}>SQLite</Text>
            </View>
            <View style={[styles.aboutRow, { borderBottomWidth: 0 }]}>
              <Text style={[styles.aboutLabel, { color: colors.textSecondary }]}>Platform</Text>
              <Text style={[styles.aboutValue, { color: colors.text }]}>{Platform.OS === 'ios' ? 'iOS' : 'Android'}</Text>
            </View>
          </>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: SPACING.lg, paddingBottom: 40 },
  section: { borderRadius: RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.lg, borderWidth: 1 },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: SPACING.lg },
  themeRow: { flexDirection: 'row', gap: SPACING.sm },
  themeBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  themeIcon: { fontSize: 22, marginBottom: 4 },
  themeLabel: { fontSize: 13, fontWeight: '600' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingLabel: { fontSize: 15, fontWeight: '600' },
  settingDesc: { fontSize: 12, marginTop: 2 },
  hourPicker: { marginTop: SPACING.lg },
  hourLabel: { fontSize: 13, fontWeight: '500', marginBottom: 8 },
  hourBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.xl, borderWidth: 1 },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    borderRadius: RADIUS.md,
    gap: SPACING.md,
  },
  actionLabel: { fontSize: 15, fontWeight: '600' },
  actionDesc: { fontSize: 12, marginTop: 2 },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F010',
  },
  aboutLabel: { fontSize: 14 },
  aboutValue: { fontSize: 14, fontWeight: '600' },
});

export default SettingsScreen;
