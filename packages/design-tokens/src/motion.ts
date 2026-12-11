/**
 * Motion tokens. Motion explains spatial relationships; it is never garnish.
 * Every animation must fall back to a short fade when the OS asks for
 * reduced motion.
 */
export const duration = {
  /** Micro-feedback: press, toggle. */
  fast: 120,
  /** Most transitions: enter, exit, expand. */
  base: 220,
  /** Larger surfaces: sheets, screens. */
  slow: 320,
} as const;

/** Cubic-bezier control points, usable by both CSS and Reanimated. */
export const easing = {
  /** Entering elements decelerate into place. */
  standard: [0.2, 0, 0, 1],
  /** Exiting elements accelerate away. */
  exit: [0.4, 0, 1, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>;

/** Critically damped spring for gesture-driven motion: no wobble. */
export const spring = {
  dampingRatio: 1,
  duration: duration.slow,
} as const;
