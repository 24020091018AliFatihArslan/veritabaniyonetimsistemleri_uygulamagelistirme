/**
 * utils/dateFormatter.ts
 *
 * Tarih formatlama yardımcı fonksiyonları.
 * ISO 8601 tarih stringlerini kullanıcı dostu Türkçe formata çevirir.
 */

const MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];

const DAYS = [
  'Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi',
];

/** ISO → "21 Mayıs 2026" */
export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** ISO → "21 Mayıs 2026, 17:30" */
export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  const h = date.getHours().toString().padStart(2, '0');
  const m = date.getMinutes().toString().padStart(2, '0');
  return `${formatDate(isoString)}, ${h}:${m}`;
}

/** ISO → "Çarşamba, 21 Mayıs" */
export function formatDayMonth(isoString: string): string {
  const date = new Date(isoString);
  return `${DAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/** ISO → "21 May" (kısa) */
export function formatShortDate(isoString: string): string {
  const date = new Date(isoString);
  return `${date.getDate()} ${MONTHS[date.getMonth()].substring(0, 3)}`;
}

/** Göreceli zaman: "Az önce", "3 saat önce", "2 gün önce" */
export function getRelativeTime(isoString: string): string {
  const now = new Date();
  const date = new Date(isoString);
  const diffMs = now.getTime() - date.getTime();

  const diffMin = Math.floor(diffMs / 60000);
  const diffHour = Math.floor(diffMs / 3600000);
  const diffDay = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return 'Az önce';
  if (diffMin < 60) return `${diffMin} dk önce`;
  if (diffHour < 24) return `${diffHour} saat önce`;
  if (diffDay < 7) return `${diffDay} gün önce`;
  return formatDate(isoString);
}
