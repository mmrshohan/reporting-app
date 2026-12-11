import { colors, type ColorPalette, type ColorScheme } from '@report/design-tokens';
import { DarkTheme, DefaultTheme, ThemeProvider, type Theme } from 'expo-router';
import { createContext, use, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { useSchemeOverride } from '@/prototype/preview-frame';

type AppTheme = {
  scheme: ColorScheme;
  colors: ColorPalette;
};

const AppThemeContext = createContext<AppTheme | null>(null);

type AppThemeProviderProps = {
  children: ReactNode;
  /** Forces an appearance, e.g. for the prototype viewer's own chrome. */
  scheme?: ColorScheme;
};

/** Provides semantic colors to product components and to the navigators. */
export function AppThemeProvider({ children, scheme: forcedScheme }: AppThemeProviderProps) {
  const systemScheme = useColorScheme();
  const override = useSchemeOverride();
  const scheme: ColorScheme = forcedScheme ?? override ?? (systemScheme === 'dark' ? 'dark' : 'light');

  const theme = useMemo<AppTheme>(() => ({ scheme, colors: colors[scheme] }), [scheme]);
  const navigationTheme = useMemo(() => toNavigationTheme(scheme), [scheme]);

  return (
    <AppThemeContext value={theme}>
      <ThemeProvider value={navigationTheme}>{children}</ThemeProvider>
    </AppThemeContext>
  );
}

/**
 * Content on a raised surface, such as a sheet. As on iOS, dark mode lifts
 * the surface so it separates from the screen it covers; light mode is
 * unchanged. Components inside keep using `bg` and `fill` as usual.
 */
export function RaisedSurface({ children }: { children: ReactNode }) {
  const { scheme, colors: palette } = useTheme();
  const raised = useMemo<AppTheme>(
    () => ({ scheme, colors: { ...palette, bg: palette.surface, fill: palette.fillRaised } }),
    [scheme, palette],
  );
  return <AppThemeContext value={raised}>{children}</AppThemeContext>;
}

export function useTheme(): AppTheme {
  const theme = use(AppThemeContext);
  if (!theme) {
    throw new Error('useTheme must be used inside AppThemeProvider.');
  }
  return theme;
}

function toNavigationTheme(scheme: ColorScheme): Theme {
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const palette = colors[scheme];
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: palette.accent,
      background: palette.bg,
      card: palette.bg,
      text: palette.text,
      border: palette.border,
      notification: palette.danger,
    },
  };
}
