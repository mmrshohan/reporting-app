import { AuthError, type AuthErrorCode } from './auth-client';
import { PASSWORD_MIN_LENGTH } from './validation';

/** User-facing copy: calm, specific, and always says how to recover. */
export const authCopy = {
  emailRequired: 'Enter your email.',
  emailInvalid: 'Enter a valid email address.',
  passwordRequired: 'Enter your password.',
  passwordTooShort: `Use at least ${PASSWORD_MIN_LENGTH} characters.`,
  passwordHint: `At least ${PASSWORD_MIN_LENGTH} characters`,
} as const;

const errorCopy: Record<AuthErrorCode, string> = {
  offline: 'You’re offline. Check your connection and try again.',
  server_error: 'Something went wrong on our side. Try again.',
  rate_limited: 'Too many attempts. Try again in a minute.',
  email_taken: 'You already have an account with this email.',
  invalid_credentials: 'Email or password is incorrect.',
  email_unverified: 'Verify your email to continue.',
  code_incorrect: 'That code isn’t right. Try again.',
  code_expired: 'That code expired, so we sent a new one.',
  too_many_attempts: 'Too many attempts. Request a new code.',
};

export function describeAuthError(error: unknown): string {
  if (error instanceof AuthError) {
    return errorCopy[error.code];
  }
  return errorCopy.server_error;
}
