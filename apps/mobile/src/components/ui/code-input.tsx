import { radius, space } from '@report/design-tokens';
import { useEffect, useState, type Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { timing } from '@/lib/motion';
import { useTheme } from '@/theme/theme';

import { Text } from './text';

const CELL_HEIGHT = 56;
const BORDER_WIDTH = 1.5;
/** Delay between cells when a whole code is pasted or autofilled. */
const PASTE_STAGGER_MS = 30;

type CodeInputProps = {
  value: string;
  onChangeText: (code: string) => void;
  length?: number;
  hasError?: boolean;
  isDisabled?: boolean;
  autoFocus?: boolean;
  ref?: Ref<TextInputInstance>;
};

/**
 * One-time code entry. A single hidden input drives the cells so iOS
 * one-time-code AutoFill, paste and the number pad all work natively.
 */
export function CodeInput({
  value,
  onChangeText,
  length = 6,
  hasError = false,
  isDisabled = false,
  autoFocus = false,
  ref,
}: CodeInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [staggerFrom, setStaggerFrom] = useState<number | null>(null);

  function handleChangeText(text: string) {
    const next = text.replace(/\D/g, '').slice(0, length);
    setStaggerFrom(next.length - value.length > 1 ? value.length : null);
    onChangeText(next);
  }

  const activeIndex = isFocused && !isDisabled && value.length < length ? value.length : -1;
  // Even-length codes split in two halves (3 + 3), which is easier to read and check.
  const groupSize = length % 2 === 0 ? length / 2 : length;
  const groups = Array.from({ length: length / groupSize }, (_, group) =>
    Array.from({ length: groupSize }, (_, offset) => group * groupSize + offset),
  );

  return (
    <View style={[styles.root, isDisabled && styles.disabled]}>
      <View style={styles.groups} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {groups.map((indexes) => (
          <View key={indexes[0]} style={styles.group}>
            {indexes.map((index) => (
              <CodeCell
                key={index}
                digit={value[index] ?? ''}
                isActive={index === activeIndex}
                hasError={hasError}
                enterDelay={
                  staggerFrom !== null && index >= staggerFrom ? (index - staggerFrom) * PASTE_STAGGER_MS : 0
                }
              />
            ))}
          </View>
        ))}
      </View>
      <TextInput
        ref={ref}
        value={value}
        onChangeText={handleChangeText}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        editable={!isDisabled}
        autoFocus={autoFocus}
        maxLength={length}
        keyboardType="number-pad"
        inputMode="numeric"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        caretHidden
        accessibilityLabel={`Verification code, ${length} digits`}
        style={styles.hiddenInput}
      />
    </View>
  );
}

type CodeCellProps = {
  digit: string;
  isActive: boolean;
  hasError: boolean;
  enterDelay: number;
};

function CodeCell({ digit, isActive, hasError, enterDelay }: CodeCellProps) {
  const { colors } = useTheme();
  const isReducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(digit ? 1 : 0);

  useEffect(() => {
    if (!digit) {
      opacity.value = 0;
      return;
    }
    if (isReducedMotion) {
      opacity.value = 1;
      return;
    }
    scale.value = 0.9;
    opacity.value = withDelay(enterDelay, withTiming(1, timing.fast));
    scale.value = withDelay(enterDelay, withTiming(1, timing.fast));
  }, [digit, enterDelay, isReducedMotion, opacity, scale]);

  const borderColor = hasError ? colors.danger : isActive ? colors.textMuted : colors.fill;
  const cellStyle = useAnimatedStyle(() => ({
    borderColor: withTiming(borderColor, timing.fast),
  }));
  const digitStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.cell, { backgroundColor: colors.fill }, cellStyle]}>
      <Animated.View style={digitStyle}>
        <Text variant="title" maxFontSizeMultiplier={1.5}>
          {digit}
        </Text>
      </Animated.View>
      {isActive && !digit && <Caret />}
    </Animated.View>
  );
}

function Caret() {
  const { colors } = useTheme();
  const isReducedMotion = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (isReducedMotion) {
      return;
    }
    opacity.value = withRepeat(
      withSequence(withDelay(400, withTiming(0, timing.base)), withDelay(200, withTiming(1, timing.base))),
      -1,
    );
  }, [isReducedMotion, opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return <Animated.View style={[styles.caret, { backgroundColor: colors.link }, style]} />;
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
  },
  disabled: {
    opacity: 0.5,
  },
  groups: {
    flexDirection: 'row',
    gap: space[4],
  },
  group: {
    flex: 1,
    flexDirection: 'row',
    gap: space[2],
  },
  cell: {
    flex: 1,
    height: CELL_HEIGHT,
    borderRadius: radius.md,
    borderWidth: BORDER_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caret: {
    position: 'absolute',
    width: 2,
    height: 24,
    borderRadius: 1,
  },
  hiddenInput: {
    ...StyleSheet.absoluteFill,
    opacity: 0,
    color: 'transparent',
  },
});
