import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthError, resendVerificationCode, signIn, signUp, verifyEmail } from './auth-client';
import { describeAuthError } from './auth-messages';
import { DEMO } from './demo-scenarios';

/** Runs a mock request to completion and returns its auth error code, if any. */
async function settle(request: Promise<void>): Promise<string | null> {
  const outcome = request.then(
    () => null,
    (error: unknown) => (error instanceof AuthError ? error.code : 'unexpected'),
  );
  await vi.runAllTimersAsync();
  return outcome;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('demo scenarios', () => {
  it('signs up a new email and rejects a registered one', async () => {
    expect(await settle(signUp({ email: DEMO.email, password: 'correct-horse-battery' }))).toBeNull();
    expect(await settle(signUp({ email: DEMO.emails.taken, password: 'correct-horse-battery' }))).toBe(
      'email_taken',
    );
  });

  it('normalizes the email before matching', async () => {
    const email = `  ${DEMO.emails.taken.toUpperCase()} `;
    expect(await settle(signUp({ email, password: 'correct-horse-battery' }))).toBe('email_taken');
  });

  it('reports wrong passwords, unverified accounts and transport failures', async () => {
    expect(await settle(signIn({ email: DEMO.email, password: DEMO.incorrectPassword }))).toBe(
      'invalid_credentials',
    );
    expect(await settle(signIn({ email: DEMO.emails.unverified, password: 'correct-horse-battery' }))).toBe(
      'email_unverified',
    );
    expect(await settle(signIn({ email: DEMO.emails.offline, password: 'correct-horse-battery' }))).toBe(
      'offline',
    );
    expect(await settle(signIn({ email: DEMO.emails.serverError, password: 'correct-horse-battery' }))).toBe(
      'server_error',
    );
  });
});

describe('verifyEmail', () => {
  const email = 'verify-attempts@report.test';

  it('accepts the demo code and reports an expired one', async () => {
    expect(await settle(verifyEmail({ email, code: DEMO.verificationCode }))).toBeNull();
    expect(await settle(verifyEmail({ email, code: DEMO.expiredCode }))).toBe('code_expired');
  });

  it('locks after five incorrect codes until a new code is sent', async () => {
    const results = [];
    for (let attempt = 0; attempt < 5; attempt++) {
      results.push(await settle(verifyEmail({ email, code: '111111' })));
    }
    expect(results).toEqual([
      'code_incorrect',
      'code_incorrect',
      'code_incorrect',
      'code_incorrect',
      'too_many_attempts',
    ]);

    await settle(resendVerificationCode(email));
    expect(await settle(verifyEmail({ email, code: '111111' }))).toBe('code_incorrect');
  });
});

describe('describeAuthError', () => {
  it('gives every auth failure specific, recoverable copy', () => {
    expect(describeAuthError(new AuthError('invalid_credentials'))).toBe('Email or password is incorrect.');
  });

  it('falls back to a generic retry message for unknown errors', () => {
    expect(describeAuthError(new Error('boom'))).toBe('Something went wrong on our side. Try again.');
  });
});
