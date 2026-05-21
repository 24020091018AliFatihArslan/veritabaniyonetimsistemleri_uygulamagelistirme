/**
 * components/ui/SearchBar.tsx
 *
 * Gelişmiş arama çubuğu — gerçek zamanlı filtreleme.
 * Debounce, useMessages hook'unda uygulanır.
 */

import React from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { RADIUS, SPACING } from '../../constants/layout';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ value, onChangeText }) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.container]}>
      <View style={[styles.wrapper, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
        <Text style={styles.icon}>🔍</Text>
        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholder="Mesajlarda ara..."
          placeholderTextColor={colors.textTertiary}
          value={value}
          onChangeText={onChangeText}
          returnKeyType="search"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
        {value.length > 0 && (
          <TouchableOpacity
            onPress={() => onChangeText('')}
            style={[styles.clearBtn, { backgroundColor: colors.border }]}
          >
            <Text style={[styles.clearText, { color: colors.textSecondary }]}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm },
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    height: 44,
    borderWidth: 1,
  },
  icon: { fontSize: 14, marginRight: 8 },
  input: { flex: 1, fontSize: 15, letterSpacing: 0.2 },
  clearBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  clearText: { fontSize: 10, fontWeight: '700' },
});

export default SearchBar;
