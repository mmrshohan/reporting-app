import { describe, expect, it } from 'vitest';

import { isValidEmail, normalizeEmail } from './validation';

describe('isValidEmail', () => {
  it.each(['you@company.com', 'first.last+tag@sub.example.co', '  padded@company.com  '])(
    'accepts %s',
    (email) => {
      expect(isValidEmail(email)).toBe(true);
    },
  );

  it.each([
    '',
    'you',
    'you@company',
    'you@company.c',
    '@company.com',
    'you @company.com',
    'you@@company.com',
  ])('rejects %j', (email) => {
    expect(isValidEmail(email)).toBe(false);
  });
});

describe('normalizeEmail', () => {
  it('trims and lowercases so one address maps to one account', () => {
    expect(normalizeEmail('  You@Company.COM ')).toBe('you@company.com');
  });
});
