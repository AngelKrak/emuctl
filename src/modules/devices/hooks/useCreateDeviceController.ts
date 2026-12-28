import {useInput, useWindowSize} from 'ink';
import {useEffect, useState} from 'react';
import {messages} from '../../../shared/i18n/index.js';
import type {Notice} from '../../../shared/ui/NoticeLine.js';
import {
  filterOptions,
  uniqueName,
  type DeviceCreator,
  type ModelOption,
  type SystemOption,
} from '../domain/creator.js';
import {firstVisibleRow} from '../domain/listView.js';
import type {DeviceProvider} from '../domain/provider.js';
import type {ProviderId} from '../domain/device.js';

/** Lines around the list: title, choices, search, notice and key hints. */
const RESERVED_ROWS = 10;
const MIN_LIST_ROWS = 3;

type System = SystemOption & {provider: ProviderId; creator: DeviceCreator};

export type CreateDeviceProps = {
  providers: readonly DeviceProvider[];
  /** Names in use, to propose a different one. */
  takenNames: readonly string[];
  onCreated: (device: {provider: ProviderId; id: string}, name: string) => void;
  onCancel: () => void;
};

async function readSystems(provider: DeviceProvider): Promise<System[]> {
  const {creator, id} = provider;
  if (!creator || !(await provider.isInstalled())) {
    return [];
  }
  const systems = await creator.listSystems();
  return systems.map(system => ({...system, provider: id, creator}));
}

/** Steps to create a device: its system, its model and its name. */
export function useCreateDeviceController({
  providers,
  takenNames,
  onCreated,
  onCancel,
}: CreateDeviceProps) {
  const {rows} = useWindowSize();
  const [systems, setSystems] = useState<System[] | null>(null);
  const [system, setSystem] = useState<System | null>(null);
  const [model, setModel] = useState<ModelOption | null>(null);
  const [name, setName] = useState('');
  const [search, setSearch] = useState('');
  const [row, setRow] = useState(0);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    void Promise.allSettled(providers.map(readSystems)).then(outcomes => {
      const failures = outcomes.flatMap(outcome =>
        outcome.status === 'rejected'
          ? [(outcome.reason as Error).message]
          : [],
      );
      if (failures.length > 0) {
        setNotice({tone: 'error', text: failures.join('\n')});
      }
      setSystems(
        outcomes.flatMap(outcome =>
          outcome.status === 'fulfilled' ? outcome.value : [],
        ),
      );
    });
  }, [providers]);

  const step = model ? 'name' : system ? 'model' : 'system';
  const systemOptions = filterOptions(
    (systems ?? []).map(option => ({
      option,
      label: [option.label, option.detail].filter(Boolean).join(' · '),
    })),
    search,
  );
  const modelOptions = filterOptions(system?.models ?? [], search);
  const labels = (step === 'system' ? systemOptions : modelOptions).map(
    ({label}) => label,
  );
  const listRows = Math.max(MIN_LIST_ROWS, rows - RESERVED_ROWS);
  const firstRow = firstVisibleRow(row, labels.length, listRows);

  const clearSearch = () => {
    setSearch('');
    setRow(0);
  };

  const choose = () => {
    if (step === 'system' && systemOptions[row]) {
      setSystem(systemOptions[row].option);
      clearSearch();
    } else if (step === 'model' && modelOptions[row]) {
      setModel(modelOptions[row]);
      setName(uniqueName(modelOptions[row].label, takenNames));
      clearSearch();
    }
  };

  const goBack = () => {
    setNotice(null);
    clearSearch();
    if (model) {
      setModel(null);
    } else if (system) {
      setSystem(null);
    } else {
      onCancel();
    }
  };

  const create = async () => {
    const chosenName = name.trim();
    if (!system || !model || !chosenName) {
      return;
    }
    if (takenNames.includes(chosenName)) {
      const text = messages().create.nameTaken(chosenName);
      setNotice({tone: 'error', text});
      return;
    }
    setCreating(true);
    setNotice({tone: 'info', text: messages().create.creating(chosenName)});
    try {
      const id = await system.creator.create({
        systemId: system.id,
        modelId: model.id,
        name: chosenName,
      });
      onCreated({provider: system.provider, id}, chosenName);
    } catch (error) {
      setNotice({tone: 'error', text: (error as Error).message});
      setCreating(false);
    }
  };

  useInput((input, key) => {
    if (creating) {
      return;
    }
    const erase = key.backspace || key.delete;
    const typed = key.ctrl || key.meta || key.tab ? '' : input;
    if (key.escape) {
      goBack();
    } else if (key.return) {
      if (step === 'name') {
        void create();
      } else {
        choose();
      }
    } else if (step === 'name') {
      setNotice(null);
      setName(current => (erase ? current.slice(0, -1) : current + typed));
    } else if (key.upArrow || key.downArrow) {
      const next = row + (key.upArrow ? -1 : 1);
      setRow(Math.max(0, Math.min(next, labels.length - 1)));
    } else if (erase || typed) {
      setSearch(current => (erase ? current.slice(0, -1) : current + typed));
      setRow(0);
    }
  });

  return {
    step,
    loading: systems === null,
    system: system?.label ?? null,
    model: model?.label ?? null,
    name,
    search,
    options: labels.slice(firstRow, firstRow + listRows),
    selectedOption: row - firstRow,
    creating,
    notice,
  } as const;
}
