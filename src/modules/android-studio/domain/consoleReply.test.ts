import {expect, test} from 'vitest';
import {isConsoleReady, parseAvdName} from './consoleReply.js';

const GREETING =
  'Android Console: Authentication required\r\n' +
  "Android Console: type 'auth <auth_token>' to authenticate\r\n" +
  "Android Console: you can find your <auth_token> in \r\n'/home/me/token'\r\n" +
  'OK\r\n';

test('waits for the whole greeting', () => {
  expect(isConsoleReady(GREETING.slice(0, -4))).toBe(false);
  expect(isConsoleReady(GREETING)).toBe(true);
});

test('ignores other services on the same port', () => {
  expect(isConsoleReady('SSH-2.0-OpenSSH\r\nOK\r\n')).toBe(false);
});

test('reads the AVD name once it is complete', () => {
  expect(parseAvdName(GREETING)).toBeNull();
  expect(parseAvdName(`${GREETING}Pixel_10`)).toBeNull();
  expect(parseAvdName(`${GREETING}Pixel_10_Pro_XL\r\nOK\r\n`)).toBe(
    'Pixel_10_Pro_XL',
  );
});
