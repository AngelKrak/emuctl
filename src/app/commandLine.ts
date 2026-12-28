import {parseArgs} from 'node:util';

export type Command =
  | {name: 'help'}
  | {name: 'list'; json: boolean}
  | {name: 'invalid'; reason: string};

export const USAGE = `Usage: emuctl <command>

Commands:
  list [--json]  Show Android Studio, Genymotion and iOS devices

Options:
  -h, --help     Show this help`;

/** Interprets the arguments that follow the executable name. */
export function parseCommandLine(args: string[]): Command {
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
  } catch (error) {
    return {name: 'invalid', reason: (error as Error).message};
  }

  const {values, positionals} = parsed;
  const [command, ...extra] = positionals;
  if (values.help || (!command && !values.json)) {
    return {name: 'help'};
  }
  if (command !== 'list') {
    return {
      name: 'invalid',
      reason: command
        ? `Unknown command: ${command}`
        : '--json needs the list command',
    };
  }
  if (extra.length > 0) {
    return {name: 'invalid', reason: `Unexpected argument: ${extra[0]}`};
  }
  return {name: 'list', json: values.json};
}
