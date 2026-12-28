import {join} from 'node:path';
import {CommandError, runCommand} from '../../../shared/runCommand.js';

/** Tells whether Xcode, and not only its command line tools, is available. */
export async function hasSimctl(): Promise<boolean> {
  if (process.platform !== 'darwin') {
    return false;
  }
  try {
    await runCommand('xcrun', ['--find', 'simctl']);
    return true;
  } catch (error) {
    if (error instanceof CommandError) {
      return false;
    }
    throw error;
  }
}

/** Returns the raw JSON with devices, runtimes and device types. */
export function readSimulators(): Promise<string> {
  return runCommand('xcrun', ['simctl', 'list', '--json']);
}

/** Returns the hardware profile of a device type as raw JSON. */
export function readDeviceProfile(bundlePath: string): Promise<string> {
  const profile = join(bundlePath, 'Contents', 'Resources', 'profile.plist');
  return runCommand('plutil', ['-convert', 'json', '-o', '-', profile]);
}
