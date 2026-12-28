import type {Device} from './device.js';

/** A setting with a closed list of valid values. */
export type Setting = {
  key: string;
  label: string;
  hint: string;
  value: string;
  options: {value: string; label: string}[];
};

/** Setting values by key. */
export type SettingsValues = Record<string, string>;

export type SettingsForm = {
  settings: Setting[];
  /** Values that make the device run faster. */
  lightProfile: SettingsValues;
  /** There is a copy of the settings from before the first change. */
  canRestore: boolean;
};

/** Reads and writes the settings of a stopped device. */
export interface SettingsEditor {
  read(device: Device): Promise<SettingsForm>;
  /** Writes only the given values. */
  save(device: Device, values: SettingsValues): Promise<void>;
  /** Goes back to the settings from before the first change. */
  restore(device: Device): Promise<void>;
  /** Tells whether the light profile is likely to fix a slow start. */
  suggestsLightProfile(device: Device): Promise<boolean>;
}

/** Returns the option that is `step` places away, going around the ends. */
export function shiftOption(
  {options}: Setting,
  value: string,
  step: number,
): string {
  const index = options.findIndex(option => option.value === value);
  const next = (index + step + options.length) % options.length;
  return options[next]?.value ?? value;
}

/** Tells whether the saved settings are those of the light profile. */
export function usesLightProfile({
  settings,
  lightProfile,
}: SettingsForm): boolean {
  return Object.keys(changedValues(settings, lightProfile)).length === 0;
}

/** Keeps the values that differ from the saved ones. */
export function changedValues(
  settings: readonly Setting[],
  values: SettingsValues,
): SettingsValues {
  return Object.fromEntries(
    settings
      .filter(({key, value}) => (values[key] ?? value) !== value)
      .map(({key}) => [key, values[key]!]),
  );
}
