import {expect, test} from 'vitest';
import {newAvdChanges, toAvdId} from './newAvd.js';

test.each([
  ['Pixel 9 Pro', 'Pixel_9_Pro'],
  ['Televisión (4K)', 'Television_4K'],
  ['--force', 'force'],
  ['../../x', 'x'],
  ['日本', 'Device'],
])('the id of "%s" is %s', (name, id) => {
  expect(toAvdId(name)).toBe(id);
});

test('a new device is fast but keeps the screen of its model', () => {
  const config = new Map([
    ['hw.lcd.width', '1080'],
    ['hw.lcd.height', '2400'],
    ['hw.lcd.density', '420'],
  ]);
  const host = {cores: 4, memoryMb: 16_384};
  expect(
    newAvdChanges(config, {id: 'Mi_movil', name: 'Mi móvil', host}),
  ).toEqual({
    AvdId: 'Mi_movil',
    'avd.ini.displayname': 'Mi móvil',
    'hw.keyboard': 'yes',
    'hw.ramSize': '4096',
    'hw.cpu.ncore': '3',
    'hw.gpu.enabled': 'yes',
    'hw.gpu.mode': 'host',
  });
});
