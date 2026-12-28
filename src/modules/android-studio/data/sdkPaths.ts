import {homedir} from 'node:os';
import {join} from 'node:path';
import {fileExists} from '../../../shared/fileExists.js';

/** Finds the first Android SDK that includes the emulator, or `null`. */
export async function findSdk(): Promise<string | null> {
  const candidates = [
    process.env.ANDROID_HOME,
    process.env.ANDROID_SDK_ROOT,
    join(homedir(), 'Library', 'Android', 'sdk'),
  ];
  for (const sdk of candidates) {
    if (sdk && (await fileExists(join(sdk, 'emulator', 'emulator')))) {
      return sdk;
    }
  }
  return null;
}

/** Directory with the `<name>.ini` file of each AVD. */
export function avdHome(): string {
  const userHome = process.env.ANDROID_USER_HOME ?? join(homedir(), '.android');
  return process.env.ANDROID_AVD_HOME ?? join(userHome, 'avd');
}
