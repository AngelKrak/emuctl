import {useEffect, useState} from 'react';
import type {Device} from '../domain/device.js';
import {deviceKey} from '../domain/listView.js';
import type {DeviceProvider} from '../domain/provider.js';
import type {SettingsForm} from '../domain/settings.js';

/** Reads the saved settings of a device; `null` if it has none to show. */
export function useSavedSettings(
  providers: readonly DeviceProvider[],
  device: Device | undefined,
): SettingsForm | null {
  const [saved, setSaved] = useState<{key: string; form: SettingsForm}>();
  const editor = providers.find(({id}) => id === device?.provider)?.settings;

  useEffect(() => {
    if (!device || !editor) {
      return;
    }
    let current = true;
    editor.read(device).then(
      form => {
        if (current) {
          setSaved({key: deviceKey(device), form});
        }
      },
      // They are only extra information here: the settings screen explains it.
      () => {},
    );
    return () => {
      current = false;
    };
  }, [device, editor]);

  return device && saved?.key === deviceKey(device) ? saved.form : null;
}
