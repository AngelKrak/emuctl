import {expect, test} from 'vitest';
import {parseProperties} from '../../../shared/properties.js';
import {toDevice} from './avdDevice.js';

const avd = {
  id: 'Pixel_10',
  config: parseProperties(`avd.ini.displayname=Pixel 10
hw.cpu.ncore=4
hw.lcd.density=280
hw.lcd.height=1616
hw.lcd.width=720
image.sysdir.1=system-images/android-37.0/google_apis_ps16k/x86_64/
tag.ids=google_apis,page_size_16kb`),
  imageProperties: parseProperties('ro.build.version.release=17'),
  running: null,
};

const info = {
  booted: true,
  cores: 1,
  pageSizeKb: 16,
  resolution: null,
  google: null,
};

test('describes a stopped AVD from its files', () => {
  expect(toDevice(avd)).toEqual({
    provider: 'android-studio',
    id: 'Pixel_10',
    name: 'Pixel 10',
    state: 'off',
    system: 'Android 17',
    apiLevel: '37.0',
    flavor: 'google-apis',
    isAndroidTv: false,
    screen: {width: 720, height: 1616, density: 280},
    serial: null,
    cores: null,
    pageSizeKb: 16,
  });
});

test('reports the real cores of a running AVD, not the configured ones', () => {
  const running = {serial: 'emulator-5580', info};
  expect(toDevice({...avd, running})).toMatchObject({
    state: 'on',
    serial: 'emulator-5580',
    cores: 1,
  });
});

test.each([
  [false, 'starting'],
  [null, 'on'],
])('with booted=%s the state is %s', (booted, state) => {
  const running = {serial: 'emulator-5554', info: {...info, booted}};
  expect(toDevice({...avd, running}).state).toBe(state);
});

test.each([
  ['android-tv', true],
  ['google-tv,google_apis,page_size_16kb', true],
  ['google_apis,page_size_16kb', false],
])('with the tags %s, being a television is %s', (tags, isAndroidTv) => {
  const config = new Map([['tag.ids', tags]]);
  expect(toDevice({...avd, config})).toMatchObject({isAndroidTv});
});

test('still lists an AVD whose files are missing', () => {
  const empty = {config: new Map(), imageProperties: new Map(), running: null};
  expect(toDevice({id: 'Broken', ...empty})).toMatchObject({
    name: 'Broken',
    system: null,
    apiLevel: null,
    screen: null,
    pageSizeKb: null,
  });
});
