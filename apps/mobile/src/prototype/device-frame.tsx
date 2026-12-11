import type { ColorScheme } from '@report/design-tokens';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { useTheme } from '@/theme/theme';

import type { Device } from './devices';
import type { StatusBarStyle } from './protocol';

/** Hardware, not product UI: these values imitate the physical devices. */
const HARDWARE = '#0E0E10';
const DETAIL = '#1E1E22';
/** The metal band around the glass; lighter on dark so the phone keeps its edge. */
const BAND: Record<ColorScheme, string> = { light: '#2C2C30', dark: '#4A4A50' };
const BAND_WIDTH = 2;
const ISLAND = { width: 125, height: 37, top: 11 };
const HOME_BUTTON = 64;

type Bezel = { side: number; top: number; radius: number };

function getBezel(device: Device): Bezel {
  if (device.body === 'home-button') {
    // Proportions of a 4.7-inch home-button iPhone, in points.
    return { side: 24, top: 108, radius: 64 };
  }
  return { side: 12, top: 12, radius: device.screenRadius + 12 };
}

/** The frame's outer size, for laying it out and scaling it to fit. */
export function getFrameSize(device: Device): { width: number; height: number } {
  const bezel = getBezel(device);
  return {
    width: device.width + (bezel.side + BAND_WIDTH) * 2,
    height: device.height + (bezel.top + BAND_WIDTH) * 2,
  };
}

type DeviceFrameProps = {
  device: Device;
  /** What the app asked for; `null` follows the color scheme. */
  statusBarStyle: StatusBarStyle;
  children: ReactNode;
};

/**
 * A phone-shaped frame around the running app: body, status bar, Dynamic
 * Island or home button, and home indicator. It never takes input.
 */
export function DeviceFrame({ device, statusBarStyle, children }: DeviceFrameProps) {
  const { scheme, colors } = useTheme();
  const bezel = getBezel(device);
  const statusBarColor =
    statusBarStyle === 'light' ? '#FFFFFF' : statusBarStyle === 'dark' ? '#000000' : colors.text;

  return (
    <View
      testID="device-frame"
      style={[
        styles.body,
        {
          paddingHorizontal: bezel.side,
          paddingVertical: bezel.top,
          borderRadius: bezel.radius,
          borderColor: BAND[scheme],
        },
      ]}>
      {device.body === 'home-button' && <HomeButtonHardware bezel={bezel} />}
      <View
        style={[
          styles.screen,
          {
            width: device.width,
            height: device.height,
            borderRadius: device.screenRadius,
            backgroundColor: colors.bg,
          },
        ]}>
        {children}
        <StatusBar device={device} color={statusBarColor} />
        {device.body === 'island' && <View pointerEvents="none" style={styles.island} />}
        {device.insets.bottom > 0 && (
          <View pointerEvents="none" style={[styles.homeIndicator, { backgroundColor: colors.text }]} />
        )}
      </View>
    </View>
  );
}

function HomeButtonHardware({ bezel }: { bezel: Bezel }) {
  return (
    <>
      <View pointerEvents="none" style={[styles.forehead, { height: bezel.top }]}>
        <View style={styles.camera} />
        <View style={styles.speaker} />
      </View>
      <View pointerEvents="none" style={[styles.chin, { height: bezel.top }]}>
        <View style={styles.homeButton} />
      </View>
    </>
  );
}

function StatusBar({ device, color }: { device: Device; color: string }) {
  if (device.body === 'home-button') {
    return (
      <View pointerEvents="none" style={[styles.compactBar, { height: device.insets.top }]}>
        <View style={styles.compactSide}>
          <SignalIcon color={color} />
        </View>
        <Text style={[styles.compactTime, { color }]}>9:41</Text>
        <View style={[styles.compactSide, styles.compactEnd]}>
          <BatteryIcon color={color} />
        </View>
      </View>
    );
  }

  const earWidth = (device.width - ISLAND.width) / 2;
  return (
    <View pointerEvents="none" style={[styles.islandBar, { top: ISLAND.top, height: ISLAND.height }]}>
      <View style={[styles.ear, { width: earWidth }]}>
        <Text style={[styles.time, { color }]}>9:41</Text>
      </View>
      <View style={[styles.ear, styles.icons, { width: earWidth }]}>
        <SignalIcon color={color} />
        <WifiIcon color={color} />
        <BatteryIcon color={color} />
      </View>
    </View>
  );
}

function SignalIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={12} viewBox="0 0 18 12">
      <Rect x={0} y={7.5} width={3} height={4.5} rx={1} fill={color} />
      <Rect x={5} y={5} width={3} height={7} rx={1} fill={color} />
      <Rect x={10} y={2.5} width={3} height={9.5} rx={1} fill={color} />
      <Rect x={15} y={0} width={3} height={12} rx={1} fill={color} />
    </Svg>
  );
}

function WifiIcon({ color }: { color: string }) {
  return (
    <Svg width={16} height={12} viewBox="0 0 16 12">
      <Path
        d="M8 2.6c2.2 0 4.2.85 5.7 2.25l1.1-1.15A9.6 9.6 0 0 0 8 1 9.6 9.6 0 0 0 1.2 3.7l1.1 1.15A8 8 0 0 1 8 2.6Z"
        fill={color}
      />
      <Path
        d="M8 5.85c1.35 0 2.6.52 3.5 1.38l1.12-1.15A6.6 6.6 0 0 0 8 4.25a6.6 6.6 0 0 0-4.62 1.83L4.5 7.23A5 5 0 0 1 8 5.85Z"
        fill={color}
      />
      <Path d="M8 9.1c.5 0 .95.18 1.3.48L8 10.9 6.7 9.58c.35-.3.8-.48 1.3-.48Z" fill={color} />
    </Svg>
  );
}

function BatteryIcon({ color }: { color: string }) {
  return (
    <Svg width={27} height={13} viewBox="0 0 27 13">
      <Rect x={0.5} y={0.5} width={23} height={12} rx={3.8} stroke={color} strokeOpacity={0.35} fill="none" />
      <Rect x={2} y={2} width={20} height={9} rx={2.5} fill={color} />
      <Path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" fill={color} fillOpacity={0.4} />
    </Svg>
  );
}

const SYSTEM_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';

const styles = StyleSheet.create({
  body: {
    backgroundColor: HARDWARE,
    borderWidth: BAND_WIDTH,
    boxShadow: '0 24px 64px rgba(0, 0, 0, 0.18)',
  },
  screen: {
    overflow: 'hidden',
  },
  forehead: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  camera: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: DETAIL,
  },
  speaker: {
    width: 52,
    height: 6,
    borderRadius: 3,
    backgroundColor: DETAIL,
    // Optically centered: the camera sits to its left.
    marginRight: 30,
  },
  chin: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeButton: {
    width: HOME_BUTTON,
    height: HOME_BUTTON,
    borderRadius: HOME_BUTTON / 2,
    borderWidth: 2,
    borderColor: DETAIL,
  },
  island: {
    position: 'absolute',
    top: ISLAND.top,
    alignSelf: 'center',
    width: ISLAND.width,
    height: ISLAND.height,
    borderRadius: ISLAND.height / 2,
    backgroundColor: '#000000',
  },
  islandBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ear: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 12,
  },
  icons: {
    flexDirection: 'row',
    gap: 6,
    paddingLeft: 0,
    paddingRight: 12,
  },
  time: {
    fontFamily: SYSTEM_FONT,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  compactBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  compactSide: {
    flex: 1,
    flexDirection: 'row',
  },
  compactEnd: {
    justifyContent: 'flex-end',
  },
  compactTime: {
    fontFamily: SYSTEM_FONT,
    fontSize: 12,
    fontWeight: '600',
  },
  homeIndicator: {
    position: 'absolute',
    bottom: 8,
    alignSelf: 'center',
    width: 134,
    height: 5,
    borderRadius: 2.5,
  },
});
