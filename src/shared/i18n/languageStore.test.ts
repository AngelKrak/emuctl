import {mkdir, mkdtemp, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {afterEach, beforeEach, expect, test, vi} from 'vitest';
import {readSavedLanguage, saveLanguage} from './languageStore.js';

let directory: string;

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), 'emuctl-test-'));
  vi.stubEnv('XDG_CONFIG_HOME', directory);
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(directory, {recursive: true});
});

test('remembers the chosen language', async () => {
  expect(await readSavedLanguage()).toBeNull();
  await saveLanguage('es');
  expect(await readSavedLanguage()).toBe('es');
});

test.each(['{broken', 'null', '{"language":"xx"}'])(
  'ignores damaged preferences: %s',
  async text => {
    await mkdir(join(directory, 'emuctl'));
    await writeFile(join(directory, 'emuctl', 'preferences.json'), text);
    expect(await readSavedLanguage()).toBeNull();
  },
);
