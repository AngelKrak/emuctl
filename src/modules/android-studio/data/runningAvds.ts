import {connect} from 'node:net';
import {isConsoleReady, parseAvdName} from '../domain/consoleReply.js';

const FIRST_CONSOLE_PORT = 5554;
const LAST_CONSOLE_PORT = 5682;
const TIMEOUT_MS = 1_000;

function askAvdName(port: number): Promise<string | null> {
  return new Promise(resolve => {
    const socket = connect({host: '127.0.0.1', port});
    let output = '';
    let asked = false;
    const finish = (name: string | null) => {
      socket.destroy();
      resolve(name);
    };

    socket.setEncoding('utf8');
    socket.setTimeout(TIMEOUT_MS, () => finish(null));
    socket.on('error', () => finish(null));
    socket.on('close', () => finish(null));
    socket.on('data', chunk => {
      output += chunk;
      if (!asked && isConsoleReady(output)) {
        asked = true;
        socket.write('avd name\n');
      }
      const name = asked ? parseAvdName(output) : null;
      if (name) {
        finish(name);
      }
    });
  });
}

/**
 * Finds the running AVDs and their adb serials.
 *
 * Every emulator listens on an even console port and tells its AVD name without
 * authentication, even while it boots, so this does not depend on adb.
 */
export async function findRunningAvds(): Promise<Map<string, string>> {
  const ports: number[] = [];
  for (let port = FIRST_CONSOLE_PORT; port <= LAST_CONSOLE_PORT; port += 2) {
    ports.push(port);
  }
  const names = await Promise.all(ports.map(askAvdName));

  const serials = new Map<string, string>();
  names.forEach((name, index) => {
    if (name) {
      serials.set(name, `emulator-${ports[index]}`);
    }
  });
  return serials;
}
