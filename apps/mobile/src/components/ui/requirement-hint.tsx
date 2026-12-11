import { space } from '@report/design-tokens';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/theme';

import { Icon } from './icon';
import { Text } from './text';

const MARKER_SIZE = 16;
const DOT_SIZE = 6;

type RequirementHintProps = {
  label: string;
  isMet: boolean;
};

/**
 * Guidance that rewards progress early and never scolds while typing: an
 * open dot until the requirement is met, then a green check. A check
 * before that point would read as already done.
 */
export function RequirementHint({ label, isMet }: RequirementHintProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.row} accessible accessibilityLabel={isMet ? `${label}, done` : label}>
      <View style={styles.marker}>
        {isMet ? (
          <Icon name="check" size={MARKER_SIZE} color="success" strokeWidth={2} />
        ) : (
          <View style={[styles.dot, { borderColor: colors.textSubtle }]} />
        )}
      </View>
      <Text variant="caption" color={isMet ? 'success' : 'textMuted'}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
  },
  marker: {
    width: MARKER_SIZE,
    height: MARKER_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    borderWidth: 1.5,
  },
});
