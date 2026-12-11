import type { StatusBarProps } from 'expo-status-bar';

import { useReportedStatusBar } from '@/prototype/preview-frame';

/**
 * Browsers have no status bar. Inside the prototype viewer the requested
 * style is reported to the device frame, which draws the status bar.
 */
export function StatusBar({ style }: StatusBarProps) {
  useReportedStatusBar(style === 'light' || style === 'dark' ? style : null);
  return null;
}
