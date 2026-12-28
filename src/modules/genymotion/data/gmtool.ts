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

/** Returns the raw JSON with every Genymotion device. */
export function readInstances(gmtool: string): Promise<string> {
  return runCommand(gmtool, ['--format', 'json', 'admin', 'list']);
}
