import {expect, test} from 'vitest';
import {parseCommandLine} from './commandLine.js';

test.each([
  [[], {name: 'interface'}],
  [['--help'], {name: 'help'}],
  [['list', '-h'], {name: 'help'}],
  [['list'], {name: 'list', json: false}],
  [['start', 'Pixel_10'], {name: 'start', device: 'Pixel_10'}],
  [['stop', 'Google', 'Pixel', '9'], {name: 'stop', device: 'Google Pixel 9'}],
  [['list', '--json'], {name: 'list', json: true}],
])('%j', (args, command) => {
  expect(parseCommandLine(args)).toEqual(command);
});

test.each([
  [['lst'], 'Unknown command: lst'],
  [['--json'], '--json only works with list'],
  [['start'], 'Which device?'],
  [['stop', 'x', '--json'], '--json only works with list'],
  [['list', 'all'], 'Unexpected argument: all'],
  [['list', '--jsn'], '--jsn'],
])('rejects %j', (args, reason) => {
  expect(parseCommandLine(args)).toEqual({
    name: 'invalid',
    reason: expect.stringContaining(reason),
  });
});
