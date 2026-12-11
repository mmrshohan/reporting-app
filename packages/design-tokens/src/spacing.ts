/** 4pt spacing scale. Layout uses these values only. */
export const space = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

export type SpaceToken = keyof typeof space;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
} as const;

export type RadiusToken = keyof typeof radius;

/** Fixed component dimensions shared across platforms. */
export const size = {
  /** Minimum interactive target (Apple HIG and Material both require ≥44). */
  touchTarget: 44,
  /** Height of primary controls: buttons and single-line text fields. */
  control: 52,
  /** Widest readable column for forms on large phones and tablets. */
  formMaxWidth: 440,
} as const;
