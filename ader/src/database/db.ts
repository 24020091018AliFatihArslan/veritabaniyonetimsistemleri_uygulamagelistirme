/**
 * database/db.ts
 *
 * SQLite veritabanı işlemleri — tüm CRUD ve istatistik sorguları.
 * Migration sistemi ile mevcut tabloyu yeni kolonlarla günceller.
 *
 * ─── Migration Stratejisi ───────────────────────────────────────────
 * SQLite'ta ALTER TABLE ADD COLUMN IF NOT EXISTS yoktur.
 * Bu yüzden her yeni kolon ekleme try/catch ile sarmalanır.
 * Kolon zaten varsa hata yakalanır ve devam edilir.
 * ─────────────────────────────────────────────────────────────────────
 */

import * as SQLite from 'expo-sqlite';
import { Message, NewMessage, UpdateMessagePayload, MessageStats, CategoryCount, DailyCount } from '../types';
import { Logger } from '../utils/logger';

const DB_NAME = 'messages.db';

// Veritabanı bağlantısını senkron açıyoruz
const db = SQLite.openDatabaseSync(DB_NAME);

// ─── Veritabanı Başlatma ve Migration ───────────────────────────────

/**
 * Veritabanını başlatır, tablo oluşturur ve migration uygular.
 */
export async function initDatabase(): Promise<void> {
  // Eski Asenkron API yerine tamamen Senkron API kullanarak Race Condition çökmelerini engelliyoruz.
  db.execSync(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      favorite INTEGER DEFAULT 0,
      category TEXT DEFAULT 'kisisel',
      is_pinned INTEGER DEFAULT 0,
      color_label TEXT DEFAULT ''
    );
  `);
  
  // Migration
  const migrations = [
    "ALTER TABLE messages ADD COLUMN favorite INTEGER DEFAULT 0;",
    "ALTER TABLE messages ADD COLUMN category TEXT DEFAULT 'kisisel';",
    "ALTER TABLE messages ADD COLUMN is_pinned INTEGER DEFAULT 0;",
    "ALTER TABLE messages ADD COLUMN color_label TEXT DEFAULT '';",
  ];

  for (const sql of migrations) {
    try {
      db.execSync(sql);
    } catch {
      // Kolon zaten varsa hata verir — güvenle atla
    }
  }

  Logger.success('Database', 'Veritabanı başarıyla başlatıldı ve senkronize edildi');
}

// ─── CRUD İşlemleri ─────────────────────────────────────────────────

/** Tüm mesajları getirir. Pinlenenler ve favoriler üstte sıralanır. */
export async function getMessages(): Promise<Message[]> {
  return db.getAllSync<Message>(
    `SELECT * FROM messages
     ORDER BY is_pinned DESC, favorite DESC, created_at DESC;`
  );
}

/** Belirli bir kategori veya filtreye göre mesajları getirir */
export async function getFilteredMessages(
  filterMode: 'all' | 'favorites' | 'pinned',
  category?: string
): Promise<Message[]> {
  let sql = 'SELECT * FROM messages WHERE 1=1';
  const params: (string | number)[] = [];

  if (filterMode === 'favorites') {
    sql += ' AND favorite = 1';
  } else if (filterMode === 'pinned') {
    sql += ' AND is_pinned = 1';
  }

  if (category && category !== 'all') {
    sql += ' AND category = ?';
    params.push(category);
  }

  sql += ' ORDER BY is_pinned DESC, favorite DESC, created_at DESC;';
  return db.getAllSync<Message>(sql, ...params);
}

/** ID'ye göre tek mesaj getirir */
export async function getMessageById(id: number): Promise<Message | null> {
  const result = db.getFirstSync<Message>(
    'SELECT * FROM messages WHERE id = ?;',
    id
  );
  return result ?? null;
}

let isForcedInitDone = false;

/** Yeni mesaj ekler */
export async function addMessage(message: NewMessage): Promise<number> {
  // Fast Refresh sırasında initDatabase çalışmamış olma ihtimaline karşı 
  // tabloyu ilk kayıtta kesin olarak baştan oluşturuyoruz.
  if (!isForcedInitDone) {
    db.execSync('DROP TABLE IF EXISTS messages;');
    db.execSync(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at TEXT NOT NULL,
        favorite INTEGER DEFAULT 0,
        category TEXT DEFAULT 'kisisel',
        is_pinned INTEGER DEFAULT 0,
        color_label TEXT DEFAULT ''
      );
    `);
    isForcedInitDone = true;
  }

  const now = new Date().toISOString();
  const statement = db.prepareSync(
    `INSERT INTO messages (title, content, created_at, category, color_label, favorite, is_pinned)
     VALUES ($title, $content, $created_at, $category, $color_label, 0, 0);`
  );
  try {
    const result = statement.executeSync({
      $title: message.title,
      $content: message.content,
      $created_at: now,
      $category: message.category,
      $color_label: message.color_label ?? ''
    });
    Logger.success('Database', `Mesaj eklendi. ID: ${result.lastInsertRowId}`);
    return result.lastInsertRowId;
  } finally {
    statement.finalizeSync();
  }
}

/** Mesajı günceller */
export async function updateMessage(payload: UpdateMessagePayload): Promise<void> {
  db.runSync(
    'UPDATE messages SET title = ?, content = ?, category = ?, color_label = ? WHERE id = ?;',
    payload.title, payload.content, payload.category, payload.color_label ?? '', payload.id
  );
  Logger.success('Database', `Mesaj güncellendi. ID: ${payload.id}`);
}

/** Mesajı siler */
export async function deleteMessage(id: number): Promise<void> {
  db.runSync('DELETE FROM messages WHERE id = ?;', id);
  Logger.success('Database', `Mesaj silindi. ID: ${id}`);
}

// ─── Favori ve Pin İşlemleri ────────────────────────────────────────

/** Favori durumunu değiştirir (toggle) */
export async function toggleFavorite(id: number): Promise<void> {
  db.runSync(
    'UPDATE messages SET favorite = CASE WHEN favorite = 1 THEN 0 ELSE 1 END WHERE id = ?;',
    id
  );
  Logger.info('Database', `Favori toggle. ID: ${id}`);
}

/** Pin durumunu değiştirir (toggle) */
export async function togglePin(id: number): Promise<void> {
  db.runSync(
    'UPDATE messages SET is_pinned = CASE WHEN is_pinned = 1 THEN 0 ELSE 1 END WHERE id = ?;',
    id
  );
  Logger.info('Database', `Pin toggle. ID: ${id}`);
}

// ─── Arama ──────────────────────────────────────────────────────────

/** Başlık ve içerikte büyük/küçük harf duyarsız arama yapar */
export async function searchMessages(query: string): Promise<Message[]> {
  const term = `%${query}%`;
  return db.getAllSync<Message>(
    `SELECT * FROM messages
     WHERE title LIKE ? COLLATE NOCASE OR content LIKE ? COLLATE NOCASE
     ORDER BY is_pinned DESC, favorite DESC, created_at DESC;`,
    term, term
  );
}

// ─── İstatistikler ──────────────────────────────────────────────────

/** Uygulama istatistiklerini hesaplar */
export async function getStatistics(): Promise<MessageStats> {
  // Toplam mesaj
  const totalRow = db.getFirstSync<{ count: number }>(
    'SELECT COUNT(*) as count FROM messages;'
  );
  const totalCount = totalRow?.count ?? 0;

  // Favori sayısı
  const favRow = db.getFirstSync<{ count: number }>(
    'SELECT COUNT(*) as count FROM messages WHERE favorite = 1;'
  );
  const favoriteCount = favRow?.count ?? 0;

  // Pin sayısı
  const pinRow = db.getFirstSync<{ count: number }>(
    'SELECT COUNT(*) as count FROM messages WHERE is_pinned = 1;'
  );
  const pinnedCount = pinRow?.count ?? 0;

  // En çok kullanılan kategori
  const topCatRow = db.getFirstSync<{ category: string }>(
    `SELECT category FROM messages
     GROUP BY category ORDER BY COUNT(*) DESC LIMIT 1;`
  );
  const topCategory = topCatRow?.category ?? '-';

  // Son mesaj tarihi
  const lastRow = db.getFirstSync<{ created_at: string }>(
    'SELECT created_at FROM messages ORDER BY created_at DESC LIMIT 1;'
  );
  const lastMessageDate = lastRow?.created_at ?? null;

  // Kategorilere göre dağılım
  const categoryCounts = db.getAllSync<CategoryCount>(
    `SELECT category, COUNT(*) as count FROM messages
     GROUP BY category ORDER BY count DESC;`
  );

  // Son 7 günün mesaj sayıları
  const dailyCounts = db.getAllSync<DailyCount>(
    `SELECT DATE(created_at) as date, COUNT(*) as count FROM messages
     WHERE created_at >= datetime('now', '-7 days')
     GROUP BY DATE(created_at) ORDER BY date ASC;`
  );

  return {
    totalCount,
    favoriteCount,
    pinnedCount,
    topCategory,
    lastMessageDate,
    categoryCounts,
    dailyCounts,
  };
}

// ─── Toplu İşlemler ─────────────────────────────────────────────────

/** Tüm mesajları siler (veritabanı temizleme) */
export async function clearAllMessages(): Promise<void> {
  db.runSync('DELETE FROM messages;');
  Logger.warn('Database', 'Tüm mesajlar silindi!');
}

/** Dışa aktarılmış mesajları toplu olarak ekler (import) */
export async function importMessages(messages: Message[]): Promise<number> {
  let imported = 0;

  for (const msg of messages) {
    try {
      db.runSync(
        `INSERT INTO messages (title, content, created_at, category, color_label, favorite, is_pinned)
         VALUES (?, ?, ?, ?, ?, ?, ?);`,
        msg.title, msg.content, msg.created_at, msg.category ?? 'kisisel',
        msg.color_label ?? '', msg.favorite ?? 0, msg.is_pinned ?? 0
      );
      imported++;
    } catch (error) {
      Logger.error('Database', `Import hatası, mesaj atlanıyor: ${msg.title}`, error);
    }
  }

  Logger.success('Database', `${imported} mesaj import edildi`);
  return imported;
}
