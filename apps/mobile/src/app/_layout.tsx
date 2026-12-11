import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { Stack } from '@/components/navigation/stack';
import { StatusBar } from '@/components/navigation/status-bar';
import { PreviewFrame } from '@/prototype/preview-frame';
import { AppThemeProvider, useTheme } from '@/theme/theme';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <KeyboardProvider>
        <PreviewFrame>
          <AppThemeProvider>
            <RootNavigator />
          </AppThemeProvider>
        </PreviewFrame>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator() {
  const { scheme } = useTheme();
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {/* Moving between signed-out and signed-in replaces the stack with a fade. */}
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="home" />
        <Stack.Screen name="components" />
        <Stack.Screen name="prototype" />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
