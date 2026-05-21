/**
 * screens/DetailScreen.tsx
 *
 * Mesaj detay/düzenleme ekranı.
 * Görüntüleme, düzenleme, güncelleme, silme, favori toggle, pin toggle.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { HomeStackParamList, Message } from '../types';
import { getMessageById, updateMessage, deleteMessage, toggleFavorite, togglePin } from '../database/db';
import { getCategoryById, CATEGORIES, COLOR_LABELS, DEFAULT_CATEGORY } from '../constants/categories';
import { formatDateTime } from '../utils/dateFormatter';
import { useTheme } from '../context/ThemeContext';
import { RADIUS, SPACING, SHADOW } from '../constants/layout';

type NavProp = NativeStackNavigationProp<HomeStackParamList, 'Detail'>;
type RouteP = RouteProp<HomeStackParamList, 'Detail'>;

interface DetailScreenProps {
  navigation: NavProp;
  route: RouteP;
}

const DetailScreen: React.FC<DetailScreenProps> = ({ navigation, route }) => {
  const { messageId } = route.params;
  const { colors } = useTheme();

  const [message, setMessage] = useState<Message | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCategory, setEditCategory] = useState(DEFAULT_CATEGORY);
  const [editColor, setEditColor] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getMessageById(messageId);
        if (data) {
          setMessage(data);
          setEditTitle(data.title);
          setEditContent(data.content);
          setEditCategory(data.category);
          setEditColor(data.color_label);
        }
      } catch (error) {
        Alert.alert('Hata', 'Mesaj yüklenemedi.');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [messageId]);

  const handleStartEdit = useCallback(() => {
    if (message) {
      setEditTitle(message.title);
      setEditContent(message.content);
      setEditCategory(message.category);
      setEditColor(message.color_label);
      setIsEditing(true);
    }
  }, [message]);

  const handleCancelEdit = useCallback(() => {
    if (message) {
      setEditTitle(message.title);
      setEditContent(message.content);
      setEditCategory(message.category);
      setEditColor(message.color_label);
    }
    setIsEditing(false);
  }, [message]);

  const handleUpdate = useCallback(async () => {
    if (!editTitle.trim()) return Alert.alert('Uyarı', 'Başlık boş bırakılamaz.');
    if (!editContent.trim()) return Alert.alert('Uyarı', 'İçerik boş bırakılamaz.');

    setIsSaving(true);
    try {
      await updateMessage({
        id: messageId,
        title: editTitle.trim(),
        content: editContent.trim(),
        category: editCategory,
        color_label: editColor,
      });
      setIsEditing(false);
      Alert.alert('Başarılı', 'Mesaj güncellendi.', [
        { text: 'Tamam', onPress: () => navigation.goBack() },
      ]);
    } catch {
      Alert.alert('Hata', 'Mesaj güncellenirken bir hata oluştu.');
    } finally {
      setIsSaving(false);
    }
  }, [messageId, editTitle, editContent, editCategory, editColor, navigation]);

  const handleDelete = useCallback(() => {
    Alert.alert('Mesajı Sil', 'Bu mesajı silmek istediğinize emin misiniz?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteMessage(messageId);
            navigation.goBack();
          } catch {
            Alert.alert('Hata', 'Mesaj silinirken bir hata oluştu.');
          }
        },
      },
    ]);
  }, [messageId, navigation]);

  const handleFavToggle = useCallback(async () => {
    await toggleFavorite(messageId);
    const updated = await getMessageById(messageId);
    if (updated) setMessage(updated);
  }, [messageId]);

  const handlePinToggle = useCallback(async () => {
    await togglePin(messageId);
    const updated = await getMessageById(messageId);
    if (updated) setMessage(updated);
  }, [messageId]);

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!message) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.center}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>⚠️</Text>
          <Text style={[styles.errorText, { color: colors.textSecondary }]}>Mesaj bulunamadı.</Text>
          <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: colors.primary }]} onPress={() => navigation.goBack()}>
            <Text style={styles.primaryBtnText}>Geri Dön</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const category = getCategoryById(message.category);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Üst bilgi: Tarih + Kategori + Favori + Pin */}
          <Animated.View entering={FadeInUp.duration(400)} style={styles.metaRow}>
            <View style={[styles.dateBadge, { backgroundColor: colors.primaryLight }]}>
              <Text style={{ fontSize: 13 }}>📅</Text>
              <Text style={[styles.dateText, { color: colors.primary }]}>
                {formatDateTime(message.created_at)}
              </Text>
            </View>
            <View style={styles.metaActions}>
              <TouchableOpacity onPress={handlePinToggle} style={[styles.metaBtn, { backgroundColor: colors.inputBg }]}>
                <Text style={{ fontSize: 16 }}>{message.is_pinned ? '📌' : '📍'}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleFavToggle} style={[styles.metaBtn, { backgroundColor: colors.inputBg }]}>
                <Text style={{ fontSize: 16 }}>{message.favorite ? '❤️' : '🤍'}</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Kategori badge */}
          <View style={[styles.catBadge, { backgroundColor: category.color + '18' }]}>
            <Text style={{ fontSize: 13 }}>{category.icon}</Text>
            <Text style={[styles.catText, { color: category.color }]}>{category.label}</Text>
          </View>

          {isEditing ? (
            /* ─── Düzenleme Modu ─── */
            <>
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>BAŞLIK</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.primary }]}
                  value={editTitle}
                  onChangeText={setEditTitle}
                  maxLength={100}
                  autoFocus
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>İÇERİK</Text>
                <TextInput
                  style={[styles.input, styles.contentInput, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.primary }]}
                  value={editContent}
                  onChangeText={setEditContent}
                  multiline
                  textAlignVertical="top"
                />
              </View>

              {/* Kategori seçimi */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>KATEGORİ</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  {CATEGORIES.map((c) => (
                    <TouchableOpacity
                      key={c.id}
                      style={[styles.chip, { backgroundColor: editCategory === c.id ? colors.primary : colors.inputBg, borderColor: editCategory === c.id ? colors.primary : colors.border }]}
                      onPress={() => setEditCategory(c.id)}
                    >
                      <Text style={{ fontSize: 13, fontWeight: '600', color: editCategory === c.id ? '#FFF' : colors.textSecondary }}>
                        {c.icon} {c.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* Renk etiketi */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>RENK ETİKETİ</Text>
                <View style={styles.colorRow}>
                  {COLOR_LABELS.map((cl) => (
                    <TouchableOpacity
                      key={cl.label}
                      style={[styles.colorDot, { backgroundColor: cl.color || colors.inputBg, borderWidth: editColor === cl.color ? 2 : 0, borderColor: colors.text }]}
                      onPress={() => setEditColor(cl.color)}
                    >
                      {cl.color === '' && <Text style={{ fontSize: 12, color: colors.textTertiary }}>✕</Text>}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.editActions}>
                <TouchableOpacity style={[styles.cancelBtn, { backgroundColor: colors.inputBg }]} onPress={handleCancelEdit}>
                  <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>İptal</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.primaryBtn, { backgroundColor: colors.primary, opacity: isSaving ? 0.6 : 1 }]}
                  onPress={handleUpdate}
                  disabled={isSaving}
                >
                  <Text style={styles.primaryBtnText}>{isSaving ? 'Kaydediliyor...' : 'Güncelle'}</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            /* ─── Görüntüleme Modu ─── */
            <>
              <Animated.Text entering={FadeInUp.delay(100).duration(400)} style={[styles.viewTitle, { color: colors.text }]}>
                {message.title}
              </Animated.Text>

              <Animated.View entering={FadeInUp.delay(200).duration(400)} style={[styles.contentCard, { backgroundColor: colors.card, borderColor: colors.border }, SHADOW.light]}>
                <Text style={[styles.viewContent, { color: colors.textSecondary }]}>
                  {message.content}
                </Text>
              </Animated.View>

              <Animated.View entering={FadeInUp.delay(300).duration(400)} style={styles.actions}>
                <TouchableOpacity
                  style={[styles.primaryBtn, { backgroundColor: colors.primary }, SHADOW.colored(colors.primary)]}
                  onPress={handleStartEdit}
                  activeOpacity={0.8}
                >
                  <Text style={{ fontSize: 15, marginRight: 6 }}>✏️</Text>
                  <Text style={styles.primaryBtnText}>Düzenle</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.dangerBtn, { backgroundColor: colors.dangerLight, borderColor: colors.danger + '40' }]}
                  onPress={handleDelete}
                  activeOpacity={0.8}
                >
                  <Text style={{ fontSize: 15, marginRight: 6 }}>🗑️</Text>
                  <Text style={[styles.dangerBtnText, { color: colors.danger }]}>Sil</Text>
                </TouchableOpacity>
              </Animated.View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { fontSize: 17, fontWeight: '600', marginBottom: 20 },
  scrollContent: { padding: SPACING.xl, paddingBottom: 40 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  dateBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADIUS.sm, gap: 6 },
  dateText: { fontSize: 13, fontWeight: '600' },
  metaActions: { flexDirection: 'row', gap: 8 },
  metaBtn: { width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center' },
  catBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.full, alignSelf: 'flex-start', marginBottom: SPACING.lg, gap: 5 },
  catText: { fontSize: 13, fontWeight: '600' },
  viewTitle: { fontSize: 26, fontWeight: '800', marginBottom: SPACING.lg, letterSpacing: -0.3, lineHeight: 32 },
  contentCard: { borderRadius: RADIUS.lg, padding: SPACING.xl, marginBottom: SPACING.xxl, borderWidth: 1 },
  viewContent: { fontSize: 16, lineHeight: 26, letterSpacing: 0.2 },
  actions: { flexDirection: 'row', gap: 12 },
  primaryBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: RADIUS.lg },
  primaryBtnText: { fontSize: 16, color: '#FFF', fontWeight: '700' },
  dangerBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: RADIUS.lg, borderWidth: 1 },
  dangerBtnText: { fontSize: 16, fontWeight: '700' },
  cancelBtn: { flex: 1, paddingVertical: 16, borderRadius: RADIUS.lg, alignItems: 'center' },
  cancelBtnText: { fontSize: 16, fontWeight: '700' },
  editActions: { flexDirection: 'row', gap: 12, marginTop: SPACING.sm },
  inputGroup: { marginBottom: SPACING.xl },
  label: { fontSize: 12, fontWeight: '700', marginBottom: 8, letterSpacing: 1 },
  input: { borderRadius: RADIUS.md, padding: SPACING.lg, fontSize: 16, borderWidth: 2 },
  contentInput: { minHeight: 180, lineHeight: 22 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.xl, borderWidth: 1 },
  colorRow: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  colorDot: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
});

export default DetailScreen;
