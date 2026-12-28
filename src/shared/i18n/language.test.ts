import {expect, test} from 'vitest';
import {detectLanguage, nextLanguage} from './language.js';

test.each([
  [['es_MX.UTF-8'], 'es'],
  [[undefined, '', 'es-MX'], 'es'],
  [['C.UTF-8', 'es_ES'], 'es'],
  [['en_US.UTF-8', 'es_MX'], 'en'],
  [['fr_FR.UTF-8', 'es_MX'], 'en'],
  [['C'], 'en'],
  [[], 'en'],
])('%j is %s', (locales, language) => {
  expect(detectLanguage(locales)).toBe(language);
});

test('switches between the languages', () => {
  expect(nextLanguage('en')).toBe('es');
  expect(nextLanguage('es')).toBe('en');
});
