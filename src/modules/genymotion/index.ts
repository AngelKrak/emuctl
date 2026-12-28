import {messages} from '../../shared/i18n/index.js';
import {readRuntimeInfo} from '../../shared/android/runtimeInfo.js';
import type {Device, DeviceProvider} from '../devices/index.js';
import {
  findGmtool,
  readInstances,
  startInstance,
  stopInstance,
} from './data/gmtool.js';
import {parseInstances, runningSerial, toDevice} from './domain/instance.js';

async function listDevices(): Promise<Device[]> {
  const gmtool = await findGmtool();
  if (!gmtool) {
    return [];
  }
  const instances = parseInstances(await readInstances(gmtool));
  return Promise.all(
    instances.map(async instance => {
      const serial = runningSerial(instance);
      return toDevice(instance, serial ? await readRuntimeInfo(serial) : null);
    }),
  );
}

async function requireGmtool(): Promise<string> {
  const gmtool = await findGmtool();
  if (!gmtool) {
    throw new Error(messages().errors.notInstalled('Genymotion'));
  }
  return gmtool;
}

/** Genymotion Desktop virtual devices. */
export const genymotion: DeviceProvider = {
  id: 'genymotion',
  label: 'Genymotion',
  isInstalled: async () => (await findGmtool()) !== null,
  listDevices,
  start: async ({id}) => startInstance(await requireGmtool(), id),
  stop: async ({id}) => stopInstance(await requireGmtool(), id),
  // Without a paid license gmtool cannot create, copy, delete or configure.
  settingsAdvice: () => messages().list.configureInGenymotion,
};
