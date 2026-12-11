import { radius, size, space, typography } from '@report/design-tokens';
import { useState, type ReactNode, type Ref } from 'react';
import {
  StyleSheet,
  TextInput,
  type TextInputFocusEvent,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { layoutTransition, timing } from '@/lib/motion';
import { fontFamily } from '@/theme/fonts';
import { useTheme } from '@/theme/theme';

import { FieldMessage } from './field-message';
import { Text } from './text';

/** Thick enough to read as state, thin enough not to look like a web input. */
const BORDER_WIDTH = 1.5;
const DISABLED_OPACITY = 0.6;

export type TextFieldProps = Omit<TextInputProps, 'style' | 'placeholderTextColor'> & {
  label: string;
  /** Shown under the field. Takes precedence over `hint`. */
  error?: string | null;
  /** Quiet guidance or a notice under the field, such as a password requirement. */
  hint?: ReactNode;
  /** An accessory inside the field's trailing edge, such as a visibility toggle. */
  trailing?: ReactNode;
  ref?: Ref<TextInputInstance>;
};

/**
 * Labelled single-line input. The label always stays visible above the
 * field; placeholders are examples, never labels.
 */
export function TextField({
  label,
  error,
  hint,
  trailing,
  ref,
  onFocus,
  onBlur,
  editable = true,
  ...inputProps
}: TextFieldProps) {
  const { colors } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const hasError = Boolean(error);

  const borderColor = hasError ? colors.danger : isFocused ? colors.textMuted : colors.fill;
  const fieldStyle = useAnimatedStyle(() => ({
    borderColor: withTiming(borderColor, timing.fast),
    opacity: withTiming(editable ? 1 : DISABLED_OPACITY, timing.fast),
  }));

  function handleFocus(event: TextInputFocusEvent) {
    setIsFocused(true);
    onFocus?.(event);
  }

  function handleBlur(event: TextInputFocusEvent) {
    setIsFocused(false);
    onBlur?.(event);
  }

  return (
    <Animated.View layout={layoutTransition} style={styles.container}>
      <Text variant="caption" color="textMuted" accessibilityElementsHidden importantForAccessibility="no">
        {label}
      </Text>
      <Animated.View style={[styles.field, { backgroundColor: colors.fill }, fieldStyle]}>
        <TextInput
          {...inputProps}
          ref={ref}
          editable={editable}
          onFocus={handleFocus}
          onBlur={handleBlur}
          accessibilityLabel={label}
          accessibilityHint={error ?? undefined}
          placeholderTextColor={colors.textSubtle}
          selectionColor={colors.link}
          cursorColor={colors.link}
          style={[styles.input, { color: colors.text }]}
        />
        {trailing}
      </Animated.View>
      {hasError && error ? <FieldMessage message={error} /> : hint}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: space[2],
  },
  field: {
    height: size.control,
    borderRadius: radius.md,
    borderWidth: BORDER_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: space[4] - BORDER_WIDTH,
    paddingRight: space[1],
  },
  input: {
    flex: 1,
    height: '100%',
    paddingRight: space[3],
    fontFamily,
    // No lineHeight: a fixed line height misaligns single-line input text on iOS.
    fontSize: typography.body.fontSize,
    // The field's own border is the focus indicator; suppress the browser outline.
    // Chrome ignores a zero width while the style is `auto`, so set both.
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
});
