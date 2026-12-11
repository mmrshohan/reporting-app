import { space } from '@report/design-tokens';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';

/** Long enough to watch the label hand over to the spinner and back. */
const DEMO_REQUEST_MS = 1500;

/** Every state of Button at real size. Pressing the first one runs a request. */
export function ButtonPage() {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      return;
    }
    const timeout = setTimeout(() => setIsLoading(false), DEMO_REQUEST_MS);
    return () => clearTimeout(timeout);
  }, [isLoading]);

  return (
    <Screen contentStyle={styles.content}>
      <Text variant="title" accessibilityRole="header">
        Button
      </Text>
      <Specimen label="Primary">
        <Button label="Continue" isLoading={isLoading} onPress={() => setIsLoading(true)} />
      </Specimen>
      <Specimen label="Primary, loading">
        <Button label="Continue" isLoading onPress={() => {}} />
      </Specimen>
      <Specimen label="Text">
        <Button variant="text" label="Sign in" onPress={() => {}} />
      </Specimen>
    </Screen>
  );
}

function Specimen({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.specimen}>
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: space[4],
    gap: space[8],
  },
  specimen: {
    gap: space[3],
  },
});
