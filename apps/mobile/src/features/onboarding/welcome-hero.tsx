import { duration, elevation, radius, space, typography } from '@report/design-tokens';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { ease, timing } from '@/lib/motion';
import { useTheme } from '@/theme/theme';

/**
 * Shows what version one really does in about 2.5 seconds: spoken words
 * become text, the text is filed as a report, and it joins the reports
 * already filed. The words are never rewritten, because AI refinement is
 * not part of version one.
 */
const SENTENCE = 'Site visit done. Two units failed inspection, follow-up Thursday.';
const WORDS = SENTENCE.split(' ');
const BAR_PEAKS = [0.45, 0.85, 0.6, 1, 0.5] as const;
const BAR_HEIGHT = 14;
const PULSES = 3;

/** Earlier reports peeking out behind the new one, nearest first. */
const FILED_REPORTS = [
  { scale: 0.94, offset: -16, opacity: 0.7 },
  { scale: 0.88, offset: -32, opacity: 0.4 },
] as const;
/** Room above the card for the filed reports to peek into. */
const STACK_ROOM = space[6];

const timeline = {
  dictationStart: 300,
  wordStagger: 100,
  barStagger: 60,
  dictationEnd: 1500,
  header: 1720,
  status: 2040,
  filedStagger: 60,
} as const;

export function WelcomeHero() {
  const { colors, scheme } = useTheme();
  const isReducedMotion = useReducedMotion();
  // With motion, the card's contents animate in; without it, the card opens
  // on its final state, so it fades in as a whole instead.
  const heroOpacity = useSharedValue(isReducedMotion ? 0 : 1);

  useEffect(() => {
    if (isReducedMotion) {
      heroOpacity.set(withTiming(1, timing.base));
    }
  }, [heroOpacity, isReducedMotion]);

  const heroStyle = useAnimatedStyle(() => ({ opacity: heroOpacity.value }));
  const cardSurface: ViewStyle = {
    backgroundColor: colors.surface,
    boxShadow: elevation[scheme].raised,
    // White on white needs an edge; in dark mode the lighter surface is the edge.
    ...(scheme === 'light' && { borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }),
  };

  return (
    <Animated.View
      style={[styles.stack, heroStyle]}
      accessible
      accessibilityRole="image"
      accessibilityLabel="A dictated sentence becomes a report and is filed with the others.">
      {/* Drawn farthest first, so nearer reports sit on top. */}
      {[...FILED_REPORTS].reverse().map((report, index) => (
        <FiledReport
          key={report.scale}
          {...report}
          delay={timeline.status + (FILED_REPORTS.length - 1 - index) * timeline.filedStagger}
          isStatic={isReducedMotion}
          style={cardSurface}
        />
      ))}

      <View style={[styles.card, cardSurface]}>
        <View style={styles.headerSlot}>
          {/* With reduced motion the card opens on its final state: no dictation phase. */}
          {!isReducedMotion && (
            <FadeAway at={timeline.dictationEnd} style={[StyleSheet.absoluteFill, styles.row]}>
              <Icon name="mic" size={16} color="text" strokeWidth={2} />
              <View style={styles.bars}>
                {BAR_PEAKS.map((peak, index) => (
                  <Bar
                    key={index}
                    peak={peak}
                    delay={timeline.dictationStart + index * timeline.barStagger}
                  />
                ))}
              </View>
            </FadeAway>
          )}
          <Reveal at={timeline.header} isStatic={isReducedMotion} style={StyleSheet.absoluteFill}>
            <Text variant="caption" color="textMuted" numberOfLines={1}>
              Northfield Ops · Today 09:41
            </Text>
          </Reveal>
        </View>

        <View style={styles.sentence}>
          {WORDS.map((word, index) => (
            <Word
              key={`${word}-${index}`}
              word={word}
              delay={timeline.dictationStart + index * timeline.wordStagger}
              isStatic={isReducedMotion}
            />
          ))}
        </View>

        <View style={styles.statusSlot}>
          {!isReducedMotion && (
            <FadeAway at={timeline.status} style={[StyleSheet.absoluteFill, styles.row]}>
              <Text variant="caption" color="textMuted">
                Transcribing…
              </Text>
            </FadeAway>
          )}
          <Reveal
            at={timeline.status}
            isStatic={isReducedMotion}
            style={[StyleSheet.absoluteFill, styles.row]}>
            <Icon name="check" size={16} color="success" strokeWidth={2} />
            <Text variant="caption" color="success" weight="500">
              Submitted
            </Text>
          </Reveal>
        </View>
      </View>
    </Animated.View>
  );
}

type FiledReportProps = {
  scale: number;
  offset: number;
  opacity: number;
  delay: number;
  isStatic: boolean;
  style: ViewStyle;
};

/** A report filed earlier. It rises into view behind the new one as that one is submitted. */
function FiledReport({ scale, offset, opacity, delay, isStatic, style }: FiledReportProps) {
  const progress = useSharedValue(isStatic ? 1 : 0);

  useEffect(() => {
    if (!isStatic) {
      progress.set(withDelay(delay, withTiming(1, timing.slow)));
    }
  }, [delay, isStatic, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value * opacity,
    transform: [{ translateY: progress.value * offset }, { scale }],
  }));

  return <Animated.View style={[styles.filed, style, animatedStyle]} />;
}

function Bar({ peak, delay }: { peak: number; delay: number }) {
  const { colors } = useTheme();
  const scale = useSharedValue(0.3);

  useEffect(() => {
    scale.set(
      withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(peak, { duration: duration.base, easing: ease.standard }),
            withTiming(0.3, { duration: duration.base, easing: ease.standard }),
          ),
          PULSES,
        ),
      ),
    );
  }, [delay, peak, scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: scale.value }] }));

  return <Animated.View style={[styles.bar, { backgroundColor: colors.text }, style]} />;
}

function Word({ word, delay, isStatic }: { word: string; delay: number; isStatic: boolean }) {
  const progress = useSharedValue(isStatic ? 1 : 0);

  useEffect(() => {
    if (!isStatic) {
      progress.set(withDelay(delay, withTiming(1, timing.fast)));
    }
  }, [delay, isStatic, progress]);

  const style = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * 4 }],
  }));

  return (
    <Animated.View style={style}>
      <Text variant="heading" weight="400">{`${word} `}</Text>
    </Animated.View>
  );
}

type TimedProps = {
  at: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

type RevealProps = TimedProps & {
  isStatic: boolean;
};

/** Fades an element in from slightly above at a point on the timeline. */
function Reveal({ at, isStatic, style, children }: RevealProps) {
  const progress = useSharedValue(isStatic ? 1 : 0);

  useEffect(() => {
    if (!isStatic) {
      progress.set(withDelay(at, withTiming(1, timing.slow)));
    }
  }, [at, isStatic, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * -8 }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}

/** Fades an element out at a point on the timeline, making way for what replaces it. */
function FadeAway({ at, style, children }: TimedProps) {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.set(withDelay(at, withTiming(0, timing.exit)));
  }, [at, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  stack: {
    paddingTop: STACK_ROOM,
  },
  filed: {
    position: 'absolute',
    top: STACK_ROOM,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: radius.lg,
  },
  card: {
    borderRadius: radius.lg,
    padding: space[5],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  headerSlot: {
    height: typography.caption.lineHeight,
  },
  bars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: BAR_HEIGHT,
  },
  bar: {
    width: 3,
    height: BAR_HEIGHT,
    borderRadius: 1.5,
  },
  sentence: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: space[3],
  },
  statusSlot: {
    height: typography.caption.lineHeight,
    marginTop: space[4],
  },
});
