/**
 * Inputs that make the mock auth client reach every state deterministically.
 * The prototype viewer lists these so reviewers can exercise each path.
 */
export const DEMO = {
  /** Used when Verify email is opened directly from the prototype viewer. */
  email: 'you@company.com',
  verificationCode: '424242',
  expiredCode: '000000',
  incorrectPassword: 'incorrect-password',
  emails: {
    taken: 'taken@report.test',
    unverified: 'unverified@report.test',
    rateLimited: 'locked@report.test',
    offline: 'offline@report.test',
    serverError: 'error@report.test',
    slow: 'slow@report.test',
  },
} as const;

export const demoScenarios: readonly { label: string; value: string }[] = [
  { label: 'Verification code', value: DEMO.verificationCode },
  { label: 'Expired code', value: DEMO.expiredCode },
  { label: 'Email already registered', value: DEMO.emails.taken },
  { label: 'Wrong password', value: DEMO.incorrectPassword },
  { label: 'Unverified account', value: DEMO.emails.unverified },
  { label: 'Too many attempts', value: DEMO.emails.rateLimited },
  { label: 'Offline', value: DEMO.emails.offline },
  { label: 'Server error', value: DEMO.emails.serverError },
  { label: 'Slow network', value: DEMO.emails.slow },
];
