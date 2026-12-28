import type {StartMode} from '../modules/devices/index.js';
import {messages} from '../shared/i18n/index.js';
import {parseArgs} from 'node:util';

export type Command =
  | {name: 'interface'}
  | {name: 'help'}
  | {name: 'list'; json: boolean}
  | {name: 'start'; device: string; mode: StartMode}
  | {name: 'stop'; device: string}
  | {name: 'invalid'; reason: string};

const MODE_OPTIONS = ['cold', 'silent', 'headless'] as const;

/** Interprets the arguments that follow the executable name. */
export function parseCommandLine(args: string[]): Command {
  const text = messages().cli;
  let parsed;
  try {
    parsed = parseArgs({
      args,
      allowPositionals: true,
      options: {
        help: {type: 'boolean', short: 'h', default: false},
        json: {type: 'boolean', default: false},
        cold: {type: 'boolean', default: false},
        silent: {type: 'boolean', default: false},
        headless: {type: 'boolean', default: false},
      },
    });
  } catch {
    const modes = MODE_OPTIONS.map(mode => `--${mode}`);
    const known = ['--help', '-h', '--json', ...modes];
    const option = args.find(
      arg => arg.startsWith('-') && !known.includes(arg),
    );
    return {name: 'invalid', reason: text.invalidOption(option ?? '')};
  }

  const {values, positionals} = parsed;
  const [command, ...extra] = positionals;
  if (values.help) {
    return {name: 'help'};
  }
  const modes = MODE_OPTIONS.filter(mode => values[mode]);
  if (modes[0] && command !== 'start') {
    return {name: 'invalid', reason: text.modeOnlyWithStart(`--${modes[0]}`)};
  }
  if (modes.length > 1) {
    return {name: 'invalid', reason: text.oneModeOnly};
  }
  if (!command && !values.json) {
    return {name: 'interface'};
  }
  if (command === 'start' || command === 'stop') {
    // Joined so that names with spaces also work without quotes.
    const device = extra.join(' ');
    if (values.json) {
      return {name: 'invalid', reason: text.jsonOnlyWithList};
    }
    if (!device) {
      return {name: 'invalid', reason: text.whichDevice(command)};
    }
    return command === 'start'
      ? {name: command, device, mode: modes[0] ?? 'normal'}
      : {name: command, device};
  }
  if (command !== 'list') {
    return {
      name: 'invalid',
      reason: command ? text.unknownCommand(command) : text.jsonOnlyWithList,
    };
  }
  if (extra.length > 0) {
    return {name: 'invalid', reason: text.unexpectedArgument(extra[0]!)};
  }
  return {name: 'list', json: values.json};
}
