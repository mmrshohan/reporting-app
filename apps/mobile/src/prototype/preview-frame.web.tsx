import type { ColorScheme } from '@report/design-tokens';
import { Redirect, router, usePathname, type Href } from 'expo-router';
import { createContext, use, useEffect, useRef, useState, type ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import {
  FRAME_QUERY,
  isMessage,
  type AppMessage,
  type FrameConfig,
  type StatusBarStyle,
  type ViewerMessage,
} from './protocol';

const PROTOTYPE_PATH = '/prototype';
/** Below this width a browser is treated as a phone and gets the app itself. */
const DESKTOP_MIN_WIDTH = 768;

const SchemeOverrideContext = createContext<ColorScheme | null>(null);

export function useSchemeOverride(): ColorScheme | null {
  return use(SchemeOverrideContext);
}

/**
 * Web-only wrapper. Inside the prototype viewer's iframe it simulates the
 * device (safe areas, appearance) and reports navigation to the viewer.
 * Opened directly on a desktop browser, the app root sends you to the viewer.
 */
export function PreviewFrame({ children }: { children: ReactNode }) {
  if (isEmbedded()) {
    return <EmbeddedFrame>{children}</EmbeddedFrame>;
  }
  return <DesktopRedirect>{children}</DesktopRedirect>;
}

function EmbeddedFrame({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<FrameConfig>(readInitialConfig);
  const pathname = usePathname();

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin || !isMessage<ViewerMessage>(event.data)) {
        return;
      }
      const message = event.data;
      if (message.type === 'report:configure') {
        setConfig(message.config);
      } else {
        navigateToStack(message.stack);
      }
    }
    window.addEventListener('message', handleMessage);
    postToViewer({ type: 'report:ready' });
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    postToViewer({ type: 'report:route', pathname });
  }, [pathname]);

  const insets = { top: config.insets.top, bottom: config.insets.bottom, left: 0, right: 0 };

  return (
    <SchemeOverrideContext value={config.scheme}>
      <SafeAreaInsetsContext.Provider value={insets}>{children}</SafeAreaInsetsContext.Provider>
    </SchemeOverrideContext>
  );
}

/**
 * Status bar requests, oldest first. Like the native status bar, the most
 * recently mounted request wins and unmounting restores the one beneath.
 */
let statusBarRequests: { style: StatusBarStyle }[] = [];

function reportStatusBar() {
  postToViewer({ type: 'report:status-bar', style: statusBarRequests.at(-1)?.style ?? null });
}

export function useReportedStatusBar(style: StatusBarStyle): void {
  const request = useRef({ style });

  useEffect(() => {
    if (!isEmbedded()) {
      return;
    }
    const current = request.current;
    statusBarRequests.push(current);
    reportStatusBar();
    return () => {
      statusBarRequests = statusBarRequests.filter((candidate) => candidate !== current);
      reportStatusBar();
    };
  }, []);

  // Updates keep the request's place in the stack.
  useEffect(() => {
    request.current.style = style;
    if (isEmbedded()) {
      reportStatusBar();
    }
  }, [style]);
}

function DesktopRedirect({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  if (pathname === '/' && width >= DESKTOP_MIN_WIDTH) {
    return <Redirect href={PROTOTYPE_PATH} />;
  }
  return children;
}

function isEmbedded(): boolean {
  return typeof window !== 'undefined' && window.self !== window.top;
}

function readInitialConfig(): FrameConfig {
  const params = new URLSearchParams(window.location.search);
  return {
    scheme: params.get(FRAME_QUERY.scheme) === 'dark' ? 'dark' : 'light',
    insets: {
      top: Number(params.get(FRAME_QUERY.insetTop) ?? 0),
      bottom: Number(params.get(FRAME_QUERY.insetBottom) ?? 0),
    },
  };
}

function postToViewer(message: AppMessage) {
  window.parent.postMessage(message, window.location.origin);
}

/** Rebuilds the navigation stack so the viewer can jump to any screen. */
function navigateToStack(stack: string[]) {
  const [root, ...rest] = stack;
  if (root === undefined) {
    return;
  }
  if (router.canDismiss()) {
    router.dismissAll();
  }
  router.replace(root as Href);
  for (const href of rest) {
    router.push(href as Href);
  }
}
