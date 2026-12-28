import {expect, test} from 'vitest';
import {inputCommand, toTypeableText} from './inputCommand.js';

test('groups the keys and keeps the order around the text', () => {
  const actions = [
    {keyCode: 19},
    {keyCode: 19},
    {text: 'the wire'},
    {keyCode: 23},
  ];
  expect(inputCommand(actions)).toBe(
    "input keyevent 19 19; input text 'the%swire'; input keyevent 23",
  );
});

test('text cannot run commands on the device', () => {
  expect(inputCommand([{text: "it's; reboot $(id)"}])).toBe(
    `input text 'it'\\''s;%sreboot%s$(id)'`,
  );
});

test('removes what Android cannot type', () => {
  expect(toTypeableText('Canción ñandú 🎬')).toBe('Cancion nandu ');
});
