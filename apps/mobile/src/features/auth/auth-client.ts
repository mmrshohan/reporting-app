import { DEMO } from './demo-scenarios';
import { normalizeEmail } from './validation';

/**
 * Deterministic stand-in for the auth API until the generated NestJS client
 * exists. Screens depend only on these functions and `AuthError`, so the
 * swap to the real client does not touch UI code.
 */
export type AuthErrorCode =
  | 'offline'
  | 'server_error'
  | 'rate_limited'
  | 'email_taken'
  | 'invalid_credentials'
  | 'email_unverified'
  | 'code_incorrect'
  | 'code_expired'
  | 'too_many_attempts';

export class AuthError extends Error {
  override readonly name = 'AuthError';

  constructor(readonly code: AuthErrorCode) {
    super(`Auth request failed: ${code}`);
  }
}

const LATENCY_MS = 900;
const SLOW_LATENCY_MS = 4000;
const RESEND_LATENCY_MS = 600;
const MAX_CODE_ATTEMPTS = 5;

const failedCodeAttempts = new Map<string, number>();

export async function signUp(input: { email: string; password: string }): Promise<void> {
  const email = normalizeEmail(input.email);
  await simulateRequest(email);
  if (email === DEMO.emails.taken) {
    throw new AuthError('email_taken');
  }
}

export async function signIn(input: { email: string; password: string }): Promise<void> {
  const email = normalizeEmail(input.email);
  await simulateRequest(email);
  if (email === DEMO.emails.rateLimited) {
    throw new AuthError('rate_limited');
  }
  if (input.password === DEMO.incorrectPassword) {
    throw new AuthError('invalid_credentials');
  }
  if (email === DEMO.emails.unverified) {
    throw new AuthError('email_unverified');
  }
}

export async function verifyEmail(input: { email: string; code: string }): Promise<void> {
  const email = normalizeEmail(input.email);
  await simulateRequest(email);
  if (input.code === DEMO.verificationCode) {
    failedCodeAttempts.delete(email);
    return;
  }
  if (input.code === DEMO.expiredCode) {
    throw new AuthError('code_expired');
  }
  const attempts = (failedCodeAttempts.get(email) ?? 0) + 1;
  failedCodeAttempts.set(email, attempts);
  throw new AuthError(attempts >= MAX_CODE_ATTEMPTS ? 'too_many_attempts' : 'code_incorrect');
}

export async function resendVerificationCode(email: string): Promise<void> {
  await wait(RESEND_LATENCY_MS);
  failedCodeAttempts.delete(normalizeEmail(email));
}

export async function requestPasswordReset(email: string): Promise<void> {
  await simulateRequest(normalizeEmail(email));
}

async function simulateRequest(email: string): Promise<void> {
  await wait(email === DEMO.emails.slow ? SLOW_LATENCY_MS : LATENCY_MS);
  if (email === DEMO.emails.offline) {
    throw new AuthError('offline');
  }
  if (email === DEMO.emails.serverError) {
    throw new AuthError('server_error');
  }
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
