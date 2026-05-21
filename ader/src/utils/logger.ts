/**
 * utils/logger.ts
 *
 * Merkezi loglama sistemi.
 * Production'da logları kapatmak veya bir servise göndermek kolaylaşır.
 */

const IS_DEV = __DEV__;

export const Logger = {
  info: (tag: string, message: string, data?: unknown) => {
    if (IS_DEV) console.log(`ℹ️ [${tag}] ${message}`, data ?? '');
  },

  success: (tag: string, message: string, data?: unknown) => {
    if (IS_DEV) console.log(`✅ [${tag}] ${message}`, data ?? '');
  },

  warn: (tag: string, message: string, data?: unknown) => {
    if (IS_DEV) console.warn(`⚠️ [${tag}] ${message}`, data ?? '');
  },

  error: (tag: string, message: string, error?: unknown) => {
    // Hatalar her zaman loglanır
    console.error(`❌ [${tag}] ${message}`, error ?? '');
  },
};
