import {en, type Messages} from './en.js';
import {es} from './es.js';
import {detectLanguage, type Language} from './language.js';
import {readSavedLanguage} from './languageStore.js';

export {languageNames, nextLanguage, type Language} from './language.js';
export {saveLanguage} from './languageStore.js';

const translations: Record<Language, Messages> = {en, es};

let current: Language = 'en';

/** The texts in the current language. Read them on use, not when importing. */
export function messages(): Messages {
  return translations[current];
}

export function currentLanguage(): Language {
  return current;
}

export function setLanguage(language: Language): void {
  current = language;
}

/** Uses the saved language or, without one, that of the terminal or system. */
export async function loadLanguage(): Promise<void> {
  const {LC_ALL, LC_MESSAGES, LANG} = process.env;
  const system = Intl.DateTimeFormat().resolvedOptions().locale;
  setLanguage(
    (await readSavedLanguage()) ??
      detectLanguage([LC_ALL, LC_MESSAGES, LANG, system]),
  );
}

/** Tells whether a key means yes: `y` always works, and `s` in Spanish. */
export function isYes(input: string): boolean {
  const key = input.toLowerCase();
  return key === 'y' || (current === 'es' && key === 's');
}
