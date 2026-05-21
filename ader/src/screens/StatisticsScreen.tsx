/**
 * screens/StatisticsScreen.tsx
 *
 * İstatistik ekranı — mesaj verilerinin görsel özeti.
 * Toplam mesaj, favori, pin sayısı, kategori dağılımı, günlük aktivite.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { MessageStats } from '../types';
import { getStatistics } from '../database/db';
import { getCategoryById } from '../constants/categories';
import { formatDate, formatShortDate } from '../utils/dateFormatter';
import { useTheme } from '../context/ThemeContext';
import GradientHeader from '../components/ui/GradientHeader';
import StatCard from '../components/ui/StatCard';
import LoadingIndicator from '../components/common/LoadingIndicator';
import { RADIUS, SPACING, SHADOW } from '../constants/layout';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const StatisticsScreen: React.FC = () => {
  const { colors } = useTheme();
  const [stats, setStats] = useState<MessageStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const data = await getStatistics();
      setStats(data);
    } catch (error) {
      console.error('Stats yüklenirken hata:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadStats();
    setIsRefreshing(false);
  }, [loadStats]);

  if (isLoading || !stats) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <GradientHeader title="İstatistikler" subtitle="Veriler yükleniyor..." />
        <LoadingIndicator />
      </SafeAreaView>
    );
  }

  const maxDaily = Math.max(...stats.dailyCounts.map((d) => d.count), 1);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <GradientHeader title="İstatistikler" subtitle="Mesaj verilerinizin özeti" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
      >
        {/* Stat kartları */}
        <View style={styles.statsGrid}>
          <StatCard icon="📊" label="Toplam Mesaj" value={stats.totalCount} color="#2563EB" index={0} />
          <StatCard icon="❤️" label="Favoriler" value={stats.favoriteCount} color="#EF4444" index={1} />
          <StatCard icon="📌" label="Sabitlenmiş" value={stats.pinnedCount} color="#F59E0B" index={2} />
          <StatCard icon="🏆" label="Top Kategori" value={stats.topCategory !== '-' ? getCategoryById(stats.topCategory).label : '-'} color="#7C3AED" index={3} />
        </View>

        {/* Son mesaj tarihi */}
        {stats.lastMessageDate && (
          <Animated.View entering={FadeInUp.delay(400).duration(400)} style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.infoLabel, { color: colors.textTertiary }]}>Son Eklenen Mesaj</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>{formatDate(stats.lastMessageDate)}</Text>
          </Animated.View>
        )}

        {/* Kategori dağılımı */}
        {stats.categoryCounts.length > 0 && (
          <Animated.View entering={FadeInUp.delay(500).duration(400)} style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }, SHADOW.light]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Kategori Dağılımı</Text>
            {stats.categoryCounts.map((cc, i) => {
              const cat = getCategoryById(cc.category);
              const ratio = stats.totalCount > 0 ? (cc.count / stats.totalCount) : 0;
              return (
                <View key={cc.category} style={styles.barRow}>
                  <View style={styles.barLabel}>
                    <Text style={{ fontSize: 14 }}>{cat.icon}</Text>
                    <Text style={[styles.barLabelText, { color: colors.textSecondary }]}>{cat.label}</Text>
                  </View>
                  <View style={[styles.barTrack, { backgroundColor: colors.inputBg }]}>
                    <View style={[styles.barFill, { width: `${ratio * 100}%`, backgroundColor: cat.color }]} />
                  </View>
                  <Text style={[styles.barCount, { color: colors.text }]}>{cc.count}</Text>
                </View>
              );
            })}
          </Animated.View>
        )}

        {/* Son 7 gün aktivite */}
        {stats.dailyCounts.length > 0 && (
          <Animated.View entering={FadeInUp.delay(600).duration(400)} style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }, SHADOW.light]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Son 7 Gün</Text>
            <View style={styles.chartContainer}>
              {stats.dailyCounts.map((dc, i) => {
                const height = (dc.count / maxDaily) * 100;
                return (
                  <View key={dc.date} style={styles.chartBar}>
                    <Text style={[styles.chartValue, { color: colors.primary }]}>{dc.count}</Text>
                    <View style={[styles.chartBarTrack, { backgroundColor: colors.inputBg }]}>
                      <View
                        style={[styles.chartBarFill, { height: `${Math.max(height, 8)}%`, backgroundColor: colors.primary }]}
                      />
                    </View>
                    <Text style={[styles.chartLabel, { color: colors.textTertiary }]}>
                      {formatShortDate(dc.date)}
                    </Text>
                  </View>
                );
              })}
            </View>
          </Animated.View>
        )}

        {/* Boş stat durumu */}
        {stats.totalCount === 0 && (
          <View style={styles.emptyStats}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>📊</Text>
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
              Henüz yeterli veri yok. Mesaj ekledikçe burada istatistikleriniz görünecek.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: SPACING.lg, paddingBottom: 40 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md, marginBottom: SPACING.lg },
  infoCard: {
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    alignItems: 'center',
  },
  infoLabel: { fontSize: 12, fontWeight: '600', letterSpacing: 0.5, marginBottom: 4 },
  infoValue: { fontSize: 17, fontWeight: '700' },
  section: {
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: SPACING.lg },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md },
  barLabel: { flexDirection: 'row', alignItems: 'center', width: 90, gap: 6 },
  barLabelText: { fontSize: 13, fontWeight: '500' },
  barTrack: { flex: 1, height: 10, borderRadius: 5, marginHorizontal: SPACING.sm, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 5 },
  barCount: { width: 28, textAlign: 'right', fontSize: 14, fontWeight: '700' },
  chartContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 150 },
  chartBar: { flex: 1, alignItems: 'center' },
  chartValue: { fontSize: 12, fontWeight: '700', marginBottom: 4 },
  chartBarTrack: { width: 24, height: 100, borderRadius: 12, overflow: 'hidden', justifyContent: 'flex-end' },
  chartBarFill: { width: '100%', borderRadius: 12 },
  chartLabel: { fontSize: 10, fontWeight: '500', marginTop: 6 },
  emptyStats: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
});

export default StatisticsScreen;
