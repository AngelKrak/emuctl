import {homedir} from 'node:os';
import {join} from 'node:path';
import {fileExists} from '../../../shared/fileExists.js';
import {runCommand} from '../../../shared/runCommand.js';

const GMTOOL_IN_APP = join('Genymotion.app', 'Contents', 'MacOS', 'gmtool');

/** Finds Genymotion's command line tool, or `null` if it is not installed. */
export async function findGmtool(): Promise<string | null> {
  for (const applications of [
    '/Applications',
    join(homedir(), 'Applications'),
  ]) {
    const gmtool = join(applications, GMTOOL_IN_APP);
    if (await fileExists(gmtool)) {
      return gmtool;
    }
  }
  return null;
}

const START_TIMEOUT_MS = 300_000;
const STOP_TIMEOUT_MS = 60_000;

/** Returns the raw JSON with every Genymotion device. */
export function readInstances(gmtool: string): Promise<string> {
  return runCommand(gmtool, ['--format', 'json', 'admin', 'list']);
}

/** Starts a device and waits until Android finishes booting. */
export async function startInstance(
  gmtool: string,
  uuid: string,
): Promise<void> {
  await runCommand(gmtool, ['admin', 'start', uuid], START_TIMEOUT_MS);
}

/** Stops a device and waits until it is off. */
export async function stopInstance(
  gmtool: string,
  uuid: string,
): Promise<void> {
  await runCommand(gmtool, ['admin', 'stop', uuid], STOP_TIMEOUT_MS);
}
