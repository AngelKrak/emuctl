import {isYes, messages} from '../../../shared/i18n/index.js';
import {useApp, useInput, useWindowSize} from 'ink';
import {useState} from 'react';
import type {Notice} from '../../../shared/ui/NoticeLine.js';
import type {Catalog} from '../domain/catalog.js';
import type {Device, ProviderId} from '../domain/device.js';
import {deviceKey, filterDevices, firstVisibleRow} from '../domain/listView.js';
import type {DeviceProvider} from '../domain/provider.js';
import {startWarning, type StartWarning} from '../domain/startWarning.js';
import type {StartMode} from '../domain/startMode.js';
import {readComputerLoad} from '../data/computerLoad.js';
import {useDeviceSearch} from './useDeviceSearch.js';
import type {PowerAction, PowerTasks} from './usePowerActions.js';
import {useSavedSettings} from './useSavedSettings.js';
import {useStartModePicker} from './useStartModePicker.js';

/** Lines around the list: title, tabs, details, saved settings, notice and key hints. */
const RESERVED_ROWS = 15;
const MIN_LIST_ROWS = 3;

/** What the user has to confirm: stopping, or starting despite a warning. */
type Question = 'stop' | StartWarning;

export type DeviceListProps = {
  providers: readonly DeviceProvider[];
  catalog: Catalog;
  loading: boolean;
  tasks: PowerTasks;
  notice: Notice | null;
  /** Device selected at first, to come back to it from another screen. */
  initialKey: string | null;
  notify: (notice: Notice | null) => void;
  onPower: (device: Device, action: PowerAction, mode?: StartMode) => void;
  onConfigure: (device: Device) => void;
  onOpenRemote: (device: Device) => void;
  onCreate: () => void;
  onRefresh: () => void;
  onChangeLanguage: () => void;
};

/** State and keyboard of the device list. */
export function useDeviceListController(props: DeviceListProps) {
  const {providers, catalog, tasks, notify} = props;
  const {exit} = useApp();
  const {rows} = useWindowSize();
  const finder = useDeviceSearch();
  const [provider, setProvider] = useState<ProviderId | null>(null);
  const [selectedKey, setSelectedKey] = useState(props.initialKey);
  const [asked, setAsked] = useState<Question | null>(null);
  const [startMode, setStartMode] = useState<StartMode>('normal');
  const picker = useStartModePicker(mode => {
    if (selected) {
      start(selected, mode);
    }
  });

  const tabs = [
    {id: null, label: messages().list.all},
    ...providers.filter(({id}) =>
      catalog.devices.some(device => device.provider === id),
    ),
  ];
  const devices = filterDevices(catalog.devices, {
    provider,
    search: finder.search,
  });
  const selectedIndex = Math.max(
    0,
    devices.findIndex(device => deviceKey(device) === selectedKey),
  );
  const selected = devices[selectedIndex];
  const savedSettings = useSavedSettings(providers, selected);
  if (!selectedKey && selected) {
    // Pinned so that the selection follows its device when the order changes.
    setSelectedKey(deviceKey(selected));
  }
  // It may have started or stopped from outside while the question was open.
  const stillApplies =
    asked && selected && (asked === 'stop') === (selected.state !== 'off');
  const question = stillApplies ? asked : null;
  if (asked && !question) {
    setAsked(null);
  }
  if (picker.chosen && selected?.state !== 'off') {
    picker.close();
  }
  const listRows = Math.max(MIN_LIST_ROWS, rows - RESERVED_ROWS);
  const firstRow = firstVisibleRow(selectedIndex, devices.length, listRows);

  const move = (step: number) => {
    const last = devices.length - 1;
    const next = devices[Math.max(0, Math.min(selectedIndex + step, last))];
    if (next) {
      setSelectedKey(deviceKey(next));
    }
  };

  const nextTab = (step: number) => {
    const current = tabs.findIndex(({id}) => id === provider);
    setProvider(tabs[(current + step + tabs.length) % tabs.length]!.id);
  };

  const start = (device: Device, mode: StartMode) => {
    const running = catalog.devices.filter(
      other => other.state !== 'off' || tasks.has(deviceKey(other)),
    );
    const warning = startWarning(running.length, readComputerLoad());
    if (warning) {
      setStartMode(mode);
      setAsked(warning);
    } else {
      props.onPower(device, 'start', mode);
    }
  };

  const togglePower = (device: Device) => {
    const task = tasks.get(deviceKey(device));
    // Right after launching there is nothing to stop yet.
    const canCancel = task?.action === 'start' && device.state !== 'off';
    if (task && !canCancel) {
      const {stillStarting, stillStopping} = messages().list;
      const explain = task.action === 'start' ? stillStarting : stillStopping;
      notify({tone: 'info', text: explain(device.name)});
      return;
    }
    setSelectedKey(deviceKey(device));
    if (device.state !== 'off') {
      setAsked('stop');
    } else {
      start(device, 'normal');
    }
  };

  const chooseStartMode = (device: Device) => {
    const owner = providers.find(({id}) => id === device.provider);
    const {onlyNormalStart, alreadyStarted} = messages().list;
    if (!owner?.startModes) {
      notify({tone: 'info', text: onlyNormalStart(owner?.label ?? '')});
    } else if (device.state !== 'off' || tasks.has(deviceKey(device))) {
      notify({tone: 'info', text: alreadyStarted(device.name)});
    } else {
      setSelectedKey(deviceKey(device));
      picker.open(owner.startModes);
    }
  };

  const configure = (device: Device) => {
    const owner = providers.find(({id}) => id === device.provider);
    if (!owner?.settings) {
      notify({
        tone: 'info',
        text:
          owner?.settingsAdvice?.() ??
          messages().list.notConfigurable(owner?.label ?? ''),
      });
    } else if (device.state !== 'off' || tasks.has(deviceKey(device))) {
      notify({
        tone: 'info',
        text: messages().list.stopFirst(device.name),
      });
    } else {
      props.onConfigure(device);
    }
  };

  const openRemote = (device: Device) => {
    const {remoteOnlyTv, remoteStartFirst} = messages().list;
    if (!device.isAndroidTv) {
      notify({tone: 'info', text: remoteOnlyTv});
    } else if (device.state !== 'on') {
      notify({tone: 'info', text: remoteStartFirst(device.name)});
    } else {
      props.onOpenRemote(device);
    }
  };

  useInput((input, key) => {
    if (question) {
      setAsked(null);
      if (selected && isYes(input)) {
        if (question === 'stop') {
          props.onPower(selected, 'stop');
        } else {
          props.onPower(selected, 'start', startMode);
        }
      }
      return;
    }
    if (picker.chosen) {
      picker.handleKey(key);
      return;
    }
    if (key.upArrow || key.downArrow) {
      move(key.upArrow ? -1 : 1);
      return;
    }
    if (key.pageUp || key.pageDown) {
      move(key.pageUp ? -listRows : listRows);
      return;
    }
    if (finder.typing) {
      finder.type(input, key);
      return;
    }

    notify(null);
    if (key.return && selected) {
      togglePower(selected);
    } else if (key.tab || key.leftArrow || key.rightArrow) {
      nextTab(key.leftArrow || key.shift ? -1 : 1);
    } else if (key.escape) {
      finder.clear();
    } else if (input === 'o' && selected) {
      chooseStartMode(selected);
    } else if (input === 'c' && selected) {
      configure(selected);
    } else if (input === 'n') {
      props.onCreate();
    } else if (input === 'm' && selected) {
      openRemote(selected);
    } else if (input === '/') {
      finder.open();
    } else if (input === 'r') {
      props.onRefresh();
    } else if (input === 'i') {
      props.onChangeLanguage();
    } else if (input === 'q') {
      exit();
    }
  });

  return {
    tabs,
    activeTab: provider,
    search: finder.search,
    typing: finder.typing,
    devices,
    visibleDevices: devices.slice(firstRow, firstRow + listRows),
    selected,
    savedSettings,
    question,
    startModes: picker.modes,
    chosenMode: picker.chosen,
  };
}
