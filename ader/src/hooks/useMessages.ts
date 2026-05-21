/**
 * hooks/useMessages.ts
 *
 * Mesaj yönetimi custom hook — tüm CRUD, filtreleme, arama, favori/pin toggle.
 * useDebounce ile arama optimizasyonu uygulanır.
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Message, NewMessage, UpdateMessagePayload, FilterMode } from '../types';
import {
  initDatabase,
  getMessages,
  getFilteredMessages,
  getMessageById,
  addMessage as dbAddMessage,
  updateMessage as dbUpdateMessage,
  deleteMessage as dbDeleteMessage,
  toggleFavorite as dbToggleFavorite,
  togglePin as dbTogglePin,
  searchMessages,
} from '../database/db';
import { useDebounce } from './useDebounce';
import { Logger } from '../utils/logger';

interface UseMessagesReturn {
  messages: Message[];
  isLoading: boolean;
  isDbReady: boolean;
  searchQuery: string;
  filterMode: FilterMode;
  selectedCategory: string;
  setSearchQuery: (q: string) => void;
  setFilterMode: (mode: FilterMode) => void;
  setSelectedCategory: (cat: string) => void;
  loadMessages: () => Promise<void>;
  handleAddMessage: (msg: NewMessage) => Promise<void>;
  handleUpdateMessage: (payload: UpdateMessagePayload) => Promise<void>;
  handleDeleteMessage: (id: number) => Promise<void>;
  handleToggleFavorite: (id: number) => Promise<void>;
  handleTogglePin: (id: number) => Promise<void>;
  getMessageDetail: (id: number) => Promise<Message | null>;
}

export function useMessages(): UseMessagesReturn {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDbReady, setIsDbReady] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [selectedCategory, setSelectedCategory] = useState('all');

  /** 300ms debounce ile arama — her tuşa basışta sorgu çalışmaz */
  const debouncedSearch = useDebounce(searchQuery, 300);

  // ─── Veritabanı Başlatma ──────────────────────────────────────

  useEffect(() => {
    const setup = async () => {
      try {
        await initDatabase();
        setIsDbReady(true);
      } catch (error) {
        Logger.error('useMessages', 'DB başlatma hatası', error);
      }
    };
    setup();
  }, []);

  // ─── Mesaj Yükleme ────────────────────────────────────────────

  const loadMessages = useCallback(async () => {
    if (!isDbReady) return;
    setIsLoading(true);
    try {
      let data: Message[];
      if (debouncedSearch.trim()) {
        data = await searchMessages(debouncedSearch.trim());
      } else {
        data = await getFilteredMessages(filterMode, selectedCategory);
      }
      setMessages(data);
    } catch (error) {
      Logger.error('useMessages', 'Mesajlar yüklenirken hata', error);
    } finally {
      setIsLoading(false);
    }
  }, [isDbReady, debouncedSearch, filterMode, selectedCategory]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // ─── CRUD ─────────────────────────────────────────────────────

  const handleAddMessage = useCallback(async (msg: NewMessage) => {
    await dbAddMessage(msg);
    await loadMessages();
  }, [loadMessages]);

  const handleUpdateMessage = useCallback(async (payload: UpdateMessagePayload) => {
    await dbUpdateMessage(payload);
    await loadMessages();
  }, [loadMessages]);

  const handleDeleteMessage = useCallback(async (id: number) => {
    await dbDeleteMessage(id);
    await loadMessages();
  }, [loadMessages]);

  const handleToggleFavorite = useCallback(async (id: number) => {
    await dbToggleFavorite(id);
    await loadMessages();
  }, [loadMessages]);

  const handleTogglePin = useCallback(async (id: number) => {
    await dbTogglePin(id);
    await loadMessages();
  }, [loadMessages]);

  const getMessageDetail = useCallback(async (id: number): Promise<Message | null> => {
    return getMessageById(id);
  }, []);

  return {
    messages,
    isLoading,
    isDbReady,
    searchQuery,
    filterMode,
    selectedCategory,
    setSearchQuery,
    setFilterMode,
    setSelectedCategory,
    loadMessages,
    handleAddMessage,
    handleUpdateMessage,
    handleDeleteMessage,
    handleToggleFavorite,
    handleTogglePin,
    getMessageDetail,
  };
}
