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
import { PromptLink } from '@/components/ui/prompt-link';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { haptics } from '@/lib/haptics';
import { useShake } from '@/lib/motion';
import { useDelayedFocus } from '@/lib/use-delayed-focus';

import { AuthError, signIn } from './auth-client';
import { authCopy, describeAuthError } from './auth-messages';
import { completeAuthentication } from './navigation';
import { isValidEmail, normalizeEmail } from './validation';

export function SignInScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const { style: shakeStyle, shake } = useShake();
  const navigation = useNavigation();

  // A prefilled email means the person came here to type their password.
  useDelayedFocus(params.email ? passwordRef : emailRef);

  function handleEmailChange(value: string) {
    setEmail(value);
    setEmailError(null);
    setFormError(null);
  }

  function handlePasswordChange(value: string) {
    setPassword(value);
    setPasswordError(null);
    setFormError(null);
  }

  function handleCreateAccount() {
    router.replace({
      pathname: '/sign-up',
      params: isValidEmail(email) ? { email: normalizeEmail(email) } : {},
    });
  }

  async function handleSubmit() {
    const nextEmailError = email.trim() === '' ? authCopy.emailRequired : null;
    const nextPasswordError = password === '' ? authCopy.passwordRequired : null;
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setFormError(null);

    if (nextEmailError !== null || nextPasswordError !== null) {
      haptics.error();
      shake();
      (nextEmailError !== null ? emailRef : passwordRef).current?.focus();
      return;
    }

    const normalizedEmail = normalizeEmail(email);
    setIsSubmitting(true);
    try {
      await signIn({ email: normalizedEmail, password });
      // Going back cancels: a result that arrives after the person left is ignored.
      if (navigation.isFocused()) {
        completeAuthentication();
      }
    } catch (error) {
      setIsSubmitting(false);
      if (!navigation.isFocused()) {
        return;
      }
      if (error instanceof AuthError && error.code === 'email_unverified') {
        // The API sends a fresh code with this response; Verify picks up from there.
        router.push({ pathname: '/verify-email', params: { email: normalizedEmail } });
        return;
      }
      haptics.error();
      setFormError(describeAuthError(error));
      // Only a rejected credential shakes; a network or server failure is not the person's input.
      if (error instanceof AuthError && error.code === 'invalid_credentials') {
        shake();
        passwordRef.current?.focus();
      }
    }
  }

  return (
    <Screen
      footer={
        <>
          {formError !== null && <FieldMessage message={formError} />}
          <Button label="Sign in" onPress={handleSubmit} isLoading={isSubmitting} />
        </>
      }>
      <Stack.Screen
        options={{ headerRight: () => <HeaderButton label="Create account" onPress={handleCreateAccount} /> }}
      />
      <View style={styles.intro}>
        <Text variant="title" accessibilityRole="header">
          Welcome back
        </Text>
      </View>

      <Animated.View style={[styles.fields, shakeStyle]}>
        <TextField
          ref={emailRef}
          label="Email"
          value={email}
          onChangeText={handleEmailChange}
          onSubmitEditing={() => passwordRef.current?.focus()}
          error={emailError}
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
        <View>
          <PasswordField
            ref={passwordRef}
            label="Password"
            value={password}
            onChangeText={handlePasswordChange}
            onSubmitEditing={handleSubmit}
            error={passwordError}
            editable={!isSubmitting}
            textContentType="password"
            autoComplete="current-password"
            returnKeyType="go"
          />
          <PromptLink
            action="Forgot password?"
            align="right"
            onPress={() =>
              router.push({ pathname: '/forgot-password', params: { email: normalizeEmail(email) } })
            }
          />
        </View>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginTop: space[4],
  },
  fields: {
    gap: space[5],
    marginTop: space[8],
  },
});
