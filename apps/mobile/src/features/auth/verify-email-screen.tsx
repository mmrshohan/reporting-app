import { duration, size, space } from '@report/design-tokens';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useRef, useState, type Ref } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  StyleSheet,
  View,
  type TextInputInstance,
  type ViewStyle,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LayoutAnimationConfig,
  type AnimatedStyle,
} from 'react-native-reanimated';

import { Stack } from '@/components/navigation/stack';
import { CodeInput } from '@/components/ui/code-input';
import { FieldMessage } from '@/components/ui/field-message';
import { PromptLink } from '@/components/ui/prompt-link';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { haptics } from '@/lib/haptics';
import { useShake } from '@/lib/motion';
import { useDelayedFocus } from '@/lib/use-delayed-focus';
import { useTheme } from '@/theme/theme';

import { AuthError, resendVerificationCode, verifyEmail } from './auth-client';
import { describeAuthError } from './auth-messages';
import { DEMO } from './demo-scenarios';
import { completeAuthentication } from './navigation';
import { formatCountdown, useCountdown } from './use-countdown';
import { VerificationSuccess } from './verification-success';

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 30;
/** A beat after the last digit so the person sees their code before it submits. */
const AUTO_SUBMIT_DELAY_MS = 120;
/** How long the success moment holds, after the badge lands, before the app takes over. */
const SUCCESS_HOLD_MS = 800;
const CODE_SENT_NOTICE_MS = 2000;

type Status = 'entering' | 'verifying' | 'verified';
type Message = { text: string; tone: 'error' | 'notice' };

export function VerifyEmailScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const email = params.email ?? DEMO.email;
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<Status>('entering');
  const [message, setMessage] = useState<Message | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [resendState, setResendState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const cooldown = useCountdown(RESEND_COOLDOWN_SECONDS);
  const inputRef = useRef<TextInputInstance>(null);
  const { style: shakeStyle, shake } = useShake();

  const navigation = useNavigation();

  useDelayedFocus(inputRef);

  const isVerified = status === 'verified';

  function handleCodeChange(next: string) {
    setCode(next);
    setMessage(null);
    if (next.length === CODE_LENGTH) {
      setTimeout(() => void verify(next), AUTO_SUBMIT_DELAY_MS);
    }
  }

  async function verify(value: string) {
    setStatus('verifying');
    try {
      await verifyEmail({ email, code: value });
      // Going back cancels: a result that arrives after the person left is ignored.
      if (!navigation.isFocused()) {
        return;
      }
      setStatus('verified');
      Keyboard.dismiss();
      haptics.success();
      setTimeout(completeAuthentication, duration.slow + SUCCESS_HOLD_MS);
    } catch (verifyError) {
      setStatus('entering');
      setCode('');
      const errorCode = verifyError instanceof AuthError ? verifyError.code : null;
      if (errorCode === 'code_expired') {
        // The system already fixed it by sending a new code; nothing here is the person's mistake.
        setMessage({ text: describeAuthError(verifyError), tone: 'notice' });
        cooldown.restart();
        inputRef.current?.focus();
        return;
      }
      haptics.error();
      shake();
      setMessage({ text: describeAuthError(verifyError), tone: 'error' });
      if (errorCode === 'too_many_attempts') {
        setIsLocked(true);
        return;
      }
      inputRef.current?.focus();
    }
  }

  async function handleResend() {
    if (resendState !== 'idle') {
      return;
    }
    setResendState('sending');
    try {
      await resendVerificationCode(email);
      setIsLocked(false);
      setMessage(null);
      setResendState('sent');
      cooldown.restart();
      setTimeout(() => setResendState('idle'), CODE_SENT_NOTICE_MS);
      inputRef.current?.focus();
    } catch (resendError) {
      setResendState('idle');
      setMessage({ text: describeAuthError(resendError), tone: 'error' });
    }
  }

  function handleChangeEmail() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/sign-up');
    }
  }

  return (
    <Screen>
      {/* Once verified there is nothing to go back to; the app takes over. */}
      <Stack.Screen
        options={
          isVerified ? { headerBackVisible: false, headerLeft: () => null, gestureEnabled: false } : {}
        }
      />
      <LayoutAnimationConfig skipEntering>
        {isVerified ? (
          <Animated.View key="verified" entering={FadeIn.duration(duration.base)} style={styles.success}>
            <View style={styles.successAbove} />
            <VerificationSuccess />
            <View style={styles.successCopy}>
              <Text variant="title" align="center" accessibilityRole="header">
                You’re in.
              </Text>
              <Text color="textMuted" align="center">
                Email verified.
              </Text>
            </View>
            <View style={styles.successBelow} />
          </Animated.View>
        ) : (
          <Animated.View key="entering" exiting={FadeOut.duration(duration.fast)}>
            <View style={styles.intro}>
              <Text variant="title" accessibilityRole="header">
                Check your email
              </Text>
              <Text color="textMuted">
                Enter the {CODE_LENGTH}-digit code we sent to <Text weight="600">{email}</Text>.
              </Text>
            </View>

            <CodeEntry
              ref={inputRef}
              code={code}
              onChangeCode={handleCodeChange}
              isVerifying={status === 'verifying'}
              isLocked={isLocked}
              message={message}
              shakeStyle={shakeStyle}
            />

            <View style={styles.actions}>
              <View style={styles.resend}>
                {resendState === 'sent' ? (
                  <Text color="textMuted">New code sent</Text>
                ) : cooldown.isRunning && !isLocked ? (
                  <Text color="textMuted" accessibilityLiveRegion="none" style={styles.countdown}>
                    Resend code in {formatCountdown(cooldown.remaining)}
                  </Text>
                ) : (
                  <PromptLink
                    action={resendState === 'sending' ? 'Sending…' : 'Resend code'}
                    onPress={handleResend}
                  />
                )}
              </View>
              <PromptLink action="Change email" onPress={handleChangeEmail} />
            </View>
          </Animated.View>
        )}
      </LayoutAnimationConfig>
    </Screen>
  );
}

type CodeEntryProps = {
  code: string;
  onChangeCode: (code: string) => void;
  isVerifying: boolean;
  isLocked: boolean;
  message: Message | null;
  shakeStyle: AnimatedStyle<ViewStyle>;
  ref: Ref<TextInputInstance>;
};

/**
 * The cells, with the spinner laid over them while the code is checked so
 * nothing below moves, and the message about the last attempt underneath.
 * Only an error turns the cells red; a notice leaves them as they are.
 */
function CodeEntry({ code, onChangeCode, isVerifying, isLocked, message, shakeStyle, ref }: CodeEntryProps) {
  const { colors } = useTheme();
  const hasError = message?.tone === 'error';

  return (
    <View style={styles.codeEntry}>
      <View>
        <Animated.View style={shakeStyle}>
          <CodeInput
            ref={ref}
            value={code}
            onChangeText={onChangeCode}
            length={CODE_LENGTH}
            hasError={hasError}
            isDisabled={isVerifying || isLocked}
          />
        </Animated.View>
        {isVerifying && (
          <Animated.View
            entering={FadeIn.duration(duration.fast)}
            exiting={FadeOut.duration(duration.fast)}
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, styles.spinner]}>
            <ActivityIndicator color={colors.text} accessibilityLabel="Checking code" />
          </Animated.View>
        )}
      </View>
      {message !== null && <FieldMessage message={message.text} tone={message.tone} />}
    </View>
  );
}

const styles = StyleSheet.create({
  intro: {
    gap: space[2],
    marginTop: space[4],
  },
  codeEntry: {
    gap: space[3],
    marginTop: space[8],
  },
  spinner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    alignItems: 'center',
    gap: space[1],
    marginTop: space[6],
  },
  resend: {
    minHeight: size.touchTarget,
    justifyContent: 'center',
  },
  countdown: {
    fontVariant: ['tabular-nums'],
  },
  // The success moment sits a little above centre, where the eye rests.
  success: {
    flex: 1,
    alignItems: 'center',
  },
  successAbove: {
    flex: 2,
  },
  successCopy: {
    gap: space[2],
    marginTop: space[6],
  },
  successBelow: {
    flex: 3,
  },
});
