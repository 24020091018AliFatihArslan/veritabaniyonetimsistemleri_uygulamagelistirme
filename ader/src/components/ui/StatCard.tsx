/**
 * components/ui/StatCard.tsx
 *
 * İstatistik kartı bileşeni — rakamları görsel olarak sunar.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';
import { RADIUS, SPACING, SHADOW } from '../../constants/layout';

interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  color: string;
  index?: number;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, color, index = 0 }) => {
  const { colors } = useTheme();

  return (
    <Animated.View
      entering={FadeInUp.delay(index * 100).springify()}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, SHADOW.light]}
    >
      <View style={[styles.iconContainer, { backgroundColor: color + '18' }]}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.label, { color: colors.textTertiary }]}>{label}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1,
    minWidth: '45%',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  icon: { fontSize: 20 },
  value: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  label: { fontSize: 12, fontWeight: '500', marginTop: 2, letterSpacing: 0.3 },
});

export default StatCard;
