/**
 * utils/exportImport.ts
 *
 * Mesajların JSON formatında dışa/içe aktarımı.
 * expo-file-system (SDK 56 File API) ve expo-sharing kullanır.
 */

import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Message, ExportData } from '../types';
import { getMessages, importMessages as dbImportMessages } from '../database/db';
import { Logger } from './logger';
import { APP_VERSION } from '../constants/layout';

// ─── Export ─────────────────────────────────────────────────────────

/**
 * Tüm mesajları JSON dosyasına export edip paylaşım menüsünü açar.
 * @returns Başarılı olup olmadığı
 */
export async function exportMessages(): Promise<boolean> {
  try {
    const messages = await getMessages();

    const exportData: ExportData = {
      version: APP_VERSION,
      exportDate: new Date().toISOString(),
      messages,
    };

    const json = JSON.stringify(exportData, null, 2);
    const fileName = `mesajlarim_${Date.now()}.json`;

    // Standard expo-file-system API
    const fileUri = `${FileSystem.cacheDirectory}${fileName}`;
    await FileSystem.writeAsStringAsync(fileUri, json);

    // Paylaşım menüsünü aç
    const isAvailable = await Sharing.isAvailableAsync();
    if (isAvailable) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/json',
        dialogTitle: 'Mesajları Dışa Aktar',
      });
    }

    Logger.success('Export', `${messages.length} mesaj export edildi`);
    return true;
  } catch (error) {
    Logger.error('Export', 'Export hatası', error);
    return false;
  }
}

// ─── Import ─────────────────────────────────────────────────────────

/**
 * JSON dosyasından mesajları import eder.
 * @param fileUri - Seçilen dosyanın URI'si
 * @returns Import edilen mesaj sayısı veya -1 (hata)
 */
export async function importMessagesFromFile(fileUri: string): Promise<number> {
  try {
    const content = await FileSystem.readAsStringAsync(fileUri);

    const data = JSON.parse(content) as ExportData;

    // Basit validasyon
    if (!data.messages || !Array.isArray(data.messages)) {
      Logger.error('Import', 'Geçersiz dosya formatı');
      return -1;
    }

    const count = await dbImportMessages(data.messages);
    Logger.success('Import', `${count} mesaj import edildi`);
    return count;
  } catch (error) {
    Logger.error('Import', 'Import hatası', error);
    return -1;
  }
}
