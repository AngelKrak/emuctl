import {expect, test} from 'vitest';
import {parseCommandLine} from './commandLine.js';

test.each([
  [[], {name: 'help'}],
  [['--help'], {name: 'help'}],
  [['list', '-h'], {name: 'help'}],
  [['list'], {name: 'list', json: false}],
  [['list', '--json'], {name: 'list', json: true}],
])('%j', (args, command) => {
  expect(parseCommandLine(args)).toEqual(command);
});

test.each([
  [['lst'], 'Unknown command: lst'],
  [['--json'], '--json needs the list command'],
  [['list', 'all'], 'Unexpected argument: all'],
  [['list', '--jsn'], '--jsn'],
])('rejects %j', (args, reason) => {
  expect(parseCommandLine(args)).toEqual({
    name: 'invalid',
    reason: expect.stringContaining(reason),
  });
});
