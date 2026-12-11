import { Stack as NativeStack } from 'expo-router';

/**
 * iOS and Android use the native stack: real UINavigationController pushes,
 * interactive swipe-back and system sheets. The web preview substitutes a
 * JavaScript stack with the same iOS transitions (see stack.web.tsx).
 */
export const Stack = NativeStack;

export const sheetOptions = { presentation: 'modal' } as const;
