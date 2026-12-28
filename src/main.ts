#!/usr/bin/env node
import './shared/productionMode.js';
import {parseCommandLine} from './app/commandLine.js';
import {listCommand} from './app/listCommand.js';
import {openInterface} from './app/openInterface.js';
import {startCommand, stopCommand} from './app/powerCommands.js';
import {loadLanguage, messages} from './shared/i18n/index.js';

const USAGE_ERROR = 2;

await loadLanguage();
const {cli} = messages();
const command = parseCommandLine(process.argv.slice(2));
switch (command.name) {
  case 'interface':
    if (!process.stdin.isTTY || !process.stdout.isTTY) {
      console.error(`${cli.needsTerminal}\n\n${cli.usage}`);
      process.exitCode = USAGE_ERROR;
      break;
    }
    await openInterface();
    // Devices keep starting on their own, so do not wait for them.
    process.exit();
    break;
  case 'help':
    console.log(cli.usage);
    break;
  case 'list':
    process.exitCode = await listCommand({json: command.json});
    break;
  case 'start':
    process.exitCode = await startCommand(command.device, command.mode);
    break;
  case 'stop':
    process.exitCode = await stopCommand(command.device);
    break;
  case 'invalid':
    console.error(`${command.reason}\n\n${cli.usage}`);
    process.exitCode = USAGE_ERROR;
    break;
}
