/**
 * App.tsx
 *
 * Uygulamanın ana giriş noktası.
 *
 * Bileşen hiyerarşisi:
 * GestureHandlerRootView → ErrorBoundary → SafeAreaProvider → ThemeProvider → AppNavigator
 *
 * - GestureHandlerRootView: Gesture handler kök bileşeni
 * - ErrorBoundary: Yakalanmamış render hatalarını yakalar
 * - SafeAreaProvider: iPhone notch/home bar desteği
 * - ThemeProvider: Dark/Light/System tema yönetimi
 * - AppNavigator: Tab + Stack navigation
 */

import React from 'react';
import { StyleSheet, LogBox } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ErrorBoundary from './src/components/common/ErrorBoundary';
import { ThemeProvider } from './src/context/ThemeContext';
import AppNavigator from './src/navigation/AppNavigator';

// Geliştirme uyarılarını gizle (production'da zaten görünmez)
LogBox.ignoreLogs(['Non-serializable values']);

const App: React.FC = () => {
  return (
    <GestureHandlerRootView style={styles.root}>
      <ErrorBoundary>
        <SafeAreaProvider>
          <ThemeProvider>
            <AppNavigator />
          </ThemeProvider>
        </SafeAreaProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
});

export default App;
