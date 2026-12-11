import { space } from '@report/design-tokens';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';

import { WelcomeHero } from './welcome-hero';

/**
 * First launch. One screen, no carousel: show the product working, then
 * offer two doors. Everything else waits until it is needed.
 */
export function WelcomeScreen() {
  return (
    <Screen
      footer={
        <>
          <Button label="Create account" onPress={() => router.push('/sign-up')} />
          <Button variant="text" label="Sign in" onPress={() => router.push('/sign-in')} />
        </>
      }>
      <View style={styles.heroArea}>
        <View style={styles.aboveHero} />
        <WelcomeHero />
        <View style={styles.belowHero} />
      </View>
      <View style={styles.copy}>
        <Text variant="display" accessibilityRole="header">
          Say it. It’s reported.
        </Text>
        <Text color="textMuted">Type or dictate. We file it in the right workspace for you.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroArea: {
    flex: 1,
  },
  // Below centre, nearer the headline it illustrates than the top edge, so the two read as one.
  aboveHero: {
    flex: 3,
    minHeight: space[6],
  },
  belowHero: {
    flex: 2,
    minHeight: space[8],
  },
  copy: {
    gap: space[3],
    paddingBottom: space[4],
  },
});
