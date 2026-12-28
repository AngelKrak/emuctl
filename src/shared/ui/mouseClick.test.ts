import {expect, test} from 'vitest';
import {parseMouseClicks} from './mouseClick.js';

test.each([
  ['press and release', '\u001B[<0;12;5M\u001B[<0;12;5m', [{x: 11, y: 4}]],
  ['right button', '\u001B[<2;12;5M', []],
  ['wheel', '\u001B[<64;12;5M', []],
  ['a letter', 'h', []],
])('%s', (_, input, clicks) => {
  expect(parseMouseClicks(input)).toEqual(clicks);
});
