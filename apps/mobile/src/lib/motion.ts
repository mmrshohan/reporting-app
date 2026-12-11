import { duration, easing, spring } from '@report/design-tokens';
import {
  Easing,
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

/** Reanimated easing curves built from the shared motion tokens. */
export const ease = {
  standard: Easing.bezier(...easing.standard),
  exit: Easing.bezier(...easing.exit),
};

export const timing = {
  fast: { duration: duration.fast, easing: ease.standard },
  base: { duration: duration.base, easing: ease.standard },
  slow: { duration: duration.slow, easing: ease.standard },
  exit: { duration: duration.base, easing: ease.exit },
};

export const criticallyDamped = { dampingRatio: spring.dampingRatio, duration: spring.duration };

/**
 * The one deliberate exception to "no wobble": a slight overshoot reserved
 * for a moment of completion, such as a verified email. Never use it for
 * navigation, feedback on input, or anything that repeats.
 */
export const celebratory = { dampingRatio: 0.8, duration: duration.slow + duration.fast };

/**
 * For views that move when something above them appears or disappears,
 * such as a field message, so the layout glides instead of jumping.
 * Reanimated skips it when the system asks for reduced motion.
 */
export const layoutTransition = LinearTransition.duration(duration.base).easing(ease.standard);

/**
 * Horizontal shake for a rejected input, like iOS's passcode field.
 * Under reduced motion the shake is skipped; the caller's border and
 * haptic feedback still communicate the error.
 */
export function useShake() {
  const offset = useSharedValue(0);
  const isReducedMotion = useReducedMotion();

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));

  function shake() {
    if (isReducedMotion) {
      return;
    }
    // Three diminishing cycles (±8, ±6, ±3pt) that together last motion.slow.
    const step = duration.slow / 6;
    offset.set(
      withSequence(
        withTiming(-8, { duration: step / 2, easing: ease.standard }),
        withTiming(8, { duration: step, easing: ease.standard }),
        withTiming(-6, { duration: step, easing: ease.standard }),
        withTiming(6, { duration: step, easing: ease.standard }),
        withTiming(-3, { duration: step, easing: ease.standard }),
        withTiming(3, { duration: step, easing: ease.standard }),
        withTiming(0, { duration: step / 2, easing: ease.standard }),
      ),
    );
  }

  return { style, shake };
}
