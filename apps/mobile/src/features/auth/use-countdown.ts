import { useEffect, useState } from 'react';

/**
 * A whole-second countdown, used for resend cooldowns. It runs from mount
 * unless `startsRunning` is false; `restart` always starts it from the top.
 */
export function useCountdown(seconds: number, { startsRunning = true } = {}) {
  const [remaining, setRemaining] = useState(startsRunning ? seconds : 0);

  useEffect(() => {
    if (remaining <= 0) {
      return;
    }
    const timeout = setTimeout(() => setRemaining((current) => current - 1), 1000);
    return () => clearTimeout(timeout);
  }, [remaining]);

  return {
    remaining,
    isRunning: remaining > 0,
    restart: () => setRemaining(seconds),
  };
}

export function formatCountdown(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}
