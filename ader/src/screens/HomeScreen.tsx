/**
 * screens/HomeScreen.tsx
 *
 * Ana ekran — mesaj listesi, arama, filtreler, FAB.
 * Gradient header, pull-to-refresh, swipe actions, kategori filtresi.
 */

import React, { useState, useCallback, useMemo } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, StatusBar, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { HomeStackParamList, Message } from '../types';
import { useMessages } from '../hooks/useMessages';
import { useTheme } from '../context/ThemeContext';
import MessageCard from '../components/message/MessageCard';
import EmptyState from '../components/common/EmptyState';
import LoadingIndicator from '../components/common/LoadingIndicator';
import GradientHeader from '../components/ui/GradientHeader';
import SearchBar from '../components/ui/SearchBar';
import FilterBar from '../components/ui/FilterBar';
import CategoryPicker from '../components/ui/CategoryPicker';
import FloatingActionButton from '../components/ui/FloatingActionButton';
import AddMessageModal from '../components/ui/AddMessageModal';

type NavProp = NativeStackNavigationProp<HomeStackParamList, 'Home'>;

interface HomeScreenProps {
  navigation: NavProp;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { colors, isDark } = useTheme();
  const {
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
    handleDeleteMessage,
    handleToggleFavorite,
  } = useMessages();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleMessagePress = useCallback((id: number) => {
    navigation.navigate('Detail', { messageId: id });
  }, [navigation]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadMessages();
    setIsRefreshing(false);
  }, [loadMessages]);

  const renderItem = useCallback(({ item, index }: { item: Message; index: number }) => (
    <MessageCard
      message={item}
      index={index}
      onPress={handleMessagePress}
      onDelete={handleDeleteMessage}
      onToggleFavorite={handleToggleFavorite}
    />
  ), [handleMessagePress, handleDeleteMessage, handleToggleFavorite]);

  const keyExtractor = useCallback((item: Message) => item.id.toString(), []);

  /** Subtitle hesaplama */
  const subtitle = useMemo(() => {
    if (messages.length === 0) return 'Notlarınızı yönetin';
    const favCount = messages.filter((m) => m.favorite).length;
    return `${messages.length} mesaj${favCount > 0 ? ` · ${favCount} favori` : ''}`;
  }, [messages]);

  const renderEmptyComponent = useCallback(() => {
    if (isLoading) return null;
    if (searchQuery.trim()) {
      return (
        <EmptyState
          icon="🔍"
          title="Sonuç bulunamadı"
          subtitle={`"${searchQuery}" ile eşleşen mesaj yok.`}
        />
      );
    }
    return (
      <EmptyState
        icon="📝"
        title="Henüz mesaj eklenmedi"
        subtitle="İlk mesajınızı ekleyerek başlayın!"
        actionLabel="İlk Mesajını Oluştur"
        onAction={() => setIsModalVisible(true)}
      />
    );
  }, [isLoading, searchQuery]);

  if (!isDbReady) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <LoadingIndicator message="Veritabanı hazırlanıyor..." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <StatusBar barStyle={isDark ? 'light-content' : 'light-content'} />

      {/* Gradient Header */}
      <GradientHeader title="Günün Mesajı" subtitle={subtitle} />

      {/* Arama */}
      <View style={[styles.controls, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <SearchBar value={searchQuery} onChangeText={setSearchQuery} />
        <FilterBar current={filterMode} onChange={setFilterMode} />
        <CategoryPicker selected={selectedCategory} onSelect={setSelectedCategory} showAll />
      </View>

      {/* Liste */}
      {isLoading && !isRefreshing ? (
        <LoadingIndicator />
      ) : (
        <FlatList
          data={messages}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmptyComponent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews={Platform.OS === 'android'}
        />
      )}

      {/* FAB */}
      <FloatingActionButton onPress={() => setIsModalVisible(true)} />

      {/* Modal */}
      <AddMessageModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onSave={handleAddMessage}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  controls: { borderBottomWidth: 1, paddingBottom: 4 },
  listContent: { paddingTop: 8, paddingBottom: 100, flexGrow: 1 },
});

export default HomeScreen;
