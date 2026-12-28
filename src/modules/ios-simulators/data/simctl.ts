import {join} from 'node:path';
import {CommandError, runCommand} from '../../../shared/runCommand.js';

const BOOT_TIMEOUT_MS = 300_000;
const CLONE_TIMEOUT_MS = 300_000;

let simctlFound = false;

/** Tells whether Xcode, and not only its command line tools, is available. */
export async function hasSimctl(): Promise<boolean> {
  if (simctlFound || process.platform !== 'darwin') {
    return simctlFound;
  }
  try {
    await runCommand('xcrun', ['--find', 'simctl']);
    simctlFound = true;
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

/** Boots a simulator, shows its window and waits until iOS is ready. */
export async function bootSimulator(udid: string): Promise<void> {
  await runCommand('xcrun', ['simctl', 'boot', udid], BOOT_TIMEOUT_MS);
  await runCommand('open', ['-a', 'Simulator']);
  await runCommand('xcrun', ['simctl', 'bootstatus', udid], BOOT_TIMEOUT_MS);
}

export async function shutdownSimulator(udid: string): Promise<void> {
  await runCommand('xcrun', ['simctl', 'shutdown', udid]);
}

/** Copies a stopped simulator with its data and returns the new udid. */
export async function cloneSimulator(
  udid: string,
  name: string,
): Promise<string> {
  const args = ['simctl', 'clone', udid, name];
  return (await runCommand('xcrun', args, CLONE_TIMEOUT_MS)).trim();
}

export async function deleteSimulator(udid: string): Promise<void> {
  await runCommand('xcrun', ['simctl', 'delete', udid]);
}

/** Creates a simulator and returns its udid. */
export async function createSimulator({
  name,
  modelId,
  systemId,
}: {
  name: string;
  modelId: string;
  systemId: string;
}): Promise<string> {
  const args = ['simctl', 'create', name, modelId, systemId];
  return (await runCommand('xcrun', args)).trim();
}
