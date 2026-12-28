import {access} from 'node:fs/promises';

/** Tells whether a file or directory is reachable at `path`. */
export async function fileExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}
