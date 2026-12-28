import {expect, test} from 'vitest';
import {filterOptions, uniqueName} from './creator.js';

test.each([
  [[], 'Pixel 9'],
  [['Pixel 9'], 'Pixel 9 2'],
  [['Pixel 9', 'Pixel 9 2'], 'Pixel 9 3'],
])('with %j the name is %s', (taken, name) => {
  expect(uniqueName('Pixel 9', taken)).toBe(name);
});

test('filters by words in any order', () => {
  const options = [{label: 'Pixel 9 Pro XL'}, {label: 'Pixel 9'}];
  expect(filterOptions(options, 'pro pix')).toEqual([options[0]]);
  expect(filterOptions(options, '')).toEqual(options);
});
