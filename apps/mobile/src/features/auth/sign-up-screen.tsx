import { space } from '@report/design-tokens';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';
import Animated from 'react-native-reanimated';

import { HeaderButton } from '@/components/navigation/header-button';
import { Stack } from '@/components/navigation/stack';
import { Button } from '@/components/ui/button';
import { FieldMessage } from '@/components/ui/field-message';
import { PasswordField } from '@/components/ui/password-field';
import { RequirementHint } from '@/components/ui/requirement-hint';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { haptics } from '@/lib/haptics';
import { openLegalPage } from '@/lib/legal-pages';
import { layoutTransition, useShake } from '@/lib/motion';
import { useDelayedFocus } from '@/lib/use-delayed-focus';

import { AuthError, signUp } from './auth-client';
import { authCopy, describeAuthError } from './auth-messages';
import { isValidEmail, normalizeEmail, PASSWORD_MIN_LENGTH } from './validation';

export function SignUpScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  /** Set when the email already has an account: a fact to act on, not an error. */
  const [emailNotice, setEmailNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const { style: shakeStyle, shake } = useShake();

  const navigation = useNavigation();

  useDelayedFocus(emailRef);

  const isPasswordLongEnough = password.length >= PASSWORD_MIN_LENGTH;

  function goToSignIn() {
    router.replace({
      pathname: '/sign-in',
      params: isValidEmail(email) ? { email: normalizeEmail(email) } : {},
    });
  }

  function handleEmailChange(value: string) {
    setEmail(value);
    setEmailNotice(null);
    // Reward early: clear the error as soon as the input becomes valid.
    if (emailError !== null && isValidEmail(value)) {
      setEmailError(null);
    }
  }

  function handleEmailBlur() {
    // Punish late: only judge the email once the person has moved on.
    if (email.trim() !== '' && !isValidEmail(email)) {
      setEmailError(authCopy.emailInvalid);
    }
  }

  function handlePasswordChange(value: string) {
    setPassword(value);
    if (passwordError !== null && value.length >= PASSWORD_MIN_LENGTH) {
      setPasswordError(null);
    }
  }

  async function handleSubmit() {
    const nextEmailError =
      email.trim() === '' ? authCopy.emailRequired : isValidEmail(email) ? null : authCopy.emailInvalid;
    const nextPasswordError = isPasswordLongEnough ? null : authCopy.passwordTooShort;
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setFormError(null);
    setEmailNotice(null);

    if (nextEmailError !== null || nextPasswordError !== null) {
      haptics.error();
      shake();
      (nextEmailError !== null ? emailRef : passwordRef).current?.focus();
      return;
    }

    const normalizedEmail = normalizeEmail(email);
    setIsSubmitting(true);
    try {
      await signUp({ email: normalizedEmail, password });
      // Going back cancels: a result that arrives after the person left is ignored.
      if (!navigation.isFocused()) {
        return;
      }
      router.push({ pathname: '/verify-email', params: { email: normalizedEmail } });
      // The password never outlives the screen that collected it.
      setPassword('');
    } catch (error) {
      if (error instanceof AuthError && error.code === 'email_taken') {
        // Not a mistake: the person already has what they came for. Offer the way in.
        setEmailNotice(describeAuthError(error));
      } else {
        haptics.error();
        setFormError(describeAuthError(error));
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Screen
      footer={
        <>
          {formError !== null && <FieldMessage message={formError} />}
          <Button label="Create account" onPress={handleSubmit} isLoading={isSubmitting} />
        </>
      }>
      <Stack.Screen options={{ headerRight: () => <HeaderButton label="Sign in" onPress={goToSignIn} /> }} />
      <View style={styles.intro}>
        <Text variant="title" accessibilityRole="header">
          Create your account
        </Text>
        <Text color="textMuted">It takes about a minute.</Text>
      </View>

      <Animated.View style={[styles.fields, shakeStyle]}>
        <TextField
          ref={emailRef}
          label="Email"
          value={email}
          onChangeText={handleEmailChange}
          onBlur={handleEmailBlur}
          onSubmitEditing={() => passwordRef.current?.focus()}
          error={emailError}
          hint={
            emailNotice !== null && (
              <FieldMessage
                tone="notice"
                message={emailNotice}
                action={{ label: 'Sign in', onPress: goToSignIn }}
              />
            )
          }
          editable={!isSubmitting}
          placeholder="name@company.com"
          textContentType="username"
          autoComplete="email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="next"
          submitBehavior="submit"
        />
        <PasswordField
          ref={passwordRef}
          label="Password"
          value={password}
          onChangeText={handlePasswordChange}
          onSubmitEditing={handleSubmit}
          error={passwordError}
          editable={!isSubmitting}
          hint={<RequirementHint label={authCopy.passwordHint} isMet={isPasswordLongEnough} />}
          textContentType="newPassword"
          autoComplete="new-password"
          passwordRules={`minlength: ${PASSWORD_MIN_LENGTH};`}
          returnKeyType="go"
        />
      </Animated.View>

      <Animated.View layout={layoutTransition} style={styles.legal}>
        <Text variant="caption" color="textMuted">
          By creating an account, you agree to the{' '}
          <LegalLink label="Terms of Service" onPress={() => openLegalPage('terms')} /> and{' '}
          <LegalLink label="Privacy Policy" onPress={() => openLegalPage('privacy')} />.
        </Text>
      </Animated.View>
    </Screen>
  );
}

function LegalLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Text variant="caption" weight="500" onPress={onPress} accessibilityRole="link" suppressHighlighting>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  intro: {
    gap: space[2],
    marginTop: space[4],
  },
  fields: {
    gap: space[5],
    marginTop: space[8],
  },
  legal: {
    marginTop: space[6],
  },
});
