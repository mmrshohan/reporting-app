import { Linking, Platform } from 'react-native';

/**
 * iOS can open Mail at its inbox. Android has no equivalent intent that
 * every mail app honours, so the action is not offered there. The web
 * preview shows it, as on iOS, but has no Mail to open.
 */
export const canOpenMailApp = Platform.OS !== 'android';

export function openMailApp() {
  if (Platform.OS === 'ios') {
    Linking.openURL('message://').catch(() => {
      // Mail has been removed from this device; the person opens their own app.
    });
  }
}
