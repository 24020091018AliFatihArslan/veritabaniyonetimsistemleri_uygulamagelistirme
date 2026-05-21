/**
 * Expo SDK 53+ removes remote push notification support inside Expo Go.
 * expo-notifications internally attempts automatic push registration
 * even when only local notifications are used.
 *
 * This shim disables the internal registration module ONLY inside
 * Expo Go development environments to prevent runtime crashes.
 *
 * Production builds are completely unaffected.
 */

import { NativeModules, Platform, TurboModuleRegistry } from 'react-native';
import Constants from 'expo-constants';
import { Logger } from './logger';
import { NativeModulesProxy } from 'expo-modules-core';

export const isExpoGo =
  Constants.executionEnvironment === 'storeClient' ||
  Constants.appOwnership === 'expo';

// ─── Runtime Diagnostics ──────────────────────────────────────────
Logger.info('Environment', 'Runtime diagnostics:', {
  dev: __DEV__,
  platform: Platform.OS,
  expoGo: isExpoGo,
});

if (__DEV__ && Platform.OS === 'android' && isExpoGo) {
  Logger.warn(
    'Notification',
    'Expo Go environment detected, disabling remote push registration to prevent crash'
  );

  try {
    // Helper function to create a Proxy wrapper that intercepts and hides 'getRegistrationInfoAsync'
    const createBypassProxy = (moduleInstance: any) => {
      if (!moduleInstance) return moduleInstance;
      return new Proxy(moduleInstance, {
        get(target, prop) {
          if (prop === 'getRegistrationInfoAsync') {
            return undefined;
          }
          const value = target[prop];
          return typeof value === 'function' ? value.bind(target) : value;
        }
      });
    };

    // 1. Intercept globalThis.expo.modules.NotificationsServerRegistrationModule
    const expoGlobal = (globalThis as any).expo;
    if (expoGlobal) {
      try {
        const originalModules = expoGlobal.modules;
        if (originalModules) {
          const modulesProxy = new Proxy(originalModules, {
            get(target, prop) {
              const moduleInstance = target[prop];
              if (prop === 'NotificationsServerRegistrationModule' && moduleInstance) {
                return createBypassProxy(moduleInstance);
              }
              return moduleInstance;
            }
          });

          // Redefine globalThis.expo Proxy wrapper to intercept the 'modules' property
          const expoProxy = new Proxy(expoGlobal, {
            get(target, prop) {
              if (prop === 'modules') {
                return modulesProxy;
              }
              return target[prop];
            }
          });

          Object.defineProperty(globalThis, 'expo', {
            value: expoProxy,
            configurable: true,
            writable: true,
            enumerable: true
          });
        }
      } catch (e) {
        Logger.warn('Notification', 'Bypass: Failed to proxy globalThis.expo.modules', e);
      }
    }

    // 2. Intercept NativeModulesProxy.NotificationsServerRegistrationModule
    if (NativeModulesProxy) {
      try {
        const legacyModuleProxy = NativeModulesProxy.NotificationsServerRegistrationModule;
        if (legacyModuleProxy) {
          Object.defineProperty(NativeModulesProxy, 'NotificationsServerRegistrationModule', {
            value: createBypassProxy(legacyModuleProxy),
            configurable: true,
            writable: true,
            enumerable: true
          });
        }
      } catch (e) {
        Logger.warn('Notification', 'Bypass: Failed to patch NativeModulesProxy', e);
      }
    }

    // 3. Intercept TurboModuleRegistry.get('NotificationsServerRegistrationModule')
    if (TurboModuleRegistry) {
      try {
        const originalGet = TurboModuleRegistry.get;
        TurboModuleRegistry.get = (name: string) => {
          const moduleInstance = originalGet(name);
          if (name === 'NotificationsServerRegistrationModule' && moduleInstance) {
            return createBypassProxy(moduleInstance);
          }
          return moduleInstance;
        };
      } catch (e) {
        Logger.warn('Notification', 'Bypass: Failed to patch TurboModuleRegistry.get', e);
      }
    }

    // 4. Intercept NativeModules.NotificationsServerRegistrationModule
    if (NativeModules) {
      try {
        const legacyModule = NativeModules.NotificationsServerRegistrationModule;
        if (legacyModule) {
          try {
            NativeModules.NotificationsServerRegistrationModule = createBypassProxy(legacyModule);
          } catch (e) {
            Object.defineProperty(NativeModules, 'NotificationsServerRegistrationModule', {
              value: createBypassProxy(legacyModule),
              configurable: true,
              writable: true,
              enumerable: true
            });
          }
        }
      } catch (e) {
        Logger.warn('Notification', 'Bypass: Failed to patch NativeModules.NotificationsServerRegistrationModule', e);
      }
    }

    Logger.success('Notification', 'Bypass proxies registered successfully');
  } catch (error) {
    Logger.error(
      'Notification',
      'Expo Go push registration bypass failed',
      error
    );
  }
}

