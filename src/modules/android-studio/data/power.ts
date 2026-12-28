import {formatDuration} from '../../../shared/formatDuration.js';
import {messages} from '../../../shared/i18n/index.js';
import {spawn} from 'node:child_process';
import {open, readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as sleep} from 'node:timers/promises';
import {readRuntimeInfo} from '../../../shared/android/runtimeInfo.js';
import {runCommand} from '../../../shared/runCommand.js';
import {explainExit} from '../domain/emulatorLog.js';
import {findRunningAvds} from './runningAvds.js';

const BOOT_TIMEOUT_MS = 600_000;
const STOP_TIMEOUT_MS = 120_000;
const POLL_INTERVAL_MS = 1_000;

function adbPath(sdk: string): string {
  return join(sdk, 'platform-tools', 'adb');
}

/** Launches the emulator so that it outlives this process. */
async function launch(sdk: string, args: string[], logPath: string) {
  const log = await open(logPath, 'w');
  try {
    const child = spawn(join(sdk, 'emulator', 'emulator'), args, {
      detached: true,
      stdio: ['ignore', log.fd, log.fd],
    });
    await new Promise((resolve, reject) => {
      child.once('spawn', resolve);
      child.once('error', reject);
    });
    child.unref();
    return child;
  } finally {
    await log.close();
  }
}

/**
 * Starts an AVD and waits until Android finishes booting.
 *
 * @throws If the emulator closes or takes too long. In the second case it is left
 * running, since it may still finish.
 */
export async function startAvd(
  sdk: string,
  id: string,
  args: string[],
): Promise<void> {
  const logPath = join(tmpdir(), `emuctl-${id}.log`);
  const emulator = await launch(sdk, args, logPath);
  const deadline = Date.now() + BOOT_TIMEOUT_MS;
  let adbStarted = false;

  while (Date.now() < deadline) {
    if (emulator.exitCode !== null || emulator.signalCode !== null) {
      throw new Error(explainExit(await readFile(logPath, 'utf8')));
    }
    const serial = (await findRunningAvds()).get(id);
    const booted = serial ? (await readRuntimeInfo(serial)).booted : false;
    if (booted) {
      return;
    }
    if (booted === null && !adbStarted) {
      adbStarted = true;
      await runCommand(adbPath(sdk), ['start-server']);
    }
    await sleep(POLL_INTERVAL_MS);
  }
  throw new Error(
    messages().errors.stillBooting(formatDuration(BOOT_TIMEOUT_MS), logPath),
  );
}

/** Reads the process id that a running emulator leaves in its lock file. */
async function readEmulatorPid(directory: string): Promise<number | null> {
  try {
    const lock = join(directory, 'hardware-qemu.ini.lock');
    return Number.parseInt(await readFile(lock, 'utf8'), 10) || null;
  } catch {
    return null;
  }
}

function isAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

/** Tells whether an AVD is in use, also while it closes and saves its state. */
export async function isInUse(id: string, directory: string): Promise<boolean> {
  const pid = await readEmulatorPid(directory);
  return (pid !== null && isAlive(pid)) || (await findRunningAvds()).has(id);
}

/**
 * Asks an emulator to close and waits until it does. Its console goes away
 * first, but the AVD cannot start again until the process saves its state.
 */
export async function stopAvd(
  sdk: string,
  {id, directory, serial}: {id: string; directory: string; serial: string},
): Promise<void> {
  const pid = await readEmulatorPid(directory);
  await runCommand(adbPath(sdk), ['-s', serial, 'emu', 'kill']);

  const deadline = Date.now() + STOP_TIMEOUT_MS;
  while ((pid && isAlive(pid)) || (await findRunningAvds()).has(id)) {
    if (Date.now() > deadline) {
      throw new Error(messages().errors.stillClosing(serial));
    }
    await sleep(POLL_INTERVAL_MS);
  }
}
