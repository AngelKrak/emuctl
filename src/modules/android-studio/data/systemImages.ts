import {readdir, readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {fileExists} from '../../../shared/fileExists.js';
import {parseProperties} from '../../../shared/properties.js';
import type {SystemImage} from '../domain/systemImage.js';

async function readRelease(folder: string): Promise<string | null> {
  try {
    const properties = parseProperties(
      await readFile(join(folder, 'build.prop'), 'utf8'),
    );
    return properties.get('ro.build.version.release') ?? null;
  } catch {
    return null;
  }
}

/** Lists the folders `depth` levels below, as the names that lead to them. */
async function listFolders(root: string, depth: number): Promise<string[][]> {
  if (depth === 0) {
    return [[]];
  }
  const entries = await readdir(root, {withFileTypes: true}).catch(() => []);
  const paths = await Promise.all(
    entries
      .filter(entry => entry.isDirectory())
      .map(async ({name}) =>
        (await listFolders(join(root, name), depth - 1)).map(rest => [
          name,
          ...rest,
        ]),
      ),
  );
  return paths.flat();
}

/** Reads the system images that are already downloaded, the newest first. */
export async function readSystemImages(sdk: string): Promise<SystemImage[]> {
  const root = join(sdk, 'system-images');
  const images: SystemImage[] = [];
  for (const [api = '', variant = '', abi = ''] of await listFolders(root, 3)) {
    const folder = join(root, api, variant, abi);
    const description = join(folder, 'source.properties');
    // A cancelled download leaves an incomplete folder.
    if (await fileExists(description)) {
      const source = parseProperties(await readFile(description, 'utf8'));
      const release = await readRelease(folder);
      images.push({api, variant, abi, source, release});
    }
  }
  return images.sort((a, b) =>
    b.api.localeCompare(a.api, 'en', {numeric: true}),
  );
}
