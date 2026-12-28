import {readdir, readFile} from 'node:fs/promises';
import {basename, join} from 'node:path';
import {parseProperties, type Properties} from '../../../shared/properties.js';
import {avdHome} from './sdkPaths.js';

/** The files that describe an AVD, already parsed. */
export type AvdFiles = {
  id: string;
  directory: string;
  config: Properties;
  /** `build.prop` of its system image; empty if the image is not installed. */
  imageProperties: Properties;
};

function isMissing(error: unknown): boolean {
  const code = (error as NodeJS.ErrnoException).code;
  return code === 'ENOENT' || code === 'ENOTDIR';
}

async function readProperties(path: string): Promise<Properties> {
  try {
    return parseProperties(await readFile(path, 'utf8'));
  } catch (error) {
    if (isMissing(error)) {
      return new Map();
    }
    throw error;
  }
}

/** Reads the files of one AVD. */
export async function readAvd(sdk: string, id: string): Promise<AvdFiles> {
  const home = avdHome();
  const pointer = await readProperties(join(home, `${id}.ini`));
  const directory = pointer.get('path') ?? join(home, `${id}.avd`);
  const config = await readProperties(join(directory, 'config.ini'));
  const image = config.get('image.sysdir.1');
  return {
    id,
    directory,
    config,
    imageProperties: image
      ? await readProperties(join(sdk, image, 'build.prop'))
      : new Map(),
  };
}

/** Reads every AVD of the user. */
export async function readAvds(sdk: string): Promise<AvdFiles[]> {
  let entries: string[];
  try {
    entries = await readdir(avdHome());
  } catch (error) {
    if (isMissing(error)) {
      return [];
    }
    throw error;
  }
  const ids = entries
    .filter(entry => entry.endsWith('.ini'))
    .map(entry => basename(entry, '.ini'));
  return Promise.all(ids.map(id => readAvd(sdk, id)));
}
