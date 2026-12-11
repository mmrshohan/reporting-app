import { size, space } from '@report/design-tokens';
import { Platform, Pressable, StyleSheet } from 'react-native';

import { Text } from '@/components/ui/text';

type HeaderButtonProps = {
  label: string;
  onPress: () => void;
  /** The confirming action of a sheet, such as "Done". */
  isProminent?: boolean;
};

/**
 * A text item for the navigation bar ("Cancel", "Done", "Sign in"). The
 * system bar positions it; on iOS 26 and later it also draws the glass.
 */
export function HeaderButton({ label, onPress, isProminent = false }: HeaderButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      hitSlop={space[2]}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Text weight={isProminent ? '600' : '500'}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: size.touchTarget,
    justifyContent: 'center',
    paddingHorizontal: space[1],
    // UINavigationBar insets its items from the screen edge; the web
    // preview's bar does not, so the button carries that margin itself.
    marginHorizontal: Platform.OS === 'web' ? space[3] : 0,
  },
  pressed: {
    opacity: 0.4,
  },
});
