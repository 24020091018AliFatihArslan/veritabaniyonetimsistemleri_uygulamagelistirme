/**
 * constants/categories.ts
 *
 * Uygulama kategori tanımlamaları.
 * Her kategorinin benzersiz id, etiket, ikon ve rengi vardır.
 */

import { Category } from '../types';

export const CATEGORIES: Category[] = [
  { id: 'kisisel',  label: 'Kişisel',  icon: '👤', color: '#2563EB' },
  { id: 'is',       label: 'İş',       icon: '💼', color: '#7C3AED' },
  { id: 'okul',     label: 'Okul',     icon: '📚', color: '#059669' },
  { id: 'fikirler', label: 'Fikirler', icon: '💡', color: '#D97706' },
  { id: 'gunluk',   label: 'Günlük',   icon: '📝', color: '#DC2626' },
];

/** Varsayılan kategori */
export const DEFAULT_CATEGORY = 'kisisel';

/** Kategori ID'sine göre kategori bilgisini döner */
export function getCategoryById(id: string): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

/** Renk etiketi seçenekleri */
export const COLOR_LABELS = [
  { label: 'Yok',    color: '' },
  { label: 'Kırmızı', color: '#EF4444' },
  { label: 'Turuncu', color: '#F97316' },
  { label: 'Sarı',    color: '#EAB308' },
  { label: 'Yeşil',   color: '#22C55E' },
  { label: 'Mavi',    color: '#3B82F6' },
  { label: 'Mor',     color: '#8B5CF6' },
];
