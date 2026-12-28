import {isYes, messages} from '../../../shared/i18n/index.js';
import {useInput} from 'ink';
import {useEffect, useState} from 'react';
import type {Notice} from '../../../shared/ui/NoticeLine.js';
import type {Device} from '../domain/device.js';
import {
  changedValues,
  shiftOption,
  type SettingsEditor,
  type SettingsForm,
  type SettingsValues,
} from '../domain/settings.js';

export type SettingsProps = {
  device: Device;
  editor: SettingsEditor;
  /** Leaves the screen; `saved` tells whether the device changed. */
  onClose: (outcome: {saved: boolean; notice: Notice | null}) => void;
};

/** State and keyboard of the settings of one device. */
export function useSettingsController({
  device,
  editor,
  onClose,
}: SettingsProps) {
  const [form, setForm] = useState<SettingsForm | null>(null);
  const [values, setValues] = useState<SettingsValues>({});
  const [row, setRow] = useState(0);
  const [confirming, setConfirming] = useState<'discard' | 'restore' | null>(
    null,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    editor.read(device).then(setForm, (reason: Error) => {
      setError(reason.message);
    });
  }, [device, editor]);

  const settings = form?.settings ?? [];
  const changes = changedValues(settings, values);
  const hasChanges = Object.keys(changes).length > 0;

  const write = async (task: Promise<void>, text: string) => {
    setBusy(true);
    try {
      await task;
      onClose({saved: true, notice: {tone: 'success', text}});
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  };

  const change = (step: number) => {
    const setting = settings[row];
    if (setting) {
      const value = values[setting.key] ?? setting.value;
      setValues({...values, [setting.key]: shiftOption(setting, value, step)});
    }
  };

  const leave = () => {
    if (hasChanges) {
      setConfirming('discard');
    } else {
      onClose({saved: false, notice: null});
    }
  };

  const confirm = () => {
    if (confirming === 'discard') {
      onClose({saved: false, notice: null});
    } else {
      void write(
        editor.restore(device),
        messages().settings.restored(device.name),
      );
    }
  };

  useInput((input, key) => {
    if (busy) {
      return;
    }
    setError(null);
    if (confirming) {
      setConfirming(null);
      if (isYes(input)) {
        confirm();
      }
    } else if (key.upArrow) {
      setRow(Math.max(0, row - 1));
    } else if (key.downArrow) {
      setRow(Math.min(settings.length - 1, row + 1));
    } else if (key.leftArrow || key.rightArrow) {
      change(key.leftArrow ? -1 : 1);
    } else if (input === 'l' && form) {
      setValues({...values, ...form.lightProfile});
    } else if (input === 'o' && form?.canRestore) {
      setConfirming('restore');
    } else if (key.return && hasChanges) {
      void write(
        editor.save(device, changes),
        messages().settings.saved(device.name),
      );
    } else if (key.escape || key.return || input === 'q') {
      leave();
    }
  });

  return {
    loading: !form && !error,
    rows: settings.map((setting, index) => {
      const value = values[setting.key] ?? setting.value;
      return {
        key: setting.key,
        label: setting.label,
        value:
          setting.options.find(option => option.value === value)?.label ??
          value,
        selected: index === row,
        changed: setting.key in changes,
      };
    }),
    hint: settings[row]?.hint ?? '',
    hasChanges,
    canRestore: form?.canRestore ?? false,
    confirming,
    busy,
    error,
  };
}
