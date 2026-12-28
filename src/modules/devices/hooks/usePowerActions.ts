import {messages} from '../../../shared/i18n/index.js';
import {useCallback, useRef, useState} from 'react';
import type {Notice} from '../../../shared/ui/NoticeLine.js';
import type {Device, ProviderId} from '../domain/device.js';
import {deviceKey} from '../domain/listView.js';
import type {DeviceProvider} from '../domain/provider.js';
import {startDevice} from '../domain/startDevice.js';
import type {StartMode} from '../domain/startMode.js';

export type PowerAction = 'start' | 'stop';

/** Actions in progress, by device key. */
export type PowerTasks = ReadonlyMap<string, PowerTask>;

type PowerTask = {action: PowerAction; startedAt: number};

type Options = {
  providers: readonly DeviceProvider[];
  notify: (notice: Notice) => void;
  onFinished: (provider: ProviderId) => Promise<void>;
};

/**
 * Starts and stops devices, several at a time if needed. Stopping a device that
 * is still starting replaces its start, whose outcome no longer matters.
 */
export function usePowerActions({providers, notify, onFinished}: Options) {
  const [tasks, setTasks] = useState<PowerTasks>(new Map());
  const latestTasks = useRef(new Map<string, PowerTask>());

  const run = useCallback(
    async (device: Device, action: PowerAction, mode: StartMode = 'normal') => {
      const provider = providers.find(({id}) => id === device.provider)!;
      const key = deviceKey(device);
      const task = {action, startedAt: Date.now()};
      latestTasks.current.set(key, task);
      const isReplaced = () => latestTasks.current.get(key) !== task;
      setTasks(current => new Map(current).set(key, task));
      let advice = '';
      const suggestLightProfile = () => {
        if (isReplaced()) {
          return;
        }
        advice = `\n${messages().power.tryLightProfile}`;
        const text = messages().list.stillStarting(device.name) + advice;
        notify({tone: 'info', text});
      };
      try {
        await (action === 'start'
          ? startDevice(provider, device, mode, suggestLightProfile)
          : provider.stop(device));
        if (isReplaced()) {
          return;
        }
        const {ready, off} = messages().power;
        const text = (action === 'start' ? ready : off)(device.name);
        notify({tone: 'success', text: text + advice});
      } catch (error) {
        if (isReplaced()) {
          return;
        }
        const {startFailed, stopFailed} = messages().power;
        const explain = action === 'start' ? startFailed : stopFailed;
        notify({
          tone: 'error',
          text: explain(device.name, (error as Error).message) + advice,
        });
      }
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
