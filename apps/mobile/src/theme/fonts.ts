import { Platform } from 'react-native';

/**
 * The platform system font: SF Pro on iOS, Roboto on Android. The web
 * preview asks the browser for the same faces, with Inter as the closest
 * fallback on machines without SF Pro.
 */
export const fontFamily = Platform.select({
  web: '-apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  default: undefined,
});

/** iOS applies SF Pro's tracking table itself; other platforms need it set. */
export const appliesSystemTracking = Platform.OS === 'ios';
