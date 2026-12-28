import {expect, test} from 'vitest';
import {parseProperties} from '../../../shared/properties.js';
import {launchArguments} from './launchArguments.js';

test.each([
  ['hw.cpu.ncore=2', 4, ['-qemu', '-smp', '2']],
  ['hw.cpu.ncore=8', 4, ['-qemu', '-smp', '3']],
  ['', 4, ['-qemu', '-smp', '3']],
  ['hw.cpu.ncore=2', 2, []],
  ['hw.cpu.ncore=4', 6, []],
])('%s on a computer with %i cores', (config, hostCores, extra) => {
  const host = {hostCores, mode: 'normal', snapshotStale: false} as const;
  expect(launchArguments('Pixel', parseProperties(config), host)).toEqual([
    '-avd',
    'Pixel',
    ...extra,
  ]);
});

test.each([
  ['normal', true, ['-no-snapshot-load']],
  ['cold', false, ['-no-snapshot-load']],
  ['cold', true, ['-no-snapshot-load']],
  ['silent', false, ['-no-audio']],
  ['headless', true, ['-no-window', '-no-audio', '-no-snapshot-load']],
] as const)('%s with stale=%s', (mode, snapshotStale, options) => {
  const host = {hostCores: 4, mode, snapshotStale};
  // QEMU takes everything that follows its option.
  expect(launchArguments('Pixel', new Map(), host)).toEqual([
    '-avd',
    'Pixel',
    ...options,
    '-qemu',
    '-smp',
    '3',
  ]);
});
