/**
 * components/ui/FilterBar.tsx
 *
 * Filtre çubuğu — Tümü / Favoriler / Sabitlenmiş seçenekleri.
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { FilterMode } from '../../types';
import { RADIUS, SPACING } from '../../constants/layout';

interface FilterBarProps {
  current: FilterMode;
  onChange: (mode: FilterMode) => void;
}

const FILTERS: { mode: FilterMode; label: string; icon: string }[] = [
  { mode: 'all', label: 'Tümü', icon: '📋' },
  { mode: 'favorites', label: 'Favoriler', icon: '❤️' },
  { mode: 'pinned', label: 'Sabit', icon: '📌' },
];

const FilterBar: React.FC<FilterBarProps> = ({ current, onChange }) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {FILTERS.map((f) => {
        const active = current === f.mode;
        return (
          <TouchableOpacity
            key={f.mode}
            style={[
              styles.tab,
              {
                backgroundColor: active ? colors.primary : 'transparent',
                borderColor: active ? colors.primary : colors.border,
              },
            ]}
            onPress={() => onChange(f.mode)}
            activeOpacity={0.7}
          >
            <Text style={styles.tabIcon}>{f.icon}</Text>
            <Text style={[styles.tabText, { color: active ? '#FFF' : colors.textSecondary }]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xs,
    gap: SPACING.sm,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
  },
  tabIcon: { fontSize: 12, marginRight: 5 },
  tabText: { fontSize: 13, fontWeight: '600' },
});

export default FilterBar;
