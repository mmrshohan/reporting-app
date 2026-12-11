import { Redirect, Slot } from 'expo-router';
import { Platform } from 'react-native';

/**
 * Component pages are a design tool. They open in the browser prototype and
 * in development builds; a release build on a device sends you to the app.
 */
export default function ComponentsLayout() {
  if (Platform.OS !== 'web' && !__DEV__) {
    return <Redirect href="/" />;
  }
  return <Slot />;
}
