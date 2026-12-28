import {expect, test} from 'vitest';
import {buttonForKey} from './remoteButton.js';

test.each([
  ['', {upArrow: true}, 'up'],
  ['', {return: true}, 'ok'],
  ['', {delete: true}, 'back'],
  [' ', {}, 'playPause'],
  ['=', {}, 'volumeUp'],
  ['x', {}, null],
])('"%s" with %o presses %s', (input, key, button) => {
  expect(buttonForKey(input, key)).toBe(button);
});
