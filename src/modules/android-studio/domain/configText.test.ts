import {expect, test} from 'vitest';
import {updateConfigText} from './configText.js';

test('replaces values in place and adds the missing ones', () => {
  const text = 'AvdId=Pixel\nhw.ramSize = 2048\nhw.sdCard=yes\n';
  expect(
    updateConfigText(text, {'hw.ramSize': '4096', 'hw.gpu.mode': 'host'}),
  ).toBe('AvdId=Pixel\nhw.ramSize=4096\nhw.sdCard=yes\nhw.gpu.mode=host\n');
});

test('does not confuse keys that start the same', () => {
  const text = 'hw.lcd.width=1\nhw.lcd.width.extra=2\n';
  expect(updateConfigText(text, {'hw.lcd.width': '3'})).toBe(
    'hw.lcd.width=3\nhw.lcd.width.extra=2\n',
  );
});
