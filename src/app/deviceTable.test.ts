import {expect, test} from 'vitest';
import type {Device} from '../modules/devices/index.js';
import {formatDeviceTable} from './deviceTable.js';

const pixel: Device = {
  provider: 'android-studio',
  id: 'Pixel_10',
  name: 'Pixel 10',
  state: 'on',
  system: 'Android 17',
  apiLevel: '37.0',
  flavor: 'play-store',
  isAndroidTv: false,
  screen: {width: 720, height: 1616, density: 280},
  serial: 'emulator-5580',
  cores: 3,
  pageSizeKb: 16,
};

test('aligns the columns and marks unknown values', () => {
  const unknown: Device = {
    ...pixel,
    name: 'X',
    state: 'off',
    system: null,
    apiLevel: null,
    flavor: null,
    screen: null,
    serial: null,
    cores: null,
    pageSizeKb: null,
  };
  const labels = new Map([['android-studio', 'Android Studio'] as const]);
  expect(formatDeviceTable([pixel, unknown], labels).split('\n')).toEqual([
    'NAME      STATE  SYSTEM                 GOOGLE      SCREEN         PAGES  CORES  SERIAL         PROVIDER',
    'Pixel 10  on     Android 17 (API 37.0)  Play Store  720x1616 @280  16 KB  3      emulator-5580  Android Studio',
    'X         off    -                      -           -              -      -      -              Android Studio',
  ]);
});
