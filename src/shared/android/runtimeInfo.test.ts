import {expect, test} from 'vitest';
import {parseRuntimeInfo} from './runtimeInfo.js';

test('reads a booted device', () => {
  const output =
    'boot=1\ncores=3\npage=16384\nsize=Override size: 720x1616\n' +
    'packages=package:com.google.android.gms package:android \n';
  expect(parseRuntimeInfo(output)).toEqual({
    booted: true,
    cores: 3,
    pageSizeKb: 16,
    resolution: {width: 720, height: 1616},
    google: {playStore: false, playServices: true},
  });
});

test('reads a device that is still booting', () => {
  expect(parseRuntimeInfo('boot=\ncores=1\npage=\nsize=\n')).toEqual({
    booted: false,
    cores: 1,
    pageSizeKb: null,
    resolution: null,
    google: null,
  });
});
