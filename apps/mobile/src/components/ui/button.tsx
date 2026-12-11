import { radius, size, space } from '@report/design-tokens';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { criticallyDamped, timing } from '@/lib/motion';
import { useMinimumDuration } from '@/lib/use-minimum-duration';
import { useTheme } from '@/theme/theme';

import { Text } from './text';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** A spinner shorter than this reads as a flicker rather than progress. */
const MINIMUM_LOADING_MS = 400;

type ButtonProps = {
  label: string;
  onPress: () => void;
  /** `primary` is the one accent action on a screen; `text` is a quiet alternative. */
  variant?: 'primary' | 'text';
  isLoading?: boolean;
  accessibilityHint?: string;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  isLoading = false,
  accessibilityHint,
}: ButtonProps) {
  const { colors } = useTheme();
  const isReducedMotion = useReducedMotion();
  const isSpinnerVisible = useMinimumDuration(isLoading, MINIMUM_LOADING_MS);
  const pressed = useSharedValue(0);

  const isPrimary = variant === 'primary';

  const containerStyle = useAnimatedStyle(() => {
    if (!isPrimary) {
      return { opacity: 1 - pressed.value * 0.6 };
    }
    return {
      opacity: 1 - pressed.value * 0.1,
      transform: [{ scale: isReducedMotion ? 1 : 1 - pressed.value * 0.02 }],
    };
  });

  const labelStyle = useAnimatedStyle(() => ({
    opacity: withTiming(isSpinnerVisible ? 0 : 1, timing.fast),
  }));
  const spinnerStyle = useAnimatedStyle(() => ({
    opacity: withTiming(isSpinnerVisible ? 1 : 0, timing.fast),
  }));

  function handlePressIn() {
    pressed.value = withTiming(1, timing.fast);
  }

  function handlePressOut() {
    pressed.value = withSpring(0, criticallyDamped);
  }

  function handlePress() {
    if (!isSpinnerVisible) {
      onPress();
    }
  }

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ busy: isSpinnerVisible }}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        isPrimary ? styles.primary : styles.text,
        isPrimary && { backgroundColor: colors.accent },
        containerStyle,
      ]}>
      <Animated.View style={labelStyle}>
        <Text weight="600" color={isPrimary ? 'accentText' : 'text'} numberOfLines={1}>
          {label}
        </Text>
      </Animated.View>
      {isPrimary && (
        <Animated.View style={[StyleSheet.absoluteFill, styles.center, spinnerStyle]}>
          <View pointerEvents="none">
            <ActivityIndicator color={colors.accentText} />
          </View>
        </Animated.View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  primary: {
    height: size.control,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space[5],
  },
  text: {
    minHeight: size.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space[3],
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
