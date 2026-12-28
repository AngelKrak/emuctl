import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  utimes,
  writeFile,
} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {afterEach, beforeEach, expect, test} from 'vitest';
import {
  hasOriginalConfig,
  isSnapshotStale,
  markSnapshotStale,
  restoreOriginalConfig,
  updateConfig,
} from './configFile.js';

const ORIGINAL = 'hw.ramSize=2048\n';
let directory: string;

const readConfig = () => readFile(join(directory, 'config.ini'), 'utf8');

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), 'emuctl-test-'));
  await writeFile(join(directory, 'config.ini'), ORIGINAL);
});

afterEach(() => rm(directory, {recursive: true}));

test('restores the file from before the first of several changes', async () => {
  expect(await hasOriginalConfig(directory)).toBe(false);
  await updateConfig(directory, {'hw.ramSize': '4096'});
  await updateConfig(directory, {'hw.ramSize': '8192'});
  expect(await readConfig()).toBe('hw.ramSize=8192\n');

  expect(await hasOriginalConfig(directory)).toBe(true);
  await restoreOriginalConfig(directory);
  expect(await readConfig()).toBe(ORIGINAL);
});

test('a snapshot older than the settings is stale', async () => {
  expect(await isSnapshotStale(directory)).toBe(false);
  const folder = join(directory, 'snapshots', 'default_boot');
  const snapshot = join(folder, 'snapshot.pb');
  await mkdir(folder, {recursive: true});
  await writeFile(snapshot, '');
  await utimes(snapshot, new Date(), new Date(Date.now() + 60_000));
  expect(await isSnapshotStale(directory)).toBe(false);
  await utimes(snapshot, new Date(), new Date(Date.now() - 60_000));
  expect(await isSnapshotStale(directory)).toBe(true);
});

test('a snapshot can be marked as stale without changing the settings', async () => {
  const folder = join(directory, 'snapshots', 'default_boot');
  const snapshot = join(folder, 'snapshot.pb');
  await mkdir(folder, {recursive: true});
  await writeFile(snapshot, '');
  const past = new Date(Date.now() - 60_000);
  await utimes(join(directory, 'config.ini'), past, past);
  await utimes(snapshot, new Date(), new Date(Date.now() - 1_000));
  expect(await isSnapshotStale(directory)).toBe(false);
  await markSnapshotStale(directory);
  expect(await isSnapshotStale(directory)).toBe(true);
  expect(await readConfig()).toBe(ORIGINAL);
});
