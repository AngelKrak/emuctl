import {expect, test} from 'vitest';
import {explainExit} from './emulatorLog.js';

test('keeps only the errors, once each', () => {
  const log = `INFO         | Android emulator version 37.3.10
ERROR        | Running multiple emulators with the same AVD
ERROR        | Running multiple emulators with the same AVD
PANIC: Broken AVD system path`;
  expect(explainExit(log)).toBe(
    'Running multiple emulators with the same AVD\nBroken AVD system path',
  );
});

test('has an explanation when the log does not', () => {
  expect(explainExit('INFO | bye')).toContain('closed before');
});
