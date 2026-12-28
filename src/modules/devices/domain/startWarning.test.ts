import {expect, test} from 'vitest';
import {startWarning} from './startWarning.js';

test.each([
  [0, 4, 2, null],
  [1, 4, 2, 'too-many-devices'],
  [1, 8, 2, null],
  [2, 8, 2, 'too-many-devices'],
  [0, 2, 1, null],
  [0, 4, 40, 'busy'],
])(
  '%i running, %i cores, %i waiting: %s',
  (running, cores, waitingProcesses, warning) => {
    expect(startWarning(running, {cores, waitingProcesses})).toBe(warning);
  },
);
