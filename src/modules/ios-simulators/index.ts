import {CommandError} from '../../shared/runCommand.js';
import type {Device, DeviceProvider, Screen} from '../devices/index.js';
import {
  bootSimulator,
  cloneSimulator,
  createSimulator,
  deleteSimulator,
  shutdownSimulator,
  hasSimctl,
  readDeviceProfile,
  readSimulators,
} from './data/simctl.js';
import {parseRuntimeOptions} from './domain/runtimeOptions.js';
import {parseScreen, parseSimulators, toDevice} from './domain/simulator.js';

async function readScreen(bundlePath: string): Promise<Screen | null> {
  try {
    return parseScreen(await readDeviceProfile(bundlePath));
  } catch (error) {
    // Xcode does not document this file: without it only the screen is lost.
    if (error instanceof CommandError || error instanceof SyntaxError) {
      return null;
    }
    throw error;
  }
}

/** Screens never change, so each device type is read only once. */
const screens = new Map<string, Promise<Screen | null>>();

async function listDevices(): Promise<Device[]> {
  const simulators = parseSimulators(await readSimulators());
  for (const {bundlePath} of simulators) {
    if (bundlePath && !screens.has(bundlePath)) {
      screens.set(bundlePath, readScreen(bundlePath));
    }
  }
  return Promise.all(
    simulators.map(async simulator =>
      toDevice(
        simulator,
        (await screens.get(simulator.bundlePath ?? '')) ?? null,
      ),
    ),
  );
}

/** Simulators that come with Xcode. */
export const iosSimulators: DeviceProvider = {
  id: 'ios-simulators',
  label: 'iOS Simulator',
  isInstalled: hasSimctl,
  listDevices,
  start: ({id}) => bootSimulator(id),
  stop: ({id}) => shutdownSimulator(id),
  creator: {
    listSystems: async () => parseRuntimeOptions(await readSimulators()),
    create: createSimulator,
  },
  duplicate: ({id}, name) => cloneSimulator(id, name),
  remove: ({id}) => deleteSimulator(id),
};
