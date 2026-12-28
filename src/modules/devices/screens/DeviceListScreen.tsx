import {
  currentLanguage,
  languageNames,
  messages,
  nextLanguage,
} from '../../../shared/i18n/index.js';
import {Box, Text} from 'ink';
import {KeyHints, type KeyHint} from '../../../shared/ui/KeyHints.js';
import {NoticeLine} from '../../../shared/ui/NoticeLine.js';
import {DeviceDetails} from '../components/DeviceDetails.js';
import {DeviceRow} from '../components/DeviceRow.js';
import {SavedSettings} from '../components/SavedSettings.js';
import {StartModePicker} from '../components/StartModePicker.js';
import {deviceKey} from '../domain/listView.js';
import {
  useDeviceListController,
  type DeviceListProps,
} from '../hooks/useDeviceListController.js';
import {styles} from './DeviceListScreen.styles.js';

/** Every device in one list, to start, stop and configure them. */
export function DeviceListScreen(props: DeviceListProps) {
  const {catalog, loading, tasks, notice, providers} = props;
  const list = useDeviceListController(props);
  const {selected} = list;
  const running = catalog.devices.filter(({state}) => state !== 'off').length;
  const text = messages().list;
  const {hints} = messages();
  const searchHints: KeyHint[] = [
    ['Enter', hints.keepResults],
    ['Esc', hints.cancelSearch],
  ];
  const startModeHints: KeyHint[] = [
    ['←→', hints.change],
    ['Enter', hints.start],
    ['Esc', hints.cancel],
  ];
  const canChooseStart =
    selected?.state === 'off' &&
    providers.find(({id}) => id === selected.provider)?.startModes;
  const listHints: KeyHint[] = [
    ['↑↓', hints.move],
    ['Enter', selected && selected.state !== 'off' ? hints.stop : hints.start],
    ...(canChooseStart ? [['o', hints.startWith] as const] : []),
    ['c', hints.configure],
    ...(selected?.isAndroidTv ? [['m', hints.remote] as const] : []),
    ['n', hints.createDevice],
    ['/', hints.search],
    ['Tab', hints.filter],
    ['r', hints.refresh],
    ['i', languageNames[nextLanguage(currentLanguage())]],
    ['q', hints.quit],
  ];

  return (
    <Box {...styles.screen}>
      <Box {...styles.header}>
        <Text {...styles.title}>emuctl</Text>
        <Text dimColor>
          {text.summary(catalog.devices.length, running)}
          {loading && ` · ${text.loading}`}
        </Text>
      </Box>
      <Box {...styles.tabs}>
        {list.tabs.map(({id, label}) => (
          <Text key={label} {...styles.tab(id === list.activeTab)}>
            {` ${label} `}
          </Text>
        ))}
      </Box>
      {(list.typing || list.search) && (
        <Text>
          {text.search} <Text bold>{list.search}</Text>
          {list.typing && <Text inverse> </Text>}
        </Text>
      )}
      <Box {...styles.list}>
        {list.visibleDevices.map(device => (
          <DeviceRow
            key={deviceKey(device)}
            device={device}
            selected={device === selected}
            task={tasks.get(deviceKey(device))}
          />
        ))}
        {!loading && !selected && (
          <Text dimColor>
            {catalog.installedProviders === 0
              ? text.nothingInstalled
              : text.empty}
          </Text>
        )}
      </Box>
      {selected && (
        <DeviceDetails
          device={selected}
          providerLabel={
            providers.find(({id}) => id === selected.provider)!.label
          }
        />
      )}
      {list.savedSettings && <SavedSettings form={list.savedSettings} />}
      {catalog.failures.map(({label, reason}) => (
        <Text key={label} color="red" wrap="truncate">
          {text.failure(label, reason)}
        </Text>
      ))}
      {list.question && selected ? (
        <Text {...styles.question}>
          {list.question === 'stop'
            ? text.confirmStop(selected.name)
            : text.confirmStart[list.question](selected.name)}
        </Text>
      ) : list.chosenMode ? (
        <StartModePicker modes={list.startModes} chosen={list.chosenMode} />
      ) : (
        <NoticeLine notice={notice} />
      )}
      <KeyHints
        hints={
          list.typing
            ? searchHints
            : list.chosenMode
              ? startModeHints
              : listHints
        }
      />
    </Box>
  );
}
