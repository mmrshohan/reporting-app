import { router } from 'expo-router';

/**
 * Leaves the auth flow for the signed-in app. Home replaces the whole auth
 * group in the root stack, so neither back nor swipe can return to a
 * sign-in screen.
 */
export function completeAuthentication() {
  router.replace('/home');
}
