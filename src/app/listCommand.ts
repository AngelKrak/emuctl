import {loadCatalog} from '../modules/devices/index.js';
import {formatDeviceTable} from './deviceTable.js';
import {providers} from './providers.js';

const NOTHING_INSTALLED = `No emulators found. Install at least one of these:
  Android Studio  https://developer.android.com/studio
  Genymotion      https://www.genymotion.com/product-desktop/download/
  Xcode           https://developer.apple.com/xcode/
If the Android SDK is in a custom folder, set ANDROID_HOME to its path.`;

/**
 * Prints every device. Problems go to stderr so that `--json` stays parseable.
 *
 * @returns The process exit code: 1 if there were only failures.
 */
export async function listCommand(options: {json: boolean}): Promise<number> {
  const {devices, failures, installedProviders} = await loadCatalog(providers);
  for (const {label, reason} of failures) {
    console.error(`Could not list ${label} devices: ${reason}`);
  }

  if (options.json) {
    console.log(JSON.stringify(devices, null, 2));
  } else if (devices.length > 0) {
    const labels = new Map(providers.map(({id, label}) => [id, label]));
    console.log(formatDeviceTable(devices, labels));
  } else if (installedProviders === 0) {
    console.error(NOTHING_INSTALLED);
  } else if (failures.length === 0) {
    console.log('There are no devices yet.');
  }
  return devices.length === 0 && failures.length > 0 ? 1 : 0;
}
