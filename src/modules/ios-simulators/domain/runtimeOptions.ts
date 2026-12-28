import type {SystemOption} from '../../devices/index.js';

type SimctlRuntimes = {
  runtimes: {
    identifier: string;
    name: string;
    version: string;
    isAvailable?: boolean;
    supportedDeviceTypes?: {identifier: string; name: string}[];
  }[];
};

/** Reads the installed runtimes and their models, the newest first. */
export function parseRuntimeOptions(json: string): SystemOption[] {
  const {runtimes} = JSON.parse(json) as SimctlRuntimes;
  return runtimes
    .filter(({isAvailable}) => isAvailable !== false)
    .sort((a, b) => b.version.localeCompare(a.version, 'en', {numeric: true}))
    .map(({identifier, name, supportedDeviceTypes = []}) => ({
      id: identifier,
      label: name,
      detail: null,
      models: supportedDeviceTypes.map(type => ({
        id: type.identifier,
        label: type.name,
      })),
    }));
}
