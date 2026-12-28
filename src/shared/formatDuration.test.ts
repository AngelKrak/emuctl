import {expect, test} from 'vitest';
import {formatDuration} from './formatDuration.js';

test.each([
  [0, '0s'],
  [59_999, '59s'],
  [60_000, '1m 00s'],
  [184_000, '3m 04s'],
  [3_599_000, '59m 59s'],
  [3_947_000, '1h 05m'],
])('%i ms is %s', (milliseconds, text) => {
  expect(formatDuration(milliseconds)).toBe(text);
});
