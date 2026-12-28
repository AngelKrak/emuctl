import {
  constants,
  cp,
  mkdir,
  open,
  readdir,
  rm,
  writeFile,
} from 'node:fs/promises';
import {basename, isAbsolute, join} from 'node:path';
import {messages} from '../../../shared/i18n/index.js';
import {readBackingFile} from '../domain/qcow2.js';
import {avdHome} from './sdkPaths.js';

/** What the emulator writes on each run, with paths of the original. */
const RUN_FILES = new Set([
  'snapshots',
  'tmpAdbCmds',
  'hardware-qemu.ini',
  'emu-launch-params.txt',
  'bootcompleted.ini',
  'config.ini.emuctl-original',
]);

const HEADER_BYTES = 4096;

async function readHeader(path: string): Promise<Buffer> {
  const file = await open(path);
  try {
    const {buffer, bytesRead} = await file.read(
      Buffer.alloc(HEADER_BYTES),
      0,
      HEADER_BYTES,
      0,
    );
    return buffer.subarray(0, bytesRead);
  } finally {
    await file.close();
  }
}

/** Old emulators wrote full paths: such a copy would depend on the original. */
async function requireOwnDisks(directory: string): Promise<void> {
  for (const entry of await readdir(directory)) {
    if (entry.endsWith('.qcow2')) {
      const backing = readBackingFile(await readHeader(join(directory, entry)));
      if (backing && isAbsolute(backing)) {
        throw new Error(messages().errors.disksNotCopyable);
      }
    }
  }
}

/**
 * Copies the folder of a stopped AVD, with its apps and data, and registers it
 * with a new id. Returns the new folder.
 */
export async function duplicateAvd(
  source: string,
  {id, target}: {id: string; target: string | undefined},
): Promise<string> {
  await requireOwnDisks(source);
  const directory = join(avdHome(), `${id}.avd`);
  // Fails if it exists, so that what is deleted on error is always the copy.
  await mkdir(directory);
  try {
    await cp(source, directory, {
      recursive: true,
      // On APFS the copy shares its blocks until one of the two changes.
      mode: constants.COPYFILE_FICLONE,
      filter: path => !RUN_FILES.has(basename(path)) && !path.endsWith('.lock'),
    });
    await writeFile(
      join(avdHome(), `${id}.ini`),
      [
        'avd.ini.encoding=UTF-8',
        `path=${directory}`,
        `path.rel=avd/${id}.avd`,
        ...(target ? [`target=${target}`] : []),
        '',
      ].join('\n'),
      {flag: 'wx'},
    );
  } catch (error) {
    await rm(directory, {recursive: true, force: true});
    throw error;
  }
  return directory;
}
