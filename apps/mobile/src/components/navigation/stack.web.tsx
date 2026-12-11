import {
  CardStyleInterpolators,
  Stack as JSStack,
  TransitionPresets,
  type StackCardStyleInterpolator,
} from 'expo-router/js-stack';
import type { ComponentProps } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type StackProps = ComponentProps<typeof JSStack>;

/** UINavigationBar's height below the status bar, and inside a page sheet. */
const IOS_NAVIGATION_BAR_HEIGHT = 44;
const IOS_SHEET_NAVIGATION_BAR_HEIGHT = 56;

/**
 * The native stack does not animate on the web, so the browser preview uses
 * a JavaScript stack configured with iOS push, pop and sheet transitions and
 * iOS bar heights (its web default is 64) to stay faithful to what ships on
 * device. The JavaScript stack turns animation off on the web by default,
 * so it is named explicitly; a navigator's own options still win.
 */
function WebStack({ screenOptions, ...props }: StackProps) {
  const insets = useSafeAreaInsets();

  return (
    <JSStack
      {...props}
      screenOptions={{
        animation: 'slide_from_right',
        gestureEnabled: true,
        headerStyle: { height: insets.top + IOS_NAVIGATION_BAR_HEIGHT },
        ...(typeof screenOptions === 'object' ? screenOptions : undefined),
      }}
    />
  );
}

WebStack.Screen = JSStack.Screen;
WebStack.Protected = JSStack.Protected;

export const Stack = WebStack;

/**
 * iOS page sheet. React Navigation only pushes the screen underneath back
 * (scaled, rounded, on black) when that screen is first in its stack, and
 * otherwise treats it as another sheet. On iPhone the screen underneath a
 * page sheet always recedes, so it is always treated as first.
 */
const forPageSheetIOS: StackCardStyleInterpolator = (props) =>
  CardStyleInterpolators.forModalPresentationIOS(props.next ? { ...props, index: 0 } : props);

// React Navigation recognises custom modal interpolators by this name, and
// only then keeps the screen underneath attached. Set explicitly so
// minification cannot change it.
Object.defineProperty(forPageSheetIOS, 'name', { value: 'forModalPresentationIOS' });

export const sheetOptions = {
  presentation: 'modal',
  ...TransitionPresets.ModalPresentationIOS,
  cardStyleInterpolator: forPageSheetIOS,
  // A page sheet starts below the status bar, so its bar has no inset.
  headerStatusBarHeight: 0,
  headerStyle: { height: IOS_SHEET_NAVIGATION_BAR_HEIGHT },
} as const;
