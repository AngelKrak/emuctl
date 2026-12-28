import {connect} from 'node:net';

const DEFAULT_ADB_PORT = 5037;
const TIMEOUT_MS = 5_000;
const STATUS_LENGTH = 4;

/** The adb server is running but could not reach the device. */
export class DeviceUnreachableError extends Error {}

/** Nothing is listening on the adb server port. */
export class AdbServerNotRunningError extends Error {}

function encodeRequest(payload: string): string {
  const length = Buffer.byteLength(payload).toString(16).padStart(4, '0');
  return length + payload;
}

/**
 * Runs a shell command on a device through the adb server that is already up.
 *
 * It speaks the server protocol instead of running `adb` because the executable
 * restarts the server when versions differ, which drops everybody's devices.
 *
 * @throws {AdbServerNotRunningError} If there is no adb server.
 * @throws {DeviceUnreachableError} If the device is offline or does not answer.
 */
export function adbShell(
  serial: string,
  command: string,
  port = Number(process.env.ANDROID_ADB_SERVER_PORT) || DEFAULT_ADB_PORT,
): Promise<string> {
  const requests = [`host:transport:${serial}`, `shell:${command}`];

  return new Promise((resolve, reject) => {
    const socket = connect({host: '127.0.0.1', port});
    let received = Buffer.alloc(0);
    let acknowledged = 0;

    const fail = (error: Error) => {
      socket.destroy();
      reject(error);
    };
    const sendNextRequest = () => {
      const request = requests[acknowledged];
      if (request) {
        socket.write(encodeRequest(request));
      }
    };

    socket.setTimeout(TIMEOUT_MS, () =>
      fail(new DeviceUnreachableError(`${serial} did not answer in time`)),
    );
    socket.on('connect', sendNextRequest);
    socket.on('error', (error: NodeJS.ErrnoException) =>
      fail(
        error.code === 'ECONNREFUSED'
          ? new AdbServerNotRunningError('The adb server is not running')
          : new DeviceUnreachableError(error.message),
      ),
    );
    socket.on('data', chunk => {
      received = Buffer.concat([received, chunk]);
      while (
        acknowledged < requests.length &&
        received.length >= STATUS_LENGTH
      ) {
        if (received.toString('latin1', 0, STATUS_LENGTH) !== 'OKAY') {
          fail(new DeviceUnreachableError(`adb cannot reach ${serial}`));
          return;
        }
        received = received.subarray(STATUS_LENGTH);
        acknowledged += 1;
        sendNextRequest();
      }
    });
    socket.on('close', () => {
      if (acknowledged === requests.length) {
        resolve(received.toString('utf8'));
      } else {
        reject(new DeviceUnreachableError(`adb closed on ${serial}`));
      }
    });
  });
}
