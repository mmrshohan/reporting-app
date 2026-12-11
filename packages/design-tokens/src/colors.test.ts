import { describe, expect, it } from 'vitest';

import { colors, type ColorScheme, type ColorToken } from './colors';

/** WCAG 2.x relative luminance of an opaque `#RRGGBB` color. */
function luminance(hex: string): number {
  const channels = hex
    .replace('#', '')
    .match(/../g)
    ?.map((pair) => parseInt(pair, 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  if (channels?.length !== 3) {
    throw new Error(`Expected an opaque #RRGGBB color, received ${hex}`);
  }
  const [red, green, blue] = channels as [number, number, number];
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(foreground: string, background: string): number {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a) as [
    number,
    number,
  ];
  return (lighter + 0.05) / (darker + 0.05);
}

const TEXT = 4.5;
/** Placeholders (always paired with a visible label) and focus indicators. */
const NON_TEXT = 3;

/** Every foreground/background pair the product draws, with its WCAG AA minimum. */
const pairs: readonly [foreground: ColorToken, background: ColorToken, minimum: number][] = [
  ['text', 'bg', TEXT],
  ['text', 'surface', TEXT],
  ['text', 'fill', TEXT],
  ['textMuted', 'bg', TEXT],
  ['textMuted', 'surface', TEXT],
  ['textMuted', 'fill', TEXT],
  ['text', 'fillRaised', TEXT],
  ['textMuted', 'fillRaised', TEXT],
  ['textSubtle', 'fill', NON_TEXT],
  ['textSubtle', 'fillRaised', NON_TEXT],
  ['accentText', 'accent', TEXT],
  ['danger', 'bg', TEXT],
  ['danger', 'surface', TEXT],
  ['danger', 'fill', NON_TEXT],
  ['danger', 'fillRaised', NON_TEXT],
  ['success', 'bg', TEXT],
  ['success', 'surface', TEXT],
  // Focus border and text caret.
  ['textMuted', 'fill', NON_TEXT],
  ['textMuted', 'fillRaised', NON_TEXT],
  ['link', 'fill', NON_TEXT],
  ['link', 'fillRaised', NON_TEXT],
];

describe.each(['light', 'dark'] satisfies ColorScheme[])('%s palette', (scheme) => {
  const palette = colors[scheme];

  it.each(pairs)('%s on %s meets %d:1', (foreground, background, minimum) => {
    expect(contrast(palette[foreground], palette[background])).toBeGreaterThanOrEqual(minimum);
  });
});
