import {expect, test} from 'vitest';
import {pollDelay} from './pollDelay.js';

test.each([
  [20, 3_000],
  [800, 16_000],
  [30_000, 60_000],
])('after a read of %i ms it waits %i ms', (readMs, delay) => {
  expect(pollDelay(readMs)).toBe(delay);
});
