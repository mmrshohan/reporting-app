import type { ColorScheme } from './colors';

/**
 * Elevation comes from a soft shadow plus the `surface` color, never from
 * hard borders. If you notice the shadow, it is too strong. Values use CSS
 * box-shadow syntax, which React Native and the web both accept.
 */
export const elevation: Record<ColorScheme, { raised: string }> = {
  light: {
    raised: '0 1px 2px rgba(11, 11, 13, 0.04), 0 8px 24px rgba(11, 11, 13, 0.07)',
  },
  dark: {
    // On dark backgrounds the lighter `surface` carries the elevation.
    raised: '0 8px 24px rgba(0, 0, 0, 0.32)',
  },
};
