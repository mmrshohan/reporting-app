import { space } from '@report/design-tokens';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';

/**
 * Where authentication lands. The real home (reports list and the record
 * control) is the next screen to design; this keeps the flow complete.
 */
export function HomeScreen() {
  return (
    <Screen footer={<Button variant="text" label="Sign out" onPress={() => router.replace('/')} />}>
      <View style={styles.center}>
        <Text variant="title" align="center" accessibilityRole="header">
          You’re signed in
        </Text>
        <Text color="textMuted" align="center">
          Your reports will live here. Home is the next screen we design.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    gap: space[2],
  },
});
