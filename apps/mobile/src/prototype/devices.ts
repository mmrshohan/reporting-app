/**
 * Phone sizes the design is verified at (docs/DESIGN.md): the 375pt
 * baseline, the most common modern size, and the largest phone.
 */
export type Device = {
  id: 'small' | 'standard' | 'large';
  label: string;
  width: number;
  height: number;
  insets: { top: number; bottom: number };
  screenRadius: number;
  /** Island phones are nearly all screen; home-button phones have a forehead and chin. */
  body: 'island' | 'home-button';
};

export const DEVICES: readonly Device[] = [
  {
    id: 'small',
    label: 'Small',
    width: 375,
    height: 667,
    insets: { top: 20, bottom: 0 },
    screenRadius: 0,
    body: 'home-button',
  },
  {
    id: 'standard',
    label: 'Standard',
    width: 393,
    height: 852,
    insets: { top: 59, bottom: 34 },
    screenRadius: 55,
    body: 'island',
  },
  {
    id: 'large',
    label: 'Large',
    width: 440,
    height: 956,
    insets: { top: 62, bottom: 34 },
    screenRadius: 62,
    body: 'island',
  },
];

export const DEFAULT_DEVICE_ID: Device['id'] = 'standard';
