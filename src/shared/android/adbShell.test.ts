import {createServer, type AddressInfo, type Server} from 'node:net';
import {afterEach, expect, test} from 'vitest';
import {
  adbShell,
  AdbServerNotRunningError,
  DeviceUnreachableError,
} from './adbShell.js';

let server: Server | undefined;

afterEach(() => {
  server?.close();
});

/** Starts a fake adb server that gives one reply per request. */
async function startServer(replies: string[], requests: string[] = []) {
  server = createServer(socket => {
    socket.on('data', request => {
      requests.push(request.toString());
      const reply = replies[requests.length - 1] ?? '';
      if (requests.length === replies.length) {
        socket.end(reply);
      } else {
        socket.write(reply);
      }
    });
  });
  await new Promise<void>(resolve => server!.listen(0, '127.0.0.1', resolve));
  return (server.address() as AddressInfo).port;
}

test('selects the device and returns the command output', async () => {
  const requests: string[] = [];
  const port = await startServer(['OKAY', 'OKAY3\n'], requests);
  expect(await adbShell('emulator-5580', 'nproc', port)).toBe('3\n');
  expect(requests).toEqual([
    '001chost:transport:emulator-5580',
    '000bshell:nproc',
  ]);
});

test('fails when the device is offline', async () => {
  const port = await startServer(['FAIL000edevice offline']);
  await expect(adbShell('emulator-5580', 'nproc', port)).rejects.toThrow(
    DeviceUnreachableError,
  );
});

test('tells apart a server that is not running', async () => {
  const port = await startServer([]);
  await new Promise(resolve => server!.close(resolve));
  await expect(adbShell('emulator-5580', 'nproc', port)).rejects.toThrow(
    AdbServerNotRunningError,
  );
});
