/**
 * components/ui/CategoryPicker.tsx
 *
 * Yatay kaydırılabilir kategori seçici.
 * Hem mesaj ekleme formunda hem de filtre olarak kullanılır.
 */

import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { CATEGORIES } from '../../constants/categories';
import { RADIUS, SPACING } from '../../constants/layout';

interface CategoryPickerProps {
  selected: string;
  onSelect: (id: string) => void;
  showAll?: boolean; // "Tümü" seçeneği göster (filtre modu)
}

const CategoryPicker: React.FC<CategoryPickerProps> = ({
  selected,
  onSelect,
  showAll = false,
}) => {
  const { colors } = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {/* Tümü seçeneği (sadece filtre modunda) */}
      {showAll && (
        <TouchableOpacity
          style={[
            styles.chip,
            {
              backgroundColor: selected === 'all' ? colors.primary : colors.inputBg,
              borderColor: selected === 'all' ? colors.primary : colors.border,
            },
          ]}
          onPress={() => onSelect('all')}
          activeOpacity={0.7}
        >
          <Text style={[
            styles.chipText,
            { color: selected === 'all' ? '#FFF' : colors.textSecondary },
          ]}>
            📋 Tümü
          </Text>
        </TouchableOpacity>
      )}

      {CATEGORIES.map((cat) => {
        const isSelected = selected === cat.id;
        return (
          <TouchableOpacity
            key={cat.id}
            style={[
              styles.chip,
              {
                backgroundColor: isSelected ? colors.primary : colors.inputBg,
                borderColor: isSelected ? colors.primary : colors.border,
              },
            ]}
            onPress={() => onSelect(cat.id)}
            activeOpacity={0.7}
          >
            <Text style={[
              styles.chipText,
              { color: isSelected ? '#FFF' : colors.textSecondary },
            ]}>
              {cat.icon} {cat.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});

export default CategoryPicker;
