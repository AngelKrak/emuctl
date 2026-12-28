import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {afterEach, beforeEach, expect, test, vi} from 'vitest';
import {duplicateAvd} from './duplicateAvd.js';

const COPY = {id: 'Copy', target: 'android-36'};
let home: string;
let source: string;

function diskBasedOn(backing: string): Buffer {
  const header = Buffer.alloc(200);
  header.write('QFI\u00FB', 'latin1');
  header.writeBigUInt64BE(104n, 8);
  header.writeUInt32BE(backing.length, 16);
  header.write(backing, 104);
  return header;
}

beforeEach(async () => {
  home = await mkdtemp(join(tmpdir(), 'emuctl-test-'));
  vi.stubEnv('ANDROID_AVD_HOME', home);
  source = join(home, 'Pixel.avd');
  await mkdir(join(source, 'snapshots'), {recursive: true});
  await writeFile(join(source, 'config.ini'), 'AvdId=Pixel\n');
  await writeFile(join(source, 'hardware-qemu.ini.lock'), '1');
  await writeFile(join(source, 'data.qcow2'), diskBasedOn('data.img'));
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(home, {recursive: true});
});

test('copies the data but not what belongs to a run', async () => {
  const directory = await duplicateAvd(source, COPY);
  expect((await readdir(directory)).sort()).toEqual([
    'config.ini',
    'data.qcow2',
  ]);
  const pointer = await readFile(join(home, 'Copy.ini'), 'utf8');
  expect(pointer).toContain(`path=${directory}\n`);
  expect(pointer).toContain('target=android-36\n');
});

test('never touches a folder that already exists', async () => {
  await mkdir(join(home, 'Copy.avd'));
  await writeFile(join(home, 'Copy.avd', 'mine'), '');
  await expect(duplicateAvd(source, COPY)).rejects.toThrow('EEXIST');
  expect(await readdir(join(home, 'Copy.avd'))).toEqual(['mine']);
});

test('rejects disks that would depend on the original', async () => {
  const fixed = diskBasedOn(join(source, 'data.img'));
  await writeFile(join(source, 'data.qcow2'), fixed);
  await expect(duplicateAvd(source, COPY)).rejects.toThrow('fixed folder');
  expect(await readdir(home)).toEqual(['Pixel.avd']);
});

test('leaves nothing behind when it fails', async () => {
  await writeFile(join(home, 'Copy.ini'), 'mine');
  await expect(duplicateAvd(source, COPY)).rejects.toThrow('EEXIST');
  expect((await readdir(home)).sort()).toEqual(['Copy.ini', 'Pixel.avd']);
  expect(await readFile(join(home, 'Copy.ini'), 'utf8')).toBe('mine');
});
