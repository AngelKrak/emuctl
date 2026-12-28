import {
  constants,
  copyFile,
  readFile,
  rename,
  stat,
  utimes,
  writeFile,
} from 'node:fs/promises';
import {join} from 'node:path';
import {fileExists} from '../../../shared/fileExists.js';
import {updateConfigText} from '../domain/configText.js';

const CONFIG = 'config.ini';
const ORIGINAL = 'config.ini.emuctl-original';

/** Tells whether there is a copy from before the first change. */
export function hasOriginalConfig(directory: string): Promise<boolean> {
  return fileExists(join(directory, ORIGINAL));
}

/** Changes some keys of the file. */
export async function editConfig(
  directory: string,
  changes: Readonly<Record<string, string>>,
): Promise<void> {
  const config = join(directory, CONFIG);
  const text = await readFile(config, 'utf8');
  // Renaming is atomic: an interrupted write cannot leave half a file.
  const draft = `${config}.emuctl-draft`;
  await writeFile(draft, updateConfigText(text, changes));
  await rename(draft, config);
}

/** Changes some keys, keeping a copy of the file as it was the first time. */
export async function updateConfig(
  directory: string,
  changes: Readonly<Record<string, string>>,
): Promise<void> {
  if (!(await hasOriginalConfig(directory))) {
    await copyFile(
      join(directory, CONFIG),
      join(directory, ORIGINAL),
      constants.COPYFILE_EXCL,
    );
  }
  await editConfig(directory, changes);
}

/** Puts the original file back. */
export async function restoreOriginalConfig(directory: string): Promise<void> {
  const config = join(directory, CONFIG);
  const draft = `${config}.emuctl-draft`;
  await writeFile(draft, await readFile(join(directory, ORIGINAL)));
  await rename(draft, config);
}

/**
 * Tells whether the settings changed after the quick boot snapshot was saved. The
 * snapshot would bring the old screen back.
 */
export async function isSnapshotStale(directory: string): Promise<boolean> {
  const snapshot = join(directory, 'snapshots', 'default_boot', 'snapshot.pb');
  if (!(await fileExists(snapshot))) {
    return false;
  }
  const [saved, configured] = await Promise.all([
    stat(snapshot),
    stat(join(directory, CONFIG)),
  ]);
  return configured.mtimeMs > saved.mtimeMs;
}

/**
 * Makes the next start a cold one, by leaving the settings newer than the quick
 * boot snapshot. Their content stays the same.
 */
export async function markSnapshotStale(directory: string): Promise<void> {
  const now = new Date();
  await utimes(join(directory, CONFIG), now, now);
}
