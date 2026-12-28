import type {Device, DeviceState, Screen} from '../../devices/index.js';

type SimctlList = {
  devices: Record<
    string,
    {
      udid: string;
      name: string;
      state: string;
      isAvailable?: boolean;
      deviceTypeIdentifier?: string;
    }[]
  >;
  runtimes: {identifier: string; name: string}[];
  devicetypes: {identifier: string; bundlePath?: string}[];
};

/** A simulator with its runtime and device type already resolved. */
export type Simulator = {
  udid: string;
  name: string;
  state: string;
  runtime: string | null;
  /** Bundle of its device type, where the hardware profile is. */
  bundlePath: string | null;
};

/**
 * Parses `simctl list --json`. Simulators whose runtime was uninstalled are left
 * out because they cannot be started.
 */
export function parseSimulators(json: string): Simulator[] {
  const {devices, runtimes, devicetypes} = JSON.parse(json) as SimctlList;
  const runtimeNames = new Map(runtimes.map(r => [r.identifier, r.name]));
  const bundlePaths = new Map(
    devicetypes.map(type => [type.identifier, type.bundlePath]),
  );
  return Object.entries(devices).flatMap(([runtimeId, simulators]) =>
    simulators
      .filter(simulator => simulator.isAvailable !== false)
      .map(({udid, name, state, deviceTypeIdentifier}) => ({
        udid,
        name,
        state,
        runtime: runtimeNames.get(runtimeId) ?? null,
        bundlePath: bundlePaths.get(deviceTypeIdentifier ?? '') ?? null,
      })),
  );
}

/** Reads the screen from a device type's hardware profile. */
export function parseScreen(json: string): Screen | null {
  const profile = JSON.parse(json) as Record<string, unknown>;
  const width = Number(profile.mainScreenWidth);
  const height = Number(profile.mainScreenHeight);
  return width && height
    ? {width, height, density: Number(profile.mainScreenWidthDPI) || null}
    : null;
}

function stateOf(simulator: Simulator): DeviceState {
  switch (simulator.state) {
    case 'Booted':
      return 'on';
    case 'Booting':
      return 'starting';
    case 'Shutting Down':
      return 'stopping';
    default:
      return 'off';
  }
}

export function toDevice(simulator: Simulator, screen: Screen | null): Device {
  return {
    provider: 'ios-simulators',
    id: simulator.udid,
    name: simulator.name,
    state: stateOf(simulator),
    system: simulator.runtime,
    apiLevel: null,
    flavor: null,
    isAndroidTv: false,
    screen,
    serial: null,
    cores: null,
    pageSizeKb: null,
  };
}
