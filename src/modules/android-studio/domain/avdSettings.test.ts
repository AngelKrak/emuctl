import {expect, test} from 'vitest';
import {parseProperties} from '../../../shared/properties.js';
import {
  buildSettingsForm,
  hasAutomaticGraphics,
  toConfigChanges,
} from './avdSettings.js';

const HOST = {cores: 4, memoryMb: 16_384};
const PHONE = `hw.lcd.width=1344
hw.lcd.height=2992
hw.lcd.density=480
hw.ramSize=2G
hw.cpu.ncore=8
hw.gpu.mode=auto
hw.camera.back=virtualscene
hw.camera.front=none`;

const build = (config: string) =>
  buildSettingsForm(parseProperties(config), HOST);

test('starts from the values of the AVD, within what the computer allows', () => {
  const values = build(PHONE).settings.map(({key, value}) => [key, value]);
  expect(Object.fromEntries(values)).toEqual({
    screen: '1344x2992@480',
    memory: '2048',
    cores: '3',
    graphics: 'auto',
    cameras: 'on',
    microphone: 'on',
  });
});

test('the current value and the light profile are always among the options', () => {
  const {settings, lightProfile} = build(`${PHONE}\nhw.gpu.mode=swangle`);
  for (const {key, value, options} of settings) {
    const available = options.map(option => option.value);
    expect(available).toContain(value);
    expect(available).toContain(lightProfile[key]);
  }
});

test('the light screen keeps the shape and the density ratio', () => {
  expect(build(PHONE).lightProfile.screen).toBe('720x1602@257');
});

test('a foldable keeps its screen', () => {
  const {settings, lightProfile} = build(`${PHONE}\nhw.sensor.hinge=yes`);
  expect(settings.map(({key}) => key)).not.toContain('screen');
  expect(lightProfile).not.toHaveProperty('screen');
});

test.each([
  ['hw.gpu.mode=auto', true],
  ['', true],
  ['hw.gpu.mode=host', false],
  ['hw.gpu.mode=software', false],
])('automatic graphics with "%s": %s', (config, automatic) => {
  expect(hasAutomaticGraphics(parseProperties(config))).toBe(automatic);
});

test('writes only what changed', () => {
  expect(toConfigChanges({memory: '4096', cameras: 'off'})).toEqual({
    'hw.ramSize': '4096',
    'hw.camera.back': 'none',
    'hw.camera.front': 'none',
  });
});

test('a new screen removes the device frame', () => {
  expect(toConfigChanges({screen: '720x1602@257'})).toMatchObject({
    'hw.lcd.width': '720',
    'hw.lcd.height': '1602',
    'hw.lcd.density': '257',
    'skin.name': '720x1602',
    'skin.path': '_no_skin',
  });
});
