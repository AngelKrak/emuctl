import {readRuntimeInfo} from '../../shared/android/runtimeInfo.js';
import type {Device, DeviceProvider} from '../devices/index.js';
import {readAvds} from './data/avdFiles.js';
import {findRunningAvds} from './data/runningAvds.js';
import {findSdk} from './data/sdkPaths.js';
import {toDevice} from './domain/avdDevice.js';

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

/** Android Virtual Devices created with Android Studio or `avdmanager`. */
export const androidStudio: DeviceProvider = {
  id: 'android-studio',
  label: 'Android Studio',
  isInstalled: async () => (await findSdk()) !== null,
  listDevices,
};
