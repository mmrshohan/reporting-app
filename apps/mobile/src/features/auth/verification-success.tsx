import { duration } from '@report/design-tokens';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { celebratory, timing } from '@/lib/motion';
import { useTheme } from '@/theme/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const BADGE_SIZE = 88;
const CHECK_SIZE = 44;
/** Length of the check path below, rounded up so the stroke fully hides. */
const CHECK_LENGTH = 19;

/**
 * The success badge: the circle springs in with a slight overshoot, the
 * product's one celebratory motion, and its check draws itself as it lands.
 */
export function VerificationSuccess() {
  const { colors } = useTheme();
  const isReducedMotion = useReducedMotion();
  const scale = useSharedValue(isReducedMotion ? 1 : 0.6);
  const opacity = useSharedValue(0);
  const draw = useSharedValue(isReducedMotion ? 1 : 0);

  useEffect(() => {
    opacity.set(withTiming(1, isReducedMotion ? timing.base : timing.fast));
    if (!isReducedMotion) {
      scale.set(withSpring(1, celebratory));
      draw.set(withDelay(duration.fast, withTiming(1, timing.slow)));
    }
  }, [draw, isReducedMotion, opacity, scale]);

  const badgeStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const checkProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LENGTH * (1 - draw.value),
  }));

  return (
    <Animated.View
      style={[styles.badge, { backgroundColor: colors.success }, badgeStyle]}
      accessible
      accessibilityLabel="Email verified">
      <Svg width={CHECK_SIZE} height={CHECK_SIZE} viewBox="0 0 24 24" fill="none">
        <AnimatedPath
          d="M5.5 12.5l4.25 4.25L18.5 8"
          stroke={colors.bg}
          strokeWidth={2.25}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={CHECK_LENGTH}
          animatedProps={checkProps}
        />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: BADGE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
});
