import {useCallback, useRef, useState} from 'react';
import {messages} from '../../../shared/i18n/index.js';
import type {Notice} from '../../../shared/ui/NoticeLine.js';
import type {Device, ProviderId} from '../domain/device.js';
import {
  explainFailure,
  performAction,
  type DeviceAction,
  type DeviceActionType,
} from '../domain/deviceAction.js';
import {deviceKey} from '../domain/listView.js';
import type {DeviceProvider} from '../domain/provider.js';

type DeviceTask = {action: DeviceActionType; startedAt: number};

/** Actions in progress, by device key. */
export type DeviceTasks = ReadonlyMap<string, DeviceTask>;

type Options = {
  providers: readonly DeviceProvider[];
  notify: (notice: Notice) => void;
  onFinished: (provider: ProviderId) => Promise<void>;
};

/**
 * Runs actions on devices, several at a time if needed. Stopping a device that
 * is still starting replaces its start, whose outcome no longer matters.
 */
export function useDeviceActions({providers, notify, onFinished}: Options) {
  const [tasks, setTasks] = useState<DeviceTasks>(new Map());
  const latestTasks = useRef(new Map<string, DeviceTask>());

  const run = useCallback(
    async (device: Device, action: DeviceAction) => {
      const provider = providers.find(({id}) => id === device.provider)!;
      const key = deviceKey(device);
      const task = {action: action.type, startedAt: Date.now()};
      latestTasks.current.set(key, task);
      const isReplaced = () => latestTasks.current.get(key) !== task;
      setTasks(current => new Map(current).set(key, task));

      let advice = '';
      const suggestLightProfile = () => {
        if (!isReplaced()) {
          advice = `\n${messages().power.tryLightProfile}`;
          const text = messages().list.stillStarting(device.name) + advice;
          notify({tone: 'info', text});
        }
      };
      const outcome = await performAction(
        provider,
        device,
        action,
        suggestLightProfile,
      ).then(
        (text): Notice => ({tone: 'success', text}),
        (error: Error): Notice => ({
          tone: 'error',
          text: explainFailure(action.type, device.name, error.message),
        }),
      );
      if (isReplaced()) {
        return;
      }
      notify({...outcome, text: outcome.text + advice});

      await onFinished(device.provider);
      if (isReplaced()) {
        return;
      }
      latestTasks.current.delete(key);
      setTasks(current => {
        const remaining = new Map(current);
        remaining.delete(key);
        return remaining;
      });
    },
    [providers, notify, onFinished],
  );

  return {tasks, run};
}
