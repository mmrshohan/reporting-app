import { useEffect, type RefObject } from 'react';
import type { TextInputInstance } from 'react-native';

/** Long enough for a push transition to settle before the keyboard rises. */
const AFTER_TRANSITION_MS = 400;

/**
 * Focuses an input once the screen has arrived. Focusing mid-transition
 * makes the keyboard and the push animation compete.
 */
export function useDelayedFocus(ref: RefObject<TextInputInstance | null>, delayMs = AFTER_TRANSITION_MS) {
  useEffect(() => {
    const timeout = setTimeout(() => ref.current?.focus(), delayMs);
    return () => clearTimeout(timeout);
  }, [ref, delayMs]);
}
