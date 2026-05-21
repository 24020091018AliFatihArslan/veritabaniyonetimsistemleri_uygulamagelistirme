# 📱 Günün Mesajı — Kişisel Not Defteri

Modern, profesyonel seviyede React Native mobil uygulaması. Kişisel günlük mesajlarınızı yönetin, kategorilere ayırın, favorileyin ve istatistiklerinizi takip edin.

## ✨ Özellikler

### 📋 Temel Özellikler
- **CRUD İşlemleri**: Mesaj ekleme, listeleme, detay görüntüleme, güncelleme, silme
- **SQLite Veritabanı**: Tüm veriler cihazda güvenle saklanır
- **TypeScript**: Tam strict typing ile tip güvenliği

### 🎨 UI / UX
- **Dark Mode**: Sistem / Açık / Koyu tema desteği (AsyncStorage ile kalıcı)
- **Gradient Header**: Premium hissiyat veren gradient başlık
- **Swipe Actions**: Sola kaydır → Sil, Sağa kaydır → Favori
- **Floating Action Button**: Material Design tarzı FAB
- **Reanimated Animations**: Kart fade-in, buton press, favori animasyonları
- **Modern Kart Tasarımı**: Rounded corners, soft shadow, renk etiketleri

### ❤️ Favori & Pin Sistemi
- Mesajları favorilere ekleyin/çıkarın
- Mesajları sabitleyin (pin)
- Favorileri ve sabitlenenleri filtreleyin

### 📂 Kategori Sistemi
- 5 kategori: Kişisel, İş, Okul, Fikirler, Günlük
- Kategori badge'leri ile görsel ayrım
- Kategoriye göre filtreleme

### 🔍 Gelişmiş Arama
- Başlık + içerik araması
- 300ms debounce optimizasyonu
- Gerçek zamanlı filtreleme
- Boş sonuç durumu

### 📊 İstatistikler
- Toplam mesaj, favori, pin sayıları
- Kategori dağılımı (bar chart)
- Son 7 gün aktivite grafiği

### 🔔 Bildirimler
- Günlük hatırlatma bildirimi
- Saat seçme özelliği
- Platform izin yönetimi

### ⚙️ Ayarlar
- Tema yönetimi (Light / Dark / System)
- Bildirim yapılandırması
- JSON export (paylaşım)
- Veritabanı temizleme
- Uygulama bilgileri

### 🛡️ Güvenlik & Performans
- Error Boundary ile hata yakalama
- try/catch ile async hata yönetimi
- React.memo ile gereksiz re-render önleme
- useCallback / useMemo optimizasyonları
- FlatList performans ayarları

## 🛠️ Kullanılan Teknolojiler

| Teknoloji | Açıklama |
|-----------|----------|
| React Native | Mobil uygulama framework'ü |
| Expo SDK 56 | Geliştirme platformu |
| TypeScript | Statik tip kontrolü |
| expo-sqlite | SQLite veritabanı |
| React Navigation | Navigasyon (Tab + Stack) |
| react-native-reanimated | Performanslı animasyonlar |
| react-native-gesture-handler | Swipe gesture yönetimi |
| expo-linear-gradient | Gradient efektleri |
| expo-blur | Blur/Glassmorphism efektleri |
| expo-notifications | Yerel bildirimler |
| expo-file-system | Dosya sistemi (export) |
| expo-sharing | Dosya paylaşımı |
| AsyncStorage | Kalıcı anahtar-değer depolama |

## 📁 Proje Yapısı

```
src/
├── animations/          # Reanimated animasyon yapılandırmaları
│   └── index.ts
├── components/
│   ├── common/          # Ortak bileşenler
│   │   ├── EmptyState.tsx
│   │   ├── ErrorBoundary.tsx
│   │   └── LoadingIndicator.tsx
│   ├── message/         # Mesaj bileşenleri
│   │   └── MessageCard.tsx
│   └── ui/              # UI bileşenleri
│       ├── AddMessageModal.tsx
│       ├── CategoryPicker.tsx
│       ├── FilterBar.tsx
│       ├── FloatingActionButton.tsx
│       ├── GradientHeader.tsx
│       ├── SearchBar.tsx
│       └── StatCard.tsx
├── constants/           # Sabitler
│   ├── categories.ts
│   ├── colors.ts
│   └── layout.ts
├── context/             # React Context
│   └── ThemeContext.tsx
├── database/            # SQLite işlemleri
│   └── db.ts
├── hooks/               # Custom React Hooks
│   ├── useDebounce.ts
│   └── useMessages.ts
├── navigation/          # Navigasyon
│   └── AppNavigator.tsx
├── screens/             # Ekranlar
│   ├── DetailScreen.tsx
│   ├── HomeScreen.tsx
│   ├── SettingsScreen.tsx
│   └── StatisticsScreen.tsx
├── services/            # Servisler
│   ├── notificationService.ts
│   └── storageService.ts
├── types/               # TypeScript tipleri
│   └── index.ts
└── utils/               # Yardımcı fonksiyonlar
    ├── dateFormatter.ts
    ├── exportImport.ts
    └── logger.ts
```

## 🚀 Kurulum

```bash
# 1. Bağımlılıkları yükle
npm install

# 2. Uygulamayı başlat
npx expo start

# 3. iOS Simulator (macOS gerekli)
npx expo start --ios

# 4. Android Emulator
npx expo start --android
```

## 📦 Paketler

```bash
# Tüm paketleri tek seferde yüklemek için:
npx expo install expo-sqlite @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context react-native-gesture-handler @react-native-async-storage/async-storage expo-notifications expo-linear-gradient expo-blur expo-file-system expo-sharing react-native-reanimated react-native-svg
```

## 🗄️ Veritabanı Şeması

```sql
CREATE TABLE messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL,
  favorite INTEGER DEFAULT 0,
  category TEXT DEFAULT 'kisisel',
  is_pinned INTEGER DEFAULT 0,
  color_label TEXT DEFAULT ''
);
```

## 📱 Ekranlar

| Ekran | Açıklama |
|-------|----------|
| Home | Mesaj listesi, arama, filtreler, FAB |
| Detail | Mesaj detayı, düzenleme, silme |
| Statistics | İstatistik kartları, grafikler |
| Settings | Tema, bildirim, export, hakkında |

## 📄 Lisans

MIT License

## 👨‍💻 Geliştirici

Üniversite ödevi olarak geliştirilmiştir.  
React Native + Expo + TypeScript + SQLite
