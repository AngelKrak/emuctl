#!/usr/bin/env node
import {parseCommandLine, USAGE} from './app/commandLine.js';
import {listCommand} from './app/listCommand.js';

const USAGE_ERROR = 2;

const command = parseCommandLine(process.argv.slice(2));
switch (command.name) {
  case 'help':
    console.log(USAGE);
    break;
  case 'list':
    process.exitCode = await listCommand({json: command.json});
    break;
  case 'invalid':
    console.error(`${command.reason}\n\n${USAGE}`);
    process.exitCode = USAGE_ERROR;
    break;
}
