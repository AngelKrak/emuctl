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
  const host = {hostCores, coldBoot: false};
  expect(launchArguments('Pixel', parseProperties(config), host)).toEqual([
    '-avd',
    'Pixel',
    ...extra,
  ]);
});

test('puts the cold boot option before the QEMU ones', () => {
  const host = {hostCores: 4, coldBoot: true};
  expect(launchArguments('Pixel', new Map(), host)).toEqual([
    '-avd',
    'Pixel',
    '-no-snapshot-load',
    '-qemu',
    '-smp',
    '3',
  ]);
});
