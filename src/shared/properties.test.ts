import {expect, test} from 'vitest';
import {parseProperties, readPositiveInt} from './properties.js';

test('keeps everything after the first equals sign', () => {
  const properties = parseProperties('# comment\r\na = b=c\r\n\r\nempty=\r\n');
  expect([...properties]).toEqual([
    ['a', 'b=c'],
    ['empty', ''],
  ]);
});

test('only accepts positive integers as numbers', () => {
  const properties = parseProperties('ok=720\nzero=0\nunit=2G\nempty=');
  expect(readPositiveInt(properties, 'ok')).toBe(720);
  for (const key of ['zero', 'unit', 'empty', 'missing']) {
    expect(readPositiveInt(properties, key)).toBeNull();
  }
});
