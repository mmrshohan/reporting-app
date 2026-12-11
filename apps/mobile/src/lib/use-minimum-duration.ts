import { useEffect, useState } from 'react';

/**
 * Keeps a transient state (such as a loading spinner) visible for at least
 * `minimumMs`, so very fast responses do not produce a distracting flicker.
 */
export function useMinimumDuration(isActive: boolean, minimumMs: number): boolean {
  // Each activation gets a number; the hold ends when its timer has fired.
  const [activation, setActivation] = useState(isActive ? 1 : 0);
  const [elapsedActivation, setElapsedActivation] = useState(0);
  const [wasActive, setWasActive] = useState(isActive);

  if (isActive !== wasActive) {
    setWasActive(isActive);
    if (isActive) {
      setActivation((current) => current + 1);
    }
  }

  useEffect(() => {
    if (activation === 0) {
      return;
    }
    const timeout = setTimeout(() => setElapsedActivation(activation), minimumMs);
    return () => clearTimeout(timeout);
  }, [activation, minimumMs]);

  return isActive || elapsedActivation < activation;
}
