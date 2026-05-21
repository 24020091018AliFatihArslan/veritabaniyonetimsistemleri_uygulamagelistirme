/**
 * animations/index.ts
 *
 * Reanimated animasyon yapılandırmaları.
 * Tüm bileşenler bu preset animasyonları kullanır.
 */

import {
  withSpring,
  withTiming,
  Easing,
  type SharedValue,
} from 'react-native-reanimated';

/** Spring animasyon yapılandırması — doğal hissiyat */
export const SPRING_CONFIG = {
  damping: 15,
  stiffness: 150,
  mass: 1,
  overshootClamping: false,
  restDisplacementThreshold: 0.01,
  restSpeedThreshold: 0.01,
};

/** Hızlı spring — buton tıklamaları için */
export const QUICK_SPRING = {
  damping: 20,
  stiffness: 300,
  mass: 0.8,
};

/** Timing animasyon yapılandırması */
export const TIMING_CONFIG = {
  duration: 250,
  easing: Easing.bezier(0.25, 0.1, 0.25, 1),
};

/** Fade animasyonu süresi */
export const FADE_DURATION = 200;

/** Liste item animasyonu gecikme çarpanı (ms) */
export const STAGGER_DELAY = 50;

/** Buton press scale değeri */
export const PRESS_SCALE = 0.95;

/**
 * Buton tıklama animasyonu — scale küçültme.
 * @param scaleValue - Animated shared value
 * @param pressed - basılı mı?
 */
export function animatePress(scaleValue: SharedValue<number>, pressed: boolean): void {
  'worklet';
  scaleValue.value = withSpring(pressed ? PRESS_SCALE : 1, QUICK_SPRING);
}

/**
 * Favori kalp animasyonu — büyütüp küçültme.
 * @param scaleValue - Animated shared value
 */
export function animateFavorite(scaleValue: SharedValue<number>): void {
  'worklet';
  scaleValue.value = withSpring(1.4, QUICK_SPRING, () => {
    scaleValue.value = withSpring(1, QUICK_SPRING);
  });
}
