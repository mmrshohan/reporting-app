import { size, space } from '@report/design-tokens';
import { useNavigation } from 'expo-router';
import {
  HeaderHeightContext,
  type NavigationProp,
  type NavigationState,
  type ParamListBase,
} from 'expo-router/react-navigation';
import { use, useEffect, useState, type ReactNode } from 'react';
import {
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StatusBar } from '@/components/navigation/status-bar';
import { RaisedSurface, useTheme } from '@/theme/theme';

/** Above this text scale a pinned footer would cover too much of the form. */
const LARGE_TEXT_SCALE = 1.6;

type ScreenProps = {
  children: ReactNode;
  /** The screen's actions. Pinned above the home indicator and the keyboard. */
  footer?: ReactNode;
  /** Sheets sit below the status bar on a raised surface. */
  presentation?: 'card' | 'sheet';
  contentStyle?: StyleProp<ViewStyle>;
};

/**
 * Standard screen scaffold: safe areas, the navigation bar, keyboard
 * avoidance, and a footer that rides above the keyboard so the primary
 * action stays in thumb reach.
 */
export function Screen({ presentation = 'card', ...props }: ScreenProps) {
  if (presentation === 'sheet') {
    return (
      <RaisedSurface>
        {Platform.OS !== 'android' && <SheetStatusBar />}
        <ScreenBody {...props} isSheet />
      </RaisedSurface>
    );
  }
  return <ScreenBody {...props} isSheet={false} />;
}

type ScreenBodyProps = Omit<ScreenProps, 'presentation'> & { isSheet: boolean };

function ScreenBody({ children, footer, contentStyle, isSheet }: ScreenBodyProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const headerHeight = use(HeaderHeightContext) ?? 0;
  const { fontScale } = useWindowDimensions();
  const [footerHeight, setFooterHeight] = useState(0);

  const isFooterPinned = footer !== undefined && fontScale < LARGE_TEXT_SCALE;
  // The navigation bar is transparent, so content starts below it. Without
  // a bar, cards start below the status bar and sheets just below their top.
  const topInset = headerHeight > 0 ? headerHeight : isSheet ? space[2] : insets.top;

  return (
    <View style={[styles.root, { backgroundColor: colors.bg, paddingTop: topInset }]}>
      <KeyboardAwareScrollView
        bottomOffset={footerHeight + space[4]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={[styles.content, contentStyle]}>{children}</View>
        {!isFooterPinned && footer !== undefined && (
          <View style={[styles.footer, { paddingBottom: insets.bottom + space[4] }]}>{footer}</View>
        )}
      </KeyboardAwareScrollView>
      {isFooterPinned && (
        <KeyboardStickyView offset={{ closed: 0, opened: insets.bottom + space[1] }}>
          <View
            onLayout={(event) => setFooterHeight(event.nativeEvent.layout.height)}
            style={[styles.footer, { backgroundColor: colors.bg, paddingBottom: insets.bottom + space[4] }]}>
            {footer}
          </View>
        </KeyboardStickyView>
      )}
    </View>
  );
}

/** Both the native and the web stack emit this when a transition begins. */
type StackNavigation = NavigationProp<
  ParamListBase,
  string,
  string | undefined,
  NavigationState,
  object,
  { transitionStart: { data: { closing: boolean } } }
>;

/**
 * An iOS page sheet sits on a black backdrop, so the status bar turns light
 * while it is presented and reverts as soon as the sheet starts to leave.
 * Android sheets are full screen and keep the app's status bar.
 */
function SheetStatusBar() {
  const navigation = useNavigation<StackNavigation>();
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(
    () =>
      navigation.addListener('transitionStart', (event) => {
        if (event.data.closing) {
          setIsLeaving(true);
        }
      }),
    [navigation],
  );

  return isLeaving ? null : <StatusBar style="light" />;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: size.formMaxWidth,
    alignSelf: 'center',
    paddingHorizontal: space[4],
  },
  footer: {
    width: '100%',
    maxWidth: size.formMaxWidth,
    alignSelf: 'center',
    paddingHorizontal: space[4],
    paddingTop: space[3],
    gap: space[3],
  },
});
