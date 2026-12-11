import type { ColorScheme } from '@report/design-tokens';

/**
 * Messages between the prototype viewer and the app running inside its
 * device frame. Both run on the same origin; messages from any other
 * origin are ignored.
 */
export type FrameConfig = {
  scheme: ColorScheme;
  insets: { top: number; bottom: number };
};

export type ViewerMessage =
  { type: 'report:configure'; config: FrameConfig } | { type: 'report:navigate'; stack: string[] };

/** `null` means the scheme's default: dark content on light, light on dark. */
export type StatusBarStyle = 'light' | 'dark' | null;

export type AppMessage =
  | { type: 'report:ready' }
  | { type: 'report:route'; pathname: string }
  | { type: 'report:status-bar'; style: StatusBarStyle };

const MESSAGE_PREFIX = 'report:';

export function isMessage<T extends ViewerMessage | AppMessage>(data: unknown): data is T {
  return (
    typeof data === 'object' &&
    data !== null &&
    'type' in data &&
    typeof data.type === 'string' &&
    data.type.startsWith(MESSAGE_PREFIX)
  );
}

/** Initial frame configuration travels in the iframe URL to avoid a flash. */
export const FRAME_QUERY = {
  scheme: 'scheme',
  insetTop: 'insetTop',
  insetBottom: 'insetBottom',
} as const;
