/**
 * hooks/useDebounce.ts
 *
 * Debounce custom hook.
 * Hızlı değişen değerleri (arama girişi gibi) geciktirerek
 * gereksiz veritabanı sorgularını önler.
 *
 * Çalışma Prensibi:
 * 1. Kullanıcı her tuşa bastığında value değişir
 * 2. useEffect içindeki setTimeout delay kadar bekler
 * 3. Kullanıcı delay süresi içinde yeni tuşa basarsa eski timer iptal edilir
 * 4. Kullanıcı durunca (delay geçince) debouncedValue güncellenir
 */

import { useState, useEffect } from 'react';

/**
 * @param value - Geciktirilecek değer
 * @param delay - Gecikme süresi (ms), varsayılan 300ms
 * @returns Geciktirilmiş değer
 *
 * @example
 * const debouncedSearch = useDebounce(searchQuery, 300);
 * useEffect(() => {
 *   // Bu sadece kullanıcı yazmayı bıraktıktan 300ms sonra çalışır
 *   fetchResults(debouncedSearch);
 * }, [debouncedSearch]);
 */
export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // delay ms sonra değeri güncelle
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup: value değiştiğinde önceki timer'ı iptal et
    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}
