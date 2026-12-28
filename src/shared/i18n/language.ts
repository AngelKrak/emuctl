export const languages = ['en', 'es'] as const;

export type Language = (typeof languages)[number];

/** Names of the languages, each one in its own. */
export const languageNames: Record<Language, string> = {
  en: 'English',
  es: 'Español',
};

export function isLanguage(value: unknown): value is Language {
  return languages.some(language => language === value);
}

/** The language that comes after `current`, going around. */
export function nextLanguage(current: Language): Language {
  return languages[(languages.indexOf(current) + 1) % languages.length]!;
}

/**
 * Chooses a language from locales such as `es_MX.UTF-8`, in order of priority.
 * The first one that names a language decides; English covers the rest.
 */
export function detectLanguage(
  locales: readonly (string | undefined)[],
): Language {
  const locale = locales.find(
    candidate => candidate && !/^(?:C|POSIX)(?:\.|$)/.test(candidate),
  );
  const code = locale?.split(/[-_.]/)[0]?.toLowerCase();
  return isLanguage(code) ? code : 'en';
}
