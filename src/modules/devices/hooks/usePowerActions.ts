import {messages} from '../../../shared/i18n/index.js';
import {useCallback, useState} from 'react';
import type {Notice} from '../../../shared/ui/NoticeLine.js';
import type {Device, ProviderId} from '../domain/device.js';
import {deviceKey} from '../domain/listView.js';
import type {DeviceProvider} from '../domain/provider.js';

export type PowerAction = 'start' | 'stop';

/** Actions in progress, by device key. */
export type PowerTasks = ReadonlyMap<
  string,
  {action: PowerAction; startedAt: number}
>;

type Options = {
  providers: readonly DeviceProvider[];
  notify: (notice: Notice) => void;
  onFinished: (provider: ProviderId) => Promise<void>;
};

/** Starts and stops devices, several at a time if needed. */
export function usePowerActions({providers, notify, onFinished}: Options) {
  const [tasks, setTasks] = useState<PowerTasks>(new Map());

  const run = useCallback(
    async (device: Device, action: PowerAction) => {
      const provider = providers.find(({id}) => id === device.provider)!;
      const key = deviceKey(device);
      setTasks(current =>
        new Map(current).set(key, {action, startedAt: Date.now()}),
      );
      try {
        await provider[action](device);
        const {ready, off} = messages().power;
        const text = (action === 'start' ? ready : off)(device.name);
        notify({tone: 'success', text});
      } catch (error) {
        const {startFailed, stopFailed} = messages().power;
        const explain = action === 'start' ? startFailed : stopFailed;
        notify({
          tone: 'error',
          text: explain(device.name, (error as Error).message),
        });
      }
      await onFinished(device.provider);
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
