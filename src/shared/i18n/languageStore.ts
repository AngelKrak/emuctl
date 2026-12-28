import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {homedir} from 'node:os';
import {dirname, join} from 'node:path';
import {isLanguage, type Language} from './language.js';

function preferencesPath(): string {
  const configHome = process.env.XDG_CONFIG_HOME || join(homedir(), '.config');
  return join(configHome, 'emuctl', 'preferences.json');
}

/** Reads the language that the user chose, or `null` to detect it. */
export async function readSavedLanguage(): Promise<Language | null> {
  try {
    const preferences: unknown = JSON.parse(
      await readFile(preferencesPath(), 'utf8'),
    );
    const {language} = preferences as {language?: unknown};
    return isLanguage(language) ? language : null;
  } catch {
    // Missing or damaged preferences must not keep the tool from opening.
    return null;
  }
}

export async function saveLanguage(language: Language): Promise<void> {
  const path = preferencesPath();
  await mkdir(dirname(path), {recursive: true});
  await writeFile(path, `${JSON.stringify({language}, null, 2)}\n`);
}
