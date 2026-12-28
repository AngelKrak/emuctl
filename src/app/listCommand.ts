import {messages} from '../shared/i18n/index.js';
import {loadCatalog} from '../modules/devices/index.js';
import {formatDeviceTable} from './deviceTable.js';
import {providers} from './providers.js';

/**
 * Prints every device. Problems go to stderr so that `--json` stays parseable.
 *
 * @returns The process exit code: 1 if there were only failures.
 */
export async function listCommand(options: {json: boolean}): Promise<number> {
  const {cli, list} = messages();
  const {devices, failures, installedProviders} = await loadCatalog(providers);
  for (const {label, reason} of failures) {
    console.error(list.failure(label, reason));
  }

  if (options.json) {
    console.log(JSON.stringify(devices, null, 2));
  } else if (devices.length > 0) {
    const labels = new Map(providers.map(({id, label}) => [id, label]));
    console.log(formatDeviceTable(devices, labels));
  } else if (installedProviders === 0) {
    console.error(cli.nothingInstalled);
  } else if (failures.length === 0) {
    console.log(cli.noDevices);
  }
  return devices.length === 0 && failures.length > 0 ? 1 : 0;
}
