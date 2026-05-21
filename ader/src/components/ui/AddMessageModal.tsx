/**
 * components/ui/AddMessageModal.tsx
 *
 * Yeni mesaj ekleme modal'ı — gelişmiş form validasyonu,
 * kategori seçimi, renk etiketi ve KeyboardAvoidingView.
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Modal, StyleSheet,
  KeyboardAvoidingView, Platform, Alert, ScrollView, BackHandler
} from 'react-native';
import { NewMessage, ValidationError } from '../../types';
import { useTheme } from '../../context/ThemeContext';
import { CATEGORIES, DEFAULT_CATEGORY, COLOR_LABELS } from '../../constants/categories';
import { RADIUS, SPACING } from '../../constants/layout';

interface AddMessageModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (message: NewMessage) => Promise<void>;
}

const AddMessageModal: React.FC<AddMessageModalProps> = ({ visible, onClose, onSave }) => {
  const { colors } = useTheme();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState(DEFAULT_CATEGORY);
  const [colorLabel, setColorLabel] = useState('');
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  /** Form validasyonu — min/max karakter kontrolü */
  const validate = useCallback((): boolean => {
    const errs: ValidationError[] = [];

    if (!title.trim()) {
      errs.push({ field: 'title', message: 'Başlık zorunludur' });
    } else if (title.trim().length < 2) {
      errs.push({ field: 'title', message: 'Başlık en az 2 karakter olmalı' });
    } else if (title.trim().length > 100) {
      errs.push({ field: 'title', message: 'Başlık en fazla 100 karakter olabilir' });
    }

    if (!content.trim()) {
      errs.push({ field: 'content', message: 'İçerik zorunludur' });
    } else if (content.trim().length < 3) {
      errs.push({ field: 'content', message: 'İçerik en az 3 karakter olmalı' });
    }

    setErrors(errs);
    return errs.length === 0;
  }, [title, content]);

  const getFieldError = (field: string): string | undefined =>
    errors.find((e) => e.field === field)?.message;

  const handleSave = async () => {
    if (!validate()) return;

    setIsSaving(true);
    try {
      await onSave({ title: title.trim(), content: content.trim(), category, color_label: colorLabel });
      resetForm();
      onClose();
    } catch (error: any) {
      console.error('Save error:', error);
      Alert.alert('Hata', `Mesaj kaydedilirken bir hata oluştu: ${error?.message || String(error)}`);
    } finally {
      setIsSaving(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setCategory(DEFAULT_CATEGORY);
    setColorLabel('');
    setErrors([]);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const titleError = getFieldError('title');
  const contentError = getFieldError('content');
  const isFormValid = title.trim().length >= 2 && content.trim().length >= 3;

  useEffect(() => {
    if (visible && Platform.OS === 'android') {
      const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
        handleClose();
        return true;
      });
      return () => backHandler.remove();
    }
  }, [visible, handleClose]);

  const modalContent = (
      <KeyboardAvoidingView
        style={[styles.container, { backgroundColor: colors.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={handleClose} style={styles.headerBtn}>
            <Text style={[styles.cancelText, { color: colors.textSecondary }]}>İptal</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Yeni Mesaj</Text>
          <TouchableOpacity
            onPress={handleSave}
            style={styles.headerBtn}
            disabled={isSaving || !isFormValid}
          >
            <Text style={[
              styles.saveText,
              { color: isSaving || !isFormValid ? colors.textTertiary : colors.primary },
            ]}>
              {isSaving ? 'Kaydediliyor...' : 'Kaydet'}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.form} contentContainerStyle={styles.formContent} keyboardShouldPersistTaps="handled">
          {/* Başlık */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>BAŞLIK</Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.inputBg,
                  color: colors.text,
                  borderColor: titleError ? colors.danger : colors.border,
                },
              ]}
              placeholder="Mesajınıza bir başlık verin..."
              placeholderTextColor={colors.textTertiary}
              value={title}
              onChangeText={(t) => { setTitle(t); setErrors((p) => p.filter((e) => e.field !== 'title')); }}
              maxLength={100}
              autoFocus
            />
            {titleError && <Text style={[styles.error, { color: colors.danger }]}>{titleError}</Text>}
          </View>

          {/* İçerik */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>İÇERİK</Text>
            <TextInput
              style={[
                styles.input,
                styles.contentInput,
                {
                  backgroundColor: colors.inputBg,
                  color: colors.text,
                  borderColor: contentError ? colors.danger : colors.border,
                },
              ]}
              placeholder="Mesajınızı buraya yazın..."
              placeholderTextColor={colors.textTertiary}
              value={content}
              onChangeText={(t) => { setContent(t); setErrors((p) => p.filter((e) => e.field !== 'content')); }}
              multiline
              textAlignVertical="top"
              maxLength={2000}
            />
            {contentError && <Text style={[styles.error, { color: colors.danger }]}>{contentError}</Text>}
            <Text style={[styles.charCount, { color: colors.textTertiary }]}>
              {content.length}/2000
            </Text>
          </View>

          {/* Kategori Seçimi */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>KATEGORİ</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: category === cat.id ? colors.primary : colors.inputBg,
                      borderColor: category === cat.id ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setCategory(cat.id)}
                >
                  <Text style={[styles.chipText, { color: category === cat.id ? '#FFF' : colors.textSecondary }]}>
                    {cat.icon} {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Renk Etiketi */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>RENK ETİKETİ</Text>
            <View style={styles.colorRow}>
              {COLOR_LABELS.map((cl) => (
                <TouchableOpacity
                  key={cl.label}
                  style={[
                    styles.colorDot,
                    {
                      backgroundColor: cl.color || colors.inputBg,
                      borderColor: colorLabel === cl.color ? colors.text : 'transparent',
                      borderWidth: colorLabel === cl.color ? 2 : 0,
                    },
                  ]}
                  onPress={() => setColorLabel(cl.color)}
                >
                  {cl.color === '' && <Text style={{ fontSize: 12, color: colors.textTertiary }}>✕</Text>}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
  );

  if (Platform.OS === 'android') {
    if (!visible) return null;
    return <View style={[StyleSheet.absoluteFill, { zIndex: 9999, elevation: 9999 }]}>{modalContent}</View>;
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleClose}>
      {modalContent}
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: Platform.OS === 'ios' ? 16 : 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerBtn: { paddingVertical: 6, minWidth: 80 },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  cancelText: { fontSize: 16, fontWeight: '500' },
  saveText: { fontSize: 16, fontWeight: '700', textAlign: 'right' },
  form: { flex: 1 },
  formContent: { padding: SPACING.xl },
  inputGroup: { marginBottom: SPACING.xl },
  label: { fontSize: 12, fontWeight: '700', marginBottom: 8, letterSpacing: 1 },
  input: {
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    fontSize: 16,
    borderWidth: 1,
  },
  contentInput: { minHeight: 150, lineHeight: 22 },
  error: { fontSize: 12, marginTop: 4, fontWeight: '500' },
  charCount: { fontSize: 12, textAlign: 'right', marginTop: 4 },
  chips: { gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.xl, borderWidth: 1 },
  chipText: { fontSize: 13, fontWeight: '600' },
  colorRow: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default AddMessageModal;
