import { letterSpacing, typography, type ColorToken, type TypographyToken } from '@report/design-tokens';
import { Text as NativeText, StyleSheet, type TextProps as NativeTextProps } from 'react-native';

import { appliesSystemTracking, fontFamily } from '@/theme/fonts';
import { useTheme } from '@/theme/theme';

export type TextProps = NativeTextProps & {
  variant?: TypographyToken;
  color?: ColorToken;
  /** Overrides the variant's weight; used for emphasis such as button labels. */
  weight?: '400' | '500' | '600';
  align?: 'auto' | 'left' | 'center' | 'right';
};

/** All product text goes through this component so the type scale is enforced. */
export function Text({ variant = 'body', color = 'text', weight, align, style, ...props }: TextProps) {
  const { colors } = useTheme();
  return (
    <NativeText
      {...props}
      style={[
        variantStyles[variant],
        { color: colors[color] },
        weight !== undefined && { fontWeight: weight },
        align !== undefined && { textAlign: align },
        style,
      ]}
    />
  );
}

function createVariantStyle(variant: TypographyToken) {
  const scale = typography[variant];
  return {
    fontFamily,
    fontSize: scale.fontSize,
    lineHeight: scale.lineHeight,
    fontWeight: scale.fontWeight,
    letterSpacing: appliesSystemTracking ? undefined : letterSpacing[variant],
  };
}

export const variantStyles = StyleSheet.create({
  display: createVariantStyle('display'),
  title: createVariantStyle('title'),
  heading: createVariantStyle('heading'),
  body: createVariantStyle('body'),
  callout: createVariantStyle('callout'),
  caption: createVariantStyle('caption'),
});
