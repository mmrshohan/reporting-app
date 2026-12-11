import { openBrowserAsync } from 'expo-web-browser';

/**
 * Legal documents live on the web app so they can change without an app
 * release. In development they fall back to the local web app; a release
 * build without the variable fails at launch rather than shipping dead links.
 */
const webBaseUrl = process.env.EXPO_PUBLIC_WEB_BASE_URL ?? (__DEV__ ? 'http://localhost:3000' : undefined);

if (webBaseUrl === undefined) {
  throw new Error('EXPO_PUBLIC_WEB_BASE_URL must be set for release builds.');
}

const paths = {
  terms: '/legal/terms',
  privacy: '/legal/privacy',
} as const;

export type LegalPage = keyof typeof paths;

/** Opens the page in the in-app browser, so the person never leaves sign-up. */
export function openLegalPage(page: LegalPage) {
  return openBrowserAsync(new URL(paths[page], webBaseUrl).toString());
}
