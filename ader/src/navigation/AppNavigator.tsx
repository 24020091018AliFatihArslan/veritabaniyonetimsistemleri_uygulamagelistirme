/**
 * navigation/AppNavigator.tsx
 *
 * Uygulama navigasyon yapılandırması.
 * Bottom Tab Navigator + Stack Navigator iç içe yapısı.
 *
 * Yapı:
 * └── Tab Navigator
 *     ├── HomeTab (Stack Navigator)
 *     │   ├── Home (Ana ekran)
 *     │   └── Detail (Mesaj detayı)
 *     ├── StatisticsTab (İstatistikler)
 *     └── SettingsTab (Ayarlar)
 */

import React from 'react';
import { Platform } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { HomeStackParamList, RootTabParamList } from '../types';
import { useTheme } from '../context/ThemeContext';
import HomeScreen from '../screens/HomeScreen';
import DetailScreen from '../screens/DetailScreen';
import StatisticsScreen from '../screens/StatisticsScreen';
import SettingsScreen from '../screens/SettingsScreen';

// ─── Stack Navigator (Home → Detail) ────────────────────────────────

const HomeStack = createNativeStackNavigator<HomeStackParamList>();

const HomeStackNavigator: React.FC = () => {
  const { colors } = useTheme();

  return (
    <HomeStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.primary,
        headerTitleStyle: { fontWeight: '700', fontSize: 17, color: colors.text },
        headerShadowVisible: false,

        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <HomeStack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <HomeStack.Screen name="Detail" component={DetailScreen} options={{ title: 'Mesaj Detayı' }} />
    </HomeStack.Navigator>
  );
};

// ─── Tab Navigator ──────────────────────────────────────────────────

const Tab = createBottomTabNavigator<RootTabParamList>();

const AppNavigator: React.FC = () => {
  const { colors, isDark } = useTheme();

  /** Navigation container teması — dark mode için gerekli */
  const navTheme = isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: colors.background,
          card: colors.tabBar,
          text: colors.text,
          primary: colors.primary,
          border: colors.tabBarBorder,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: colors.background,
          card: colors.tabBar,
          text: colors.text,
          primary: colors.primary,
          border: colors.tabBarBorder,
        },
      };

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.tabBar,
            borderTopColor: colors.tabBarBorder,
            borderTopWidth: 1,
            paddingTop: 4,
            paddingBottom: Platform.OS === 'ios' ? 20 : 8,
            height: Platform.OS === 'ios' ? 85 : 65,
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textTertiary,
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
            marginTop: 2,
          },
        }}
      >
        <Tab.Screen
          name="HomeTab"
          component={HomeStackNavigator}
          options={{
            tabBarLabel: 'Mesajlar',
            tabBarIcon: ({ focused }) => (
              <Text style={{ fontSize: 22 }}>{focused ? '📝' : '📄'}</Text>
            ),
          }}
        />
        <Tab.Screen
          name="StatisticsTab"
          component={StatisticsScreen}
          options={{
            tabBarLabel: 'İstatistik',
            tabBarIcon: ({ focused }) => (
              <Text style={{ fontSize: 22 }}>{focused ? '📊' : '📈'}</Text>
            ),
          }}
        />
        <Tab.Screen
          name="SettingsTab"
          component={SettingsScreen}
          options={{
            tabBarLabel: 'Ayarlar',
            tabBarIcon: ({ focused }) => (
              <Text style={{ fontSize: 22 }}>{focused ? '⚙️' : '🔧'}</Text>
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
