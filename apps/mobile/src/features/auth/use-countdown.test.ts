import { describe, expect, it } from 'vitest';

import { formatCountdown } from './use-countdown';

describe('formatCountdown', () => {
  it.each([
    [30, '0:30'],
    [9, '0:09'],
    [0, '0:00'],
    [75, '1:15'],
  ])('formats %d seconds as %s', (seconds, expected) => {
    expect(formatCountdown(seconds)).toBe(expected);
  });
});
