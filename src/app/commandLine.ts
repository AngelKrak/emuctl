import {messages} from '../shared/i18n/index.js';
import {parseArgs} from 'node:util';

export type Command =
  | {name: 'interface'}
  | {name: 'help'}
  | {name: 'list'; json: boolean}
  | {name: 'start' | 'stop'; device: string}
  | {name: 'invalid'; reason: string};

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
      },
    });
  } catch {
    const known = ['--help', '-h', '--json'];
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
  if (!command && !values.json) {
    return {name: 'interface'};
  }
  if (command === 'start' || command === 'stop') {
    // Joined so that names with spaces also work without quotes.
    const device = extra.join(' ');
    if (values.json) {
      return {name: 'invalid', reason: text.jsonOnlyWithList};
    }
    return device
      ? {name: command, device}
      : {name: 'invalid', reason: text.whichDevice(command)};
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
