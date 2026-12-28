import {useApp, useInput, useWindowSize} from 'ink';
import {useState} from 'react';
import {messages} from '../../../shared/i18n/index.js';
import type {Notice} from '../../../shared/ui/NoticeLine.js';
import type {Catalog} from '../domain/catalog.js';
import type {Device, ProviderId} from '../domain/device.js';
import type {DeviceAction} from '../domain/deviceAction.js';
import {deviceKey, filterDevices, firstVisibleRow} from '../domain/listView.js';
import type {DeviceProvider} from '../domain/provider.js';
import type {DeviceTasks} from './useDeviceActions.js';
import {useDeviceCommands} from './useDeviceCommands.js';
import {useDeviceSearch} from './useDeviceSearch.js';
import {useSavedSettings} from './useSavedSettings.js';

/** Lines around the list: title, tabs, details, saved settings, notice and key
 * hints. */
const RESERVED_ROWS = 15;
const MIN_LIST_ROWS = 3;

export type DeviceListProps = {
  providers: readonly DeviceProvider[];
  catalog: Catalog;
  loading: boolean;
  tasks: DeviceTasks;
  notice: Notice | null;
  /** Device selected at first, to come back to it from another screen. */
  initialKey: string | null;
  notify: (notice: Notice | null) => void;
  onAction: (device: Device, action: DeviceAction) => void;
  onConfigure: (device: Device) => void;
  onOpenRemote: (device: Device) => void;
  onCreate: () => void;
  onRefresh: () => void;
  onChangeLanguage: () => void;
};

/** State and keyboard of the device list. */
export function useDeviceListController(props: DeviceListProps) {
  const {providers, catalog, notify} = props;
  const {exit} = useApp();
  const {rows} = useWindowSize();
  const finder = useDeviceSearch();
  const [provider, setProvider] = useState<ProviderId | null>(null);
  const [selectedKey, setSelectedKey] = useState(props.initialKey);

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
  const commands = useDeviceCommands({...props, selected});
  if (!selectedKey && selected) {
    // Pinned so that the selection follows its device when the order changes.
    setSelectedKey(deviceKey(selected));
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

  useInput((input, key) => {
    if (commands.answer(input, key)) {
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
    if (selected) {
      // Pinned: the command is about this device even if the list changes.
      setSelectedKey(deviceKey(selected));
    }
    if (key.tab || key.leftArrow || key.rightArrow) {
      nextTab(key.leftArrow || key.shift ? -1 : 1);
    } else if (key.escape) {
      finder.clear();
    } else if (input === 'n') {
      props.onCreate();
    } else if (input === '/') {
      finder.open();
    } else if (input === 'r') {
      props.onRefresh();
    } else if (input === 'i') {
      props.onChangeLanguage();
    } else if (input === 'q') {
      exit();
    } else {
      commands.run(input, key);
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
    commands,
  };
}
