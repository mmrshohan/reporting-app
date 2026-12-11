import { duration, size, space } from '@report/design-tokens';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, View, type TextInputInstance } from 'react-native';
import Animated, { FadeIn, FadeOut, LayoutAnimationConfig } from 'react-native-reanimated';

import { HeaderButton } from '@/components/navigation/header-button';
import { Stack } from '@/components/navigation/stack';
import { Button } from '@/components/ui/button';
import { FieldMessage } from '@/components/ui/field-message';
import { PromptLink } from '@/components/ui/prompt-link';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { haptics } from '@/lib/haptics';
import { useShake } from '@/lib/motion';
import { useDelayedFocus } from '@/lib/use-delayed-focus';

import { requestPasswordReset } from './auth-client';
import { authCopy, describeAuthError } from './auth-messages';
import { canOpenMailApp, openMailApp } from './mail-app';
import { formatCountdown, useCountdown } from './use-countdown';
import { isValidEmail, normalizeEmail } from './validation';

const RESEND_COOLDOWN_SECONDS = 30;
const RESET_LINK_LIFETIME_MINUTES = 30;

/**
 * Presented as a sheet over Sign in: a self-contained detour that ends
 * where it started. The confirmation never reveals whether an account exists.
 */
export function ForgotPasswordScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const cooldown = useCountdown(RESEND_COOLDOWN_SECONDS, { startsRunning: false });
  const emailRef = useRef<TextInputInstance>(null);
  const { style: shakeStyle, shake } = useShake();

  useDelayedFocus(emailRef);

  async function sendResetLink() {
    const nextEmailError =
      email.trim() === '' ? authCopy.emailRequired : isValidEmail(email) ? null : authCopy.emailInvalid;
    setEmailError(nextEmailError);
    setFormError(null);
    if (nextEmailError !== null) {
      haptics.error();
      shake();
      emailRef.current?.focus();
      return;
    }

    const normalizedEmail = normalizeEmail(email);
    setIsSubmitting(true);
    try {
      await requestPasswordReset(normalizedEmail);
      Keyboard.dismiss();
      setSentTo(normalizedEmail);
      cooldown.restart();
    } catch (error) {
      haptics.error();
      setFormError(describeAuthError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSendAgain() {
    if (sentTo === null) {
      return;
    }
    setFormError(null);
    cooldown.restart();
    requestPasswordReset(sentTo).catch((error: unknown) => setFormError(describeAuthError(error)));
  }

  const isSent = sentTo !== null;
  const footerError = formError !== null && <FieldMessage message={formError} />;

  return (
    <Screen
      presentation="sheet"
      footer={
        isSent ? (
          canOpenMailApp ? (
            <>
              {footerError}
              <Button label="Open Mail" onPress={openMailApp} />
            </>
          ) : undefined
        ) : (
          <>
            {footerError}
            <Button label="Send reset link" onPress={sendResetLink} isLoading={isSubmitting} />
          </>
        )
      }>
      {/* Cancel abandons the request; once it is sent, Done confirms the detour is over. */}
      <Stack.Screen
        options={
          isSent
            ? {
                headerLeft: () => null,
                headerRight: () => <HeaderButton label="Done" isProminent onPress={() => router.back()} />,
              }
            : { headerLeft: () => <HeaderButton label="Cancel" onPress={() => router.back()} /> }
        }
      />
      <LayoutAnimationConfig skipEntering>
        <Animated.View
          key={isSent ? 'sent' : 'request'}
          entering={FadeIn.duration(duration.base)}
          exiting={FadeOut.duration(duration.fast)}>
          {isSent ? (
            <View style={styles.intro}>
              <Text variant="title" accessibilityRole="header">
                Check your email
              </Text>
              <Text color="textMuted">
                If <Text weight="600">{sentTo}</Text> has a Report account, a reset link is on its way. It
                expires in {RESET_LINK_LIFETIME_MINUTES} minutes.
              </Text>
              <View style={styles.sendAgain}>
                {cooldown.isRunning ? (
                  <Text color="textMuted" style={styles.countdown}>
                    Send again in {formatCountdown(cooldown.remaining)}
                  </Text>
                ) : (
                  <PromptLink
                    prompt="Nothing yet?"
                    action="Send again"
                    align="left"
                    onPress={handleSendAgain}
                  />
                )}
              </View>
              {!canOpenMailApp && footerError}
            </View>
          ) : (
            <>
              <View style={styles.intro}>
                <Text variant="title" accessibilityRole="header">
                  Reset your password
                </Text>
                <Text color="textMuted">We’ll email you a link to set a new password.</Text>
              </View>
              <Animated.View style={[styles.fields, shakeStyle]}>
                <TextField
                  ref={emailRef}
                  label="Email"
                  value={email}
                  onChangeText={(value) => {
                    setEmail(value);
                    setEmailError(null);
                  }}
                  onSubmitEditing={sendResetLink}
                  error={emailError}
                  editable={!isSubmitting}
                  placeholder="name@company.com"
                  textContentType="username"
                  autoComplete="email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="send"
                />
              </Animated.View>
            </>
          )}
        </Animated.View>
      </LayoutAnimationConfig>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    gap: space[2],
    marginTop: space[2],
  },
  fields: {
    marginTop: space[8],
  },
  sendAgain: {
    minHeight: size.touchTarget,
    justifyContent: 'center',
    marginTop: space[2],
  },
  countdown: {
    fontVariant: ['tabular-nums'],
  },
});
