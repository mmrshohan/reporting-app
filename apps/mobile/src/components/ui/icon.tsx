import type { ColorToken } from '@report/design-tokens';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/theme/theme';

/**
 * One icon set: 24pt grid, 1.75pt stroke, round caps and joins.
 * Icons support text and rarely replace it.
 */
const glyphs = {
  'chevron-left': <Path d="M14.5 5.5 8 12l6.5 6.5" />,
  eye: (
    <>
      <Path d="M2.75 12S6.25 5.75 12 5.75 21.25 12 21.25 12 17.75 18.25 12 18.25 2.75 12 2.75 12Z" />
      <Circle cx={12} cy={12} r={3} />
    </>
  ),
  'eye-off': (
    <>
      <Path d="M3.5 3.5l17 17" />
      <Path d="M10.4 6a9.7 9.7 0 0 1 1.6-.25c5.75 0 9.25 6.25 9.25 6.25a17 17 0 0 1-2.85 3.6" />
      <Path d="M6.7 6.7C4.2 8.35 2.75 12 2.75 12S6.25 18.25 12 18.25a9.5 9.5 0 0 0 4.35-1.05" />
      <Path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
  check: <Path d="M5.5 12.5l4.25 4.25L18.5 8" />,
  alert: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 7.75v5" />
      <Path d="M12 16.25v.01" />
    </>
  ),
  mic: (
    <>
      <Rect x={9} y={3} width={6} height={11} rx={3} />
      <Path d="M5.75 11a6.25 6.25 0 0 0 12.5 0" />
      <Path d="M12 17.25V21" />
    </>
  ),
} as const;

export type IconName = keyof typeof glyphs;

type IconProps = {
  name: IconName;
  size?: number;
  color?: ColorToken;
  strokeWidth?: number;
};

export function Icon({ name, size = 24, color = 'text', strokeWidth = 1.75 }: IconProps) {
  const { colors } = useTheme();
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={colors[color]}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden>
      {glyphs[name]}
    </Svg>
  );
}
