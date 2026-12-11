import { sheetOptions, Stack } from '@/components/navigation/stack';
import { useTheme } from '@/theme/theme';

export const unstable_settings = {
  anchor: 'index',
};

/**
 * The system navigation bar, transparent and untitled: each screen carries
 * its own large title, and the bar holds only the back chevron and actions.
 */
export default function AuthLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        title: '',
        headerTransparent: true,
        headerShadowVisible: false,
        headerTintColor: colors.text,
        headerBackButtonDisplayMode: 'minimal',
      }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="sign-up" />
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="verify-email" />
      <Stack.Screen name="forgot-password" options={sheetOptions} />
    </Stack>
  );
}
