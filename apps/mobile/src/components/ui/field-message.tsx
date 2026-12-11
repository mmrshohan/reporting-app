import { space } from '@report/design-tokens';
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { layoutTransition, timing } from '@/lib/motion';

import { Icon } from './icon';
import { Text } from './text';

type FieldMessageProps = {
  message: string;
  /**
   * `error` asks the person to fix something. `notice` reports something
   * the system did or found, such as an expired code or an existing
   * account, and is never styled as a mistake.
   */
  tone?: 'error' | 'notice';
  /** An inline next step, such as "Sign in". */
  action?: { label: string; onPress: () => void };
};

/**
 * A message under a field or above the primary button. It eases in from
 * slightly above and is announced to screen readers when it appears.
 */
export function FieldMessage({ message, tone = 'error', action }: FieldMessageProps) {
  const isReducedMotion = useReducedMotion();
  const progress = useSharedValue(0);
  const isError = tone === 'error';

  useEffect(() => {
    progress.value = 0;
    progress.value = withTiming(1, timing.base);
    if (Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibility(message);
    }
  }, [message, progress]);

  const style = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: isReducedMotion ? 0 : (1 - progress.value) * -4 }],
  }));

  return (
    <Animated.View
      layout={layoutTransition}
      style={[styles.row, style]}
      accessibilityRole={isError ? 'alert' : undefined}
      accessibilityLiveRegion="polite">
      {isError && <Icon name="alert" size={16} color="danger" />}
      <Text variant="caption" color={isError ? 'danger' : 'textMuted'} style={styles.text}>
        {message}
        {action && (
          <>
            {' '}
            <Text
              variant="caption"
              weight="600"
              color="text"
              onPress={action.onPress}
              accessibilityRole="link"
              suppressHighlighting>
              {action.label}
            </Text>
          </>
        )}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    // The glyph has 2pt of built-in padding, so a 4pt gap reads as 6pt.
    gap: space[1],
  },
  text: {
    flex: 1,
  },
});
