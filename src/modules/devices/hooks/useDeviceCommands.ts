import type {Key} from 'ink';
import {useState} from 'react';
import {isYes, messages} from '../../../shared/i18n/index.js';
import type {Notice} from '../../../shared/ui/NoticeLine.js';
import {readComputerLoad} from '../data/computerLoad.js';
import type {Catalog} from '../domain/catalog.js';
import {uniqueName} from '../domain/creator.js';
import type {Device} from '../domain/device.js';
import type {DeviceAction} from '../domain/deviceAction.js';
import {deviceKey} from '../domain/listView.js';
import type {DeviceProvider} from '../domain/provider.js';
import type {StartMode} from '../domain/startMode.js';
import {startWarning, type StartWarning} from '../domain/startWarning.js';
import type {DeviceTasks} from './useDeviceActions.js';
import {useNamePrompt} from './useNamePrompt.js';
import {useStartModePicker} from './useStartModePicker.js';

/** What the user has to confirm, or a warning before starting. */
type Question = 'stop' | 'remove' | StartWarning;

type Options = {
  providers: readonly DeviceProvider[];
  catalog: Catalog;
  tasks: DeviceTasks;
  selected: Device | undefined;
  notify: (notice: Notice | null) => void;
  onAction: (device: Device, action: DeviceAction) => void;
  onConfigure: (device: Device) => void;
  onOpenRemote: (device: Device) => void;
};

/** What the keys do to the selected device, with the questions they need. */
export function useDeviceCommands(options: Options) {
  const {providers, catalog, tasks, selected, notify, onAction} = options;
  const [asked, setAsked] = useState<Question | null>(null);
  const [startMode, setStartMode] = useState<StartMode>('normal');
  const owner = providers.find(({id}) => id === selected?.provider);
  const task = selected && tasks.get(deviceKey(selected));
  const isIdle = selected?.state === 'off' && !task;
  const inform = (text: string) => notify({tone: 'info', text});

  const start = (device: Device, mode: StartMode) => {
    const running = catalog.devices.filter(
      other => other.state !== 'off' || tasks.has(deviceKey(other)),
    );
    const warning = startWarning(running.length, readComputerLoad());
    if (warning) {
      setStartMode(mode);
      setAsked(warning);
    } else {
      onAction(device, {type: 'start', mode});
    }
  };

  const picker = useStartModePicker(mode => {
    if (selected) {
      start(selected, mode);
    }
  });
  const copyName = useNamePrompt(name => {
    if (selected) {
      onAction(selected, {type: 'duplicate', name});
    }
  });

  // It may have started or stopped from outside while the question was open.
  const stillApplies =
    asked && selected && (asked === 'stop') === (selected.state !== 'off');
  const question = stillApplies ? asked : null;
  if (asked && !question) {
    setAsked(null);
  }
  if (!isIdle && picker.chosen) {
    picker.close();
  }
  if (!isIdle && copyName.name !== null) {
    copyName.close();
  }

  const togglePower = (device: Device) => {
    // Right after launching there is nothing to stop yet.
    const canCancel = task?.action === 'start' && device.state !== 'off';
    if (task && !canCancel) {
      const {stillStarting, stillStopping, stillBusy} = messages().list;
      const explain = {
        start: stillStarting,
        stop: stillStopping,
        duplicate: stillBusy,
        remove: stillBusy,
      }[task.action];
      inform(explain(device.name));
    } else if (device.state !== 'off') {
      setAsked('stop');
    } else {
      start(device, 'normal');
    }
  };

  const chooseStartMode = (device: Device) => {
    const {onlyNormalStart, alreadyStarted} = messages().list;
    if (!owner?.startModes) {
      inform(onlyNormalStart(owner?.label ?? ''));
    } else if (!isIdle) {
      inform(alreadyStarted(device.name));
    } else {
      picker.open(owner.startModes);
    }
  };

  const configure = (device: Device) => {
    const {notConfigurable, stopFirst} = messages().list;
    if (!owner?.settings) {
      inform(owner?.settingsAdvice?.() ?? notConfigurable(owner?.label ?? ''));
    } else if (!isIdle) {
      inform(stopFirst(device.name));
    } else {
      options.onConfigure(device);
    }
  };

  const duplicate = (device: Device) => {
    const {cannotDuplicate, stopToDuplicate} = messages().list;
    if (!owner?.duplicate) {
      inform(cannotDuplicate(owner?.label ?? ''));
    } else if (!isIdle) {
      inform(stopToDuplicate(device.name));
    } else {
      const taken = catalog.devices.map(({name}) => name);
      copyName.open(uniqueName(device.name, taken));
    }
  };

  const remove = (device: Device) => {
    const {cannotRemove, stopToRemove} = messages().list;
    if (!owner?.remove) {
      inform(cannotRemove(owner?.label ?? ''));
    } else if (!isIdle) {
      inform(stopToRemove(device.name));
    } else {
      setAsked('remove');
    }
  };

  const openRemote = (device: Device) => {
    const {remoteOnlyTv, remoteStartFirst} = messages().list;
    if (!device.isAndroidTv) {
      inform(remoteOnlyTv);
    } else if (device.state !== 'on') {
      inform(remoteStartFirst(device.name));
    } else {
      options.onOpenRemote(device);
    }
  };

  const confirm = (device: Device, confirmed: Question) => {
    if (confirmed === 'stop' || confirmed === 'remove') {
      onAction(device, {type: confirmed});
    } else {
      onAction(device, {type: 'start', mode: startMode});
    }
  };

  /** Answers what is being asked. Returns whether it used the key. */
  const answer = (input: string, key: Key): boolean => {
    if (question && selected) {
      setAsked(null);
      if (isYes(input)) {
        confirm(selected, question);
      }
      return true;
    }
    if (picker.chosen) {
      picker.handleKey(key);
      return true;
    }
    if (copyName.name !== null) {
      copyName.handleKey(input, key);
      return true;
    }
    return false;
  };

  const shortcuts: Record<string, (device: Device) => void> = {
    o: chooseStartMode,
    c: configure,
    d: duplicate,
    x: remove,
    m: openRemote,
  };

  /** Runs the command of a key on the selected device. */
  const run = (input: string, key: Key) => {
    if (selected) {
      const command = key.return ? togglePower : shortcuts[input];
      command?.(selected);
    }
  };

  return {
    answer,
    run,
    question,
    startModes: picker.modes,
    chosenMode: picker.chosen,
    copyName: copyName.name,
    canDuplicate: Boolean(isIdle && owner?.duplicate),
    canRemove: Boolean(isIdle && owner?.remove),
    canChooseStart: Boolean(isIdle && owner?.startModes),
  };
}
