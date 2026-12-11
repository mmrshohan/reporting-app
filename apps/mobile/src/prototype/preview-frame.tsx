import type { ColorScheme } from '@report/design-tokens';
import type { ReactNode } from 'react';

import type { StatusBarStyle } from './protocol';

/**
 * On device there is no prototype viewer: the frame is transparent and the
 * real system appearance and safe areas apply. See preview-frame.web.tsx.
 */
export function PreviewFrame({ children }: { children: ReactNode }) {
  return children;
}

export function useSchemeOverride(): ColorScheme | null {
  return null;
}

/** The real status bar draws itself on device. */
export function useReportedStatusBar(_style: StatusBarStyle): void {}
