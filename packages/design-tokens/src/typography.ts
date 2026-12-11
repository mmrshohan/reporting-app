/**
 * Type scale. One typeface (the platform system font); size and weight do
 * the work. Line heights are baked in. No more than three sizes per screen.
 */
export const typography = {
  display: { fontSize: 32, lineHeight: 40, fontWeight: '600' },
  title: { fontSize: 24, lineHeight: 32, fontWeight: '600' },
  heading: { fontSize: 18, lineHeight: 26, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  callout: { fontSize: 15, lineHeight: 22, fontWeight: '500' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
} as const;

export type TypographyToken = keyof typeof typography;

/**
 * Tracking for platforms that do not apply optical-size tracking themselves
 * (web and Android). iOS applies SF Pro's tracking table automatically.
 */
export const letterSpacing: Record<TypographyToken, number> = {
  display: -0.6,
  title: -0.4,
  heading: -0.2,
  body: 0,
  callout: 0,
  caption: 0,
};
