import {expect, test} from 'vitest';
import {parseInstances, toDevice} from './instance.js';

const LISTING = JSON.stringify({
  exit_code: 0,
  instances: [
    {
      adb_serial: '127.0.0.1:6554',
      name: 'Google Pixel 9',
      recipe: {osimage: {android_version: '15.0.0', api_version: '35'}},
      state: 'off',
      uuid: 'uuid-1',
    },
  ],
});

const [instance] = parseInstances(LISTING);

test('hides the placeholder serial of a stopped device', () => {
  expect(toDevice(instance!, null)).toEqual({
    provider: 'genymotion',
    id: 'uuid-1',
    name: 'Google Pixel 9',
    state: 'off',
    system: 'Android 15',
    apiLevel: '35',
    flavor: null,
    isAndroidTv: false,
    screen: null,
    serial: null,
    cores: null,
    pageSizeKb: null,
  });
});

test('adds what a running device reports', () => {
  const resolution = {width: 720, height: 1616};
  const info = {
    booted: true,
    cores: 4,
    pageSizeKb: 4,
    resolution,
    google: null,
  };
  expect(toDevice({...instance!, state: 'on'}, info)).toMatchObject({
    state: 'on',
    serial: '127.0.0.1:6554',
    screen: {...resolution, density: null},
    cores: 4,
    pageSizeKb: 4,
  });
});

test('is starting until Android finishes booting', () => {
  const info = {
    booted: false,
    cores: 4,
    pageSizeKb: 4,
    resolution: null,
    google: null,
  };
  expect(toDevice({...instance!, state: 'on'}, info).state).toBe('starting');
});

test('keeps the minor version when it is not zero', () => {
  const recipe = {osimage: {android_version: '8.1.0'}};
  expect(toDevice({...instance!, recipe}, null).system).toBe('Android 8.1');
});

test.each([
  [{playStore: true, playServices: true}, 'play-store'],
  [{playStore: false, playServices: true}, 'google-apis'],
  [{playStore: false, playServices: false}, 'open-source'],
])('with %o it is %s', (google, flavor) => {
  const info = {
    booted: true,
    cores: 4,
    pageSizeKb: 4,
    resolution: null,
    google,
  };
  expect(toDevice({...instance!, state: 'on'}, info).flavor).toBe(flavor);
});
