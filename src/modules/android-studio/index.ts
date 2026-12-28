import {messages} from '../../shared/i18n/index.js';
import {cpus, totalmem} from 'node:os';
import {readRuntimeInfo} from '../../shared/android/runtimeInfo.js';
import type {
  Device,
  DeviceProvider,
  SettingsEditor,
  StartMode,
} from '../devices/index.js';
import {readAvd, readAvds} from './data/avdFiles.js';
import {startAvd, stopAvd} from './data/power.js';
import {
  hasOriginalConfig,
  isSnapshotStale,
  markSnapshotStale,
  restoreOriginalConfig,
  updateConfig,
} from './data/configFile.js';
import {findRunningAvds} from './data/runningAvds.js';
import {findSdk} from './data/sdkPaths.js';
import {toDevice} from './domain/avdDevice.js';
import {
  buildSettingsForm,
  hasAutomaticGraphics,
  toConfigChanges,
} from './domain/avdSettings.js';
import {launchArguments} from './domain/launchArguments.js';

async function listDevices(): Promise<Device[]> {
  const sdk = await findSdk();
  if (!sdk) {
    return [];
  }
  const [avds, serials] = await Promise.all([readAvds(sdk), findRunningAvds()]);
  return Promise.all(
    avds.map(async avd => {
      const serial = serials.get(avd.id);
      const running = serial
        ? {serial, info: await readRuntimeInfo(serial)}
        : null;
      return toDevice({...avd, running});
    }),
  );
}

async function requireSdk(): Promise<string> {
  const sdk = await findSdk();
  if (!sdk) {
    throw new Error(messages().errors.notInstalled('Android SDK'));
  }
  return sdk;
}

async function start({id}: Device, mode: StartMode = 'normal'): Promise<void> {
  const sdk = await requireSdk();
  const {config, directory} = await readAvd(sdk, id);
  const args = launchArguments(id, config, {
    hostCores: cpus().length,
    mode,
    snapshotStale: await isSnapshotStale(directory),
  });
  await startAvd(sdk, id, args);
}

async function stop({id, serial}: Device): Promise<void> {
  if (serial) {
    const sdk = await requireSdk();
    const {directory} = await readAvd(sdk, id);
    const {booted} = await readRuntimeInfo(serial);
    await stopAvd(sdk, {id, directory, serial});
    if (booted === false) {
      // The emulator saves its state when it closes: loading it would bring a
      // boot that got stuck back to the same point.
      await markSnapshotStale(directory);
    }
  }
}

async function requireStopped(id: string): Promise<void> {
  if ((await findRunningAvds()).has(id)) {
    throw new Error(messages().errors.stopBeforeSettings);
  }
}

const settings: SettingsEditor = {
  async read({id}) {
    const {config, directory} = await readAvd(await requireSdk(), id);
    const host = {
      cores: cpus().length,
      memoryMb: Math.floor(totalmem() / 1024 ** 2),
    };
    return {
      ...buildSettingsForm(config, host),
      canRestore: await hasOriginalConfig(directory),
    };
  },
  async save({id}, values) {
    await requireStopped(id);
    const {directory} = await readAvd(await requireSdk(), id);
    await updateConfig(directory, toConfigChanges(values));
  },
  async restore({id}) {
    await requireStopped(id);
    const {directory} = await readAvd(await requireSdk(), id);
    await restoreOriginalConfig(directory);
  },
  async suggestsLightProfile({id}) {
    const {config} = await readAvd(await requireSdk(), id);
    return hasAutomaticGraphics(config);
  },
};

/** Android Virtual Devices created with Android Studio or `avdmanager`. */
export const androidStudio: DeviceProvider = {
  id: 'android-studio',
  label: 'Android Studio',
  isInstalled: async () => (await findSdk()) !== null,
  listDevices,
  start,
  startModes: ['normal', 'cold', 'silent', 'headless'],
  stop,
  settings,
};
