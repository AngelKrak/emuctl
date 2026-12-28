export type ModelOption = {id: string; label: string};

/** An installed system with the device models that can run it. */
export type SystemOption = {
  id: string;
  /** Such as `Android 17 (API 37.0)` or `iOS 26.3`. */
  label: string;
  /** What tells it apart from others with the same version. */
  detail: string | null;
  models: ModelOption[];
};

export type DeviceRequest = {systemId: string; modelId: string; name: string};

/** Creates devices with the systems that are already downloaded. */
export interface DeviceCreator {
  listSystems(): Promise<SystemOption[]>;
  /** Creates a stopped device and returns its id. */
  create(request: DeviceRequest): Promise<string>;
}

/** Adds a number to the name if there is already a device called like that. */
export function uniqueName(name: string, taken: readonly string[]): string {
  let candidate = name;
  for (let number = 2; taken.includes(candidate); number += 1) {
    candidate = `${name} ${number}`;
  }
  return candidate;
}

/** Keeps the options that contain every word of the search. */
export function filterOptions<T extends {label: string}>(
  options: readonly T[],
  search: string,
): T[] {
  const words = search.toLowerCase().split(/\s+/);
  return options.filter(({label}) =>
    words.every(word => label.toLowerCase().includes(word)),
  );
}
