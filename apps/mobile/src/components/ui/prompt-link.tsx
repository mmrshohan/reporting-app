import { size } from '@report/design-tokens';
import { Pressable, StyleSheet } from 'react-native';

import { Text } from './text';

type PromptLinkProps = {
  /** Muted lead-in, e.g. "Have an account?". */
  prompt?: string;
  /** The tappable words, e.g. "Sign in". */
  action: string;
  onPress: () => void;
  align?: 'left' | 'center' | 'right';
};

/**
 * A quiet text action. The whole line is the touch target, so it meets the
 * 44pt minimum even though the text itself is small.
 */
export function PromptLink({ prompt, action, onPress, align = 'center' }: PromptLinkProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={prompt ? `${prompt} ${action}` : action}
      style={({ pressed }) => [styles.row, alignment[align], pressed && styles.pressed]}>
      <Text align={align}>
        {prompt ? <Text color="textMuted">{`${prompt} `}</Text> : null}
        <Text weight="500">{action}</Text>
      </Text>
    </Pressable>
  );
}

const alignment = StyleSheet.create({
  left: { alignSelf: 'flex-start' },
  center: { alignSelf: 'center' },
  right: { alignSelf: 'flex-end' },
});

const styles = StyleSheet.create({
  row: {
    minHeight: size.touchTarget,
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.4,
  },
});
