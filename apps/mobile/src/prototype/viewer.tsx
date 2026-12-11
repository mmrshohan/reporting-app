import { radius, space, type ColorScheme } from '@report/design-tokens';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { demoScenarios, DEMO } from '@/features/auth/demo-scenarios';
import { AppThemeProvider, useTheme } from '@/theme/theme';

import { DeviceFrame, getFrameSize } from './device-frame';
import { DEFAULT_DEVICE_ID, DEVICES, type Device } from './devices';
import { FRAME_QUERY, isMessage, type AppMessage, type StatusBarStyle, type ViewerMessage } from './protocol';

const SIDEBAR_WIDTH = 272;
const TOOLBAR_HEIGHT = 56;

type ScreenEntry = {
  label: string;
  /** The pathname the app reports when this screen is on top. */
  path: string;
  /** The navigation stack to rebuild, bottom first. */
  stack: string[];
};

const SECTIONS: readonly { title: string; screens: ScreenEntry[] }[] = [
  {
    title: 'Components',
    screens: [{ label: 'Button', path: '/components/button', stack: ['/components/button'] }],
  },
  {
    title: 'Onboarding',
    screens: [{ label: 'Welcome', path: '/', stack: ['/'] }],
  },
  {
    title: 'Authentication',
    screens: [
      { label: 'Create account', path: '/sign-up', stack: ['/', '/sign-up'] },
      {
        label: 'Verify email',
        path: '/verify-email',
        stack: ['/', '/sign-up', `/verify-email?email=${encodeURIComponent(DEMO.email)}`],
      },
      { label: 'Sign in', path: '/sign-in', stack: ['/', '/sign-in'] },
      { label: 'Forgot password', path: '/forgot-password', stack: ['/', '/sign-in', '/forgot-password'] },
    ],
  },
  {
    title: 'Signed in',
    screens: [{ label: 'Home', path: '/home', stack: ['/home'] }],
  },
];

/**
 * Design review surface: the real mobile app, running in a phone-sized
 * frame, with every screen one click away. Web only.
 */
export function PrototypeViewer() {
  const [scheme, setScheme] = useState<ColorScheme>('light');
  return (
    <AppThemeProvider scheme={scheme}>
      <ViewerLayout scheme={scheme} onSchemeChange={setScheme} />
    </AppThemeProvider>
  );
}

type ViewerLayoutProps = {
  scheme: ColorScheme;
  onSchemeChange: (scheme: ColorScheme) => void;
};

function ViewerLayout({ scheme, onSchemeChange }: ViewerLayoutProps) {
  const { colors } = useTheme();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [deviceId, setDeviceId] = useState<Device['id']>(DEFAULT_DEVICE_ID);
  const [activePath, setActivePath] = useState('/');
  const [statusBarStyle, setStatusBarStyle] = useState<StatusBarStyle>(null);
  const [launch, setLaunch] = useState(() => ({
    key: 0,
    src: buildFrameSource(scheme, findDevice(deviceId)),
  }));
  const frameRef = useRef<HTMLIFrameElement>(null);

  const device = findDevice(deviceId);

  function postToApp(message: ViewerMessage) {
    frameRef.current?.contentWindow?.postMessage(message, window.location.origin);
  }

  useEffect(() => {
    const config = { scheme, insets: device.insets };
    function handleMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin || !isMessage<AppMessage>(event.data)) {
        return;
      }
      const message = event.data;
      if (message.type === 'report:ready') {
        frameRef.current?.contentWindow?.postMessage(
          { type: 'report:configure', config } satisfies ViewerMessage,
          window.location.origin,
        );
      } else if (message.type === 'report:route') {
        setActivePath(message.pathname);
      } else {
        setStatusBarStyle(message.style);
      }
    }
    window.addEventListener('message', handleMessage);
    frameRef.current?.contentWindow?.postMessage(
      { type: 'report:configure', config } satisfies ViewerMessage,
      window.location.origin,
    );
    return () => window.removeEventListener('message', handleMessage);
  }, [scheme, device]);

  function handleRestart() {
    setActivePath('/');
    setStatusBarStyle(null);
    setLaunch((current) => ({ key: current.key + 1, src: buildFrameSource(scheme, device) }));
  }

  const { width: frameWidth, height: frameHeight } = getFrameSize(device);
  const availableHeight = windowHeight - TOOLBAR_HEIGHT - space[12] * 2;
  const availableWidth = windowWidth - SIDEBAR_WIDTH - space[12] * 2;
  const scale = Math.min(1, availableHeight / frameHeight, availableWidth / frameWidth);

  return (
    <View style={[styles.root, { backgroundColor: colors.fill }]}>
      <View style={[styles.sidebar, { backgroundColor: colors.bg, borderRightColor: colors.border }]}>
        <ScrollView contentContainerStyle={styles.sidebarContent} showsVerticalScrollIndicator={false}>
          <View style={styles.brand}>
            <View style={[styles.mark, { backgroundColor: colors.accent }]}>
              <Icon name="mic" size={16} color="accentText" strokeWidth={2} />
            </View>
            <View>
              <Text variant="callout" weight="600">
                Report
              </Text>
              <Text variant="caption" color="textMuted">
                Mobile prototype
              </Text>
            </View>
          </View>

          {SECTIONS.map((section) => (
            <View key={section.title} style={styles.section}>
              <Text variant="caption" color="textMuted" style={styles.sectionTitle}>
                {section.title}
              </Text>
              {section.screens.map((screen) => (
                <SidebarItem
                  key={screen.path}
                  label={screen.label}
                  isActive={activePath === screen.path}
                  onPress={() => postToApp({ type: 'report:navigate', stack: screen.stack })}
                />
              ))}
            </View>
          ))}

          <View style={[styles.testValues, { borderTopColor: colors.border }]}>
            <Text variant="caption" color="textMuted" style={styles.sectionTitle}>
              Test values
            </Text>
            {demoScenarios.map((scenario) => (
              <TestValue key={scenario.label} label={scenario.label} value={scenario.value} />
            ))}
          </View>
        </ScrollView>
      </View>

      <View style={styles.canvas}>
        <View style={styles.toolbar}>
          <Segmented
            options={DEVICES.map((option) => ({ value: option.id, label: option.label }))}
            value={deviceId}
            onChange={setDeviceId}
          />
          <Segmented
            options={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
            value={scheme}
            onChange={onSchemeChange}
          />
          <Pressable
            onPress={handleRestart}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.replay,
              { backgroundColor: colors.bg },
              pressed && styles.pressed,
            ]}>
            <Text variant="callout">Replay launch</Text>
          </Pressable>
        </View>

        <View style={{ width: frameWidth * scale, height: frameHeight * scale }}>
          <View style={[styles.scaled, { width: frameWidth, height: frameHeight, transform: [{ scale }] }]}>
            <DeviceFrame device={device} statusBarStyle={statusBarStyle}>
              <iframe
                key={launch.key}
                ref={frameRef}
                src={launch.src}
                title="Report app"
                style={{ width: device.width, height: device.height, border: 0, display: 'block' }}
              />
            </DeviceFrame>
          </View>
        </View>
        <Text variant="caption" color="textMuted" style={styles.dimensions}>
          {device.width} × {device.height} pt{scale < 1 ? ` · ${Math.round(scale * 100)}%` : ''}
        </Text>
      </View>
    </View>
  );
}

function SidebarItem({
  label,
  isActive,
  onPress,
}: {
  label: string;
  isActive: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const [isHovered, setIsHovered] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => setIsHovered(true)}
      onHoverOut={() => setIsHovered(false)}
      accessibilityRole="link"
      accessibilityState={{ selected: isActive }}
      style={[styles.item, (isActive || isHovered) && { backgroundColor: colors.fill }]}>
      <Text variant="callout" color={isActive ? 'text' : 'textMuted'} weight={isActive ? '600' : '500'}>
        {label}
      </Text>
    </Pressable>
  );
}

function TestValue({ label, value }: { label: string; value: string }) {
  const [isCopied, setIsCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard
      .writeText(value)
      .then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 1200);
      })
      .catch((error: unknown) => console.warn('Copy to clipboard failed', error));
  }

  return (
    <Pressable
      onPress={handleCopy}
      accessibilityRole="button"
      accessibilityHint="Copies the value"
      style={styles.testValue}>
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
      <Text variant="caption" weight="500" selectable>
        {isCopied ? 'Copied' : value}
      </Text>
    </Pressable>
  );
}

type SegmentedProps<T extends string> = {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

function Segmented<T extends string>({ options, value, onChange }: SegmentedProps<T>) {
  const { colors } = useTheme();
  return (
    <View style={[styles.segmented, { backgroundColor: colors.border }]} accessibilityRole="radiogroup">
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            style={[styles.segment, isSelected && { backgroundColor: colors.bg }]}>
            <Text variant="callout" color={isSelected ? 'text' : 'textMuted'}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function findDevice(id: Device['id']): Device {
  const device = DEVICES.find((candidate) => candidate.id === id);
  if (!device) {
    throw new Error(`Unknown device: ${id}`);
  }
  return device;
}

function buildFrameSource(scheme: ColorScheme, device: Device): string {
  const params = new URLSearchParams({
    [FRAME_QUERY.scheme]: scheme,
    [FRAME_QUERY.insetTop]: String(device.insets.top),
    [FRAME_QUERY.insetBottom]: String(device.insets.bottom),
  });
  return `/?${params.toString()}`;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
    height: '100%',
  },
  sidebar: {
    width: SIDEBAR_WIDTH,
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  sidebarContent: {
    padding: space[4],
    gap: space[6],
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingHorizontal: space[2],
    paddingTop: space[2],
  },
  mark: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    gap: space[1],
  },
  sectionTitle: {
    paddingHorizontal: space[2],
    paddingBottom: space[1],
  },
  item: {
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: space[2],
    borderRadius: radius.sm,
  },
  testValues: {
    gap: space[2],
    paddingTop: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  testValue: {
    paddingHorizontal: space[2],
  },
  canvas: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[4],
  },
  toolbar: {
    height: TOOLBAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  segmented: {
    flexDirection: 'row',
    padding: 2,
    borderRadius: radius.sm + 2,
  },
  segment: {
    height: 32,
    paddingHorizontal: space[3],
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  replay: {
    height: 36,
    paddingHorizontal: space[3],
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  pressed: {
    opacity: 0.6,
  },
  scaled: {
    transformOrigin: 'top left',
  },
  dimensions: {
    marginTop: -space[2],
  },
});
