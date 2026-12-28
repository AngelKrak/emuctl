import {messages} from '../../../shared/i18n/index.js';
import type {Device} from './device.js';
import type {DeviceProvider} from './provider.js';
import {startDevice} from './startDevice.js';
import type {StartMode} from './startMode.js';

/** What can be done to a device, which takes some time. */
export type DeviceAction =
  | {type: 'start'; mode: StartMode}
  | {type: 'stop'}
  | {type: 'duplicate'; name: string}
  | {type: 'remove'};

export type DeviceActionType = DeviceAction['type'];

/** Does the action and returns the text that tells the user about it. */
export async function performAction(
  provider: DeviceProvider,
  device: Device,
  action: DeviceAction,
  onSlowStart: () => void,
): Promise<string> {
  const {ready, off, duplicated, removed} = messages().power;
  switch (action.type) {
    case 'start':
      await startDevice(provider, device, action.mode, onSlowStart);
      return ready(device.name);
    case 'stop':
      await provider.stop(device);
      return off(device.name);
    case 'duplicate':
      await provider.duplicate!(device, action.name);
      return duplicated(device.name, action.name);
    case 'remove':
      await provider.remove!(device);
      return removed(device.name);
  }
}

/** Tells the user that an action failed and why. */
export function explainFailure(
  type: DeviceActionType,
  name: string,
  reason: string,
): string {
  const {startFailed, stopFailed, duplicateFailed, removeFailed} =
    messages().power;
  const explain = {
    start: startFailed,
    stop: stopFailed,
    duplicate: duplicateFailed,
    remove: removeFailed,
  };
  return explain[type](name, reason);
}
