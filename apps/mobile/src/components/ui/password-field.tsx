import { size } from '@report/design-tokens';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Icon } from './icon';
import { TextField, type TextFieldProps } from './text-field';

type PasswordFieldProps = Omit<TextFieldProps, 'secureTextEntry' | 'trailing'>;

/** A text field with a show/hide toggle in place of a confirmation field. */
export function PasswordField(props: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <TextField
      {...props}
      secureTextEntry={!isVisible}
      autoCapitalize="none"
      autoCorrect={false}
      trailing={
        <Pressable
          onPress={() => setIsVisible((current) => !current)}
          accessibilityRole="button"
          accessibilityLabel={isVisible ? 'Hide password' : 'Show password'}
          hitSlop={4}
          style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}>
          <Icon name={isVisible ? 'eye-off' : 'eye'} size={22} color="textMuted" />
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  toggle: {
    width: size.touchTarget,
    height: size.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.4,
  },
});
