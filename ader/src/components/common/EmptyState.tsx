/**
 * components/common/EmptyState.tsx
 *
 * Premium boş durum bileşeni.
 * Animasyonlu ikon, açıklama ve aksiyon butonu içerir.
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';
import { RADIUS, SPACING } from '../../constants/layout';

interface EmptyStateProps {
  title?: string;
  subtitle?: string;
  icon?: string;
  actionLabel?: string;
  onAction?: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'Henüz mesaj eklenmedi',
  subtitle = 'Yeni bir mesaj ekleyerek başlayın!',
  icon = '📝',
  actionLabel,
  onAction,
}) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {/* Animasyonlu ikon dairesi */}
      <Animated.View
        entering={FadeInDown.duration(600).springify()}
        style={[styles.iconOuter, { backgroundColor: colors.primaryLight }]}
      >
        <View style={[styles.iconInner, { backgroundColor: colors.surface }]}>
          <Text style={styles.icon}>{icon}</Text>
        </View>
      </Animated.View>

      {/* Başlık */}
      <Animated.Text
        entering={FadeInUp.delay(200).duration(400)}
        style={[styles.title, { color: colors.text }]}
      >
        {title}
      </Animated.Text>

      {/* Alt metin */}
      <Animated.Text
        entering={FadeInUp.delay(350).duration(400)}
        style={[styles.subtitle, { color: colors.textTertiary }]}
      >
        {subtitle}
      </Animated.Text>

      {/* Aksiyon butonu */}
      {actionLabel && onAction && (
        <Animated.View entering={FadeInUp.delay(500).duration(400)}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={onAction}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>{actionLabel}</Text>
          </TouchableOpacity>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 60,
  },
  iconOuter: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  iconInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: { fontSize: 34 },
  title: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: SPACING.sm,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.xxl,
  },
  button: {
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: RADIUS.lg,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});

export default EmptyState;
