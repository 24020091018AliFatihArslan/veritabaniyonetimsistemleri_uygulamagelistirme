/**
 * components/message/MessageCard.tsx
 *
 * Mesaj kartı — swipe destekli, favori ikonu, kategori badge, pin göstergesi.
 * Sola kaydır → Sil, Sağa kaydır → Favori toggle.
 * React.memo ile FlatList performansı optimize edilir.
 */

import React, { useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated as RNAnimated } from 'react-native';
import Animated, { FadeInDown, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Swipeable } from 'react-native-gesture-handler';
import { Message } from '../../types';
import { getCategoryById } from '../../constants/categories';
import { getRelativeTime } from '../../utils/dateFormatter';
import { useTheme } from '../../context/ThemeContext';
import { RADIUS, SPACING, SHADOW } from '../../constants/layout';

interface MessageCardProps {
  message: Message;
  index: number;
  onPress: (id: number) => void;
  onDelete: (id: number) => void;
  onToggleFavorite: (id: number) => void;
}

const MessageCard: React.FC<MessageCardProps> = React.memo(({
  message,
  index,
  onPress,
  onDelete,
  onToggleFavorite,
}) => {
  const { colors } = useTheme();
  const swipeableRef = useRef<Swipeable>(null);
  const category = getCategoryById(message.category);

  const preview = message.content.length > 90
    ? message.content.substring(0, 90) + '...'
    : message.content;

  // ─── Swipe Actions ──────────────────────────────────────────

  /** Sağ taraf: Sil butonu */
  const renderRightActions = useCallback(
    (_progress: RNAnimated.AnimatedInterpolation<number>, dragX: RNAnimated.AnimatedInterpolation<number>) => {
      const scale = dragX.interpolate({
        inputRange: [-100, 0],
        outputRange: [1, 0.5],
        extrapolate: 'clamp',
      });
      return (
        <TouchableOpacity
          style={styles.deleteAction}
          onPress={() => {
            swipeableRef.current?.close();
            onDelete(message.id);
          }}
        >
          <RNAnimated.Text style={[styles.actionIcon, { transform: [{ scale }] }]}>
            🗑️
          </RNAnimated.Text>
          <RNAnimated.Text style={[styles.actionText, { transform: [{ scale }] }]}>
            Sil
          </RNAnimated.Text>
        </TouchableOpacity>
      );
    },
    [message.id, onDelete]
  );

  /** Sol taraf: Favori butonu */
  const renderLeftActions = useCallback(
    (_progress: RNAnimated.AnimatedInterpolation<number>, dragX: RNAnimated.AnimatedInterpolation<number>) => {
      const scale = dragX.interpolate({
        inputRange: [0, 100],
        outputRange: [0.5, 1],
        extrapolate: 'clamp',
      });
      return (
        <TouchableOpacity
          style={[styles.favoriteAction, { backgroundColor: message.favorite ? '#F59E0B' : '#EF4444' }]}
          onPress={() => {
            swipeableRef.current?.close();
            onToggleFavorite(message.id);
          }}
        >
          <RNAnimated.Text style={[styles.actionIcon, { transform: [{ scale }] }]}>
            {message.favorite ? '💔' : '❤️'}
          </RNAnimated.Text>
          <RNAnimated.Text style={[styles.actionText, { transform: [{ scale }] }]}>
            {message.favorite ? 'Çıkar' : 'Favori'}
          </RNAnimated.Text>
        </TouchableOpacity>
      );
    },
    [message.id, message.favorite, onToggleFavorite]
  );

  // ─── Render ────────────────────────────────────────────────────

  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index * 60, 360)).springify()}>
      <Swipeable
        ref={swipeableRef}
        renderRightActions={renderRightActions}
        renderLeftActions={renderLeftActions}
        overshootRight={false}
        overshootLeft={false}
        friction={2}
      >
        <TouchableOpacity
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderLeftColor: message.color_label || colors.border,
              borderLeftWidth: message.color_label ? 4 : 1,
            },
            SHADOW.light,
          ]}
          onPress={() => onPress(message.id)}
          activeOpacity={0.7}
        >
          {/* Header: Kategori badge + Pin + Favori + Tarih */}
          <View style={styles.header}>
            <View style={styles.badges}>
              {/* Pin göstergesi */}
              {message.is_pinned === 1 && (
                <View style={[styles.pinBadge, { backgroundColor: colors.warningLight }]}>
                  <Text style={styles.pinIcon}>📌</Text>
                </View>
              )}
              {/* Kategori badge */}
              <View style={[styles.categoryBadge, { backgroundColor: category.color + '18' }]}>
                <Text style={styles.categoryIcon}>{category.icon}</Text>
                <Text style={[styles.categoryText, { color: category.color }]}>
                  {category.label}
                </Text>
              </View>
            </View>

            <View style={styles.headerRight}>
              {/* Favori kalp */}
              <TouchableOpacity
                onPress={() => onToggleFavorite(message.id)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.favoriteIcon}>
                  {message.favorite ? '❤️' : '🤍'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Başlık */}
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {message.title}
          </Text>

          {/* İçerik önizleme */}
          <Text style={[styles.content, { color: colors.textSecondary }]} numberOfLines={2}>
            {preview}
          </Text>

          {/* Footer: tarih */}
          <View style={[styles.footer, { borderTopColor: colors.borderLight }]}>
            <Text style={[styles.dateText, { color: colors.textTertiary }]}>
              {getRelativeTime(message.created_at)}
            </Text>
            <Text style={[styles.detailHint, { color: colors.primary }]}>
              Detay →
            </Text>
          </View>
        </TouchableOpacity>
      </Swipeable>
    </Animated.View>
  );
});

MessageCard.displayName = 'MessageCard';

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginHorizontal: SPACING.lg,
    marginVertical: 5,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  badges: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pinBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pinIcon: { fontSize: 12 },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  categoryIcon: { fontSize: 11, marginRight: 4 },
  categoryText: { fontSize: 11, fontWeight: '600' },
  favoriteIcon: { fontSize: 18 },
  title: { fontSize: 17, fontWeight: '700', marginBottom: 6, letterSpacing: 0.2 },
  content: { fontSize: 14, lineHeight: 20, marginBottom: SPACING.md },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: SPACING.sm,
  },
  dateText: { fontSize: 12, fontWeight: '500' },
  detailHint: { fontSize: 12, fontWeight: '600' },
  // Swipe actions
  deleteAction: {
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    marginVertical: 5,
    borderRadius: RADIUS.lg,
    marginRight: SPACING.lg,
  },
  favoriteAction: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    marginVertical: 5,
    borderRadius: RADIUS.lg,
    marginLeft: SPACING.lg,
  },
  actionIcon: { fontSize: 22, marginBottom: 4 },
  actionText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
});

export default MessageCard;
