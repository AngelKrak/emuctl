import type {Key} from 'ink';

/** Android key code that each button of the remote sends. */
export const KEY_CODES = {
  power: 26,
  up: 19,
  down: 20,
  left: 21,
  right: 22,
  ok: 23,
  back: 4,
  home: 3,
  playPause: 85,
  volumeDown: 25,
  mute: 164,
  volumeUp: 24,
} as const;

export type RemoteButton = keyof typeof KEY_CODES;

const SHORTCUTS: Partial<Record<string, RemoteButton>> = {
  p: 'power',
  h: 'home',
  ' ': 'playPause',
  '-': 'volumeDown',
  '+': 'volumeUp',
  '=': 'volumeUp', // The + key without Shift on US keyboards.
  m: 'mute',
};

/** Finds the button that a key of the computer presses. */
export function buttonForKey(
  input: string,
  key: Partial<Key>,
): RemoteButton | null {
  if (key.upArrow) return 'up';
  if (key.downArrow) return 'down';
  if (key.leftArrow) return 'left';
  if (key.rightArrow) return 'right';
  if (key.return) return 'ok';
  if (key.backspace || key.delete) return 'back';
  return SHORTCUTS[input] ?? null;
}
