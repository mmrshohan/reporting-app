/**
 * Semantic color tokens. Components reference roles, never raw hex values,
 * so dark mode and future brand changes are a token swap, not a rewrite.
 *
 * Every text/background pair used by the product is checked against WCAG AA
 * (4.5:1 for text, 3:1 for placeholder hints and focus indicators).
 */
const light = {
  /** Screen background. */
  bg: '#FFFFFF',
  /** Raised sheet or card surface. */
  surface: '#FFFFFF',
  /** Recessed control background: text fields, secondary buttons. */
  fill: '#F2F2F5',
  /** `fill` on a raised surface such as a sheet, where `fill` would sink into it. */
  fillRaised: '#F2F2F5',
  /** Primary text. */
  text: '#0B0B0D',
  /** Secondary text: subtitles, labels, helper copy. */
  textMuted: '#64646C',
  /** Placeholder and disabled text. Always paired with a visible label. */
  textSubtle: '#8A8A93',
  /** Hairline separators, used sparingly. */
  border: '#E3E3E8',
  /** The single brand and primary-action color. */
  accent: '#2F5BEA',
  /** Text and icons placed on `accent`. */
  accentText: '#FFFFFF',
  /** Accent at text size, where `accent` lacks contrast: text caret, selection. */
  link: '#2F5BEA',
  /** Destructive actions and error messages. */
  danger: '#D92D20',
  /** Confirmation. */
  success: '#0E7A55',
  /** Dimmed backdrop behind modal sheets. */
  scrim: 'rgba(11, 11, 13, 0.4)',
} as const;

export type ColorToken = keyof typeof light;
export type ColorPalette = Record<ColorToken, string>;

const dark: ColorPalette = {
  bg: '#0B0B0D',
  surface: '#161618',
  fill: '#1C1C1F',
  fillRaised: '#232326',
  text: '#F5F5F7',
  textMuted: '#9D9DA6',
  textSubtle: '#6E6E77',
  border: '#2A2A2E',
  accent: '#3B63F0',
  accentText: '#FFFFFF',
  link: '#8CA7FF',
  danger: '#FF6B5E',
  success: '#3DD68C',
  scrim: 'rgba(0, 0, 0, 0.6)',
};

export type ColorScheme = 'light' | 'dark';

export const colors: Record<ColorScheme, ColorPalette> = { light, dark };
