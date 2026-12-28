import {formatDuration} from './formatDuration.js';
import {messages} from './i18n/index.js';
import {spawn} from 'node:child_process';

const DEFAULT_TIMEOUT_MS = 30_000;

/** Thrown when a command cannot start, times out or exits with an error. */
export class CommandError extends Error {
  constructor(
    message: string,
    readonly exitCode: number | null,
    readonly stdout: string,
  ) {
    super(message);
    this.name = 'CommandError';
  }
}

/**
 * Runs an executable without a shell and resolves with its standard output.
 *
 * @throws {CommandError} If it cannot start, times out or exits with an error.
 */
export function runCommand(
  executable: string,
  args: string[],
  timeoutMs = DEFAULT_TIMEOUT_MS,
  env = process.env,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(executable, args, {
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: timeoutMs,
      env,
    });
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8').on('data', chunk => (stdout += chunk));
    child.stderr.setEncoding('utf8').on('data', chunk => (stderr += chunk));

    child.on('error', error =>
      reject(new CommandError(error.message, null, stdout)),
    );
    child.on('close', (exitCode, signal) => {
      if (exitCode === 0) {
        resolve(stdout);
        return;
      }
      const {exited, timedOut, killed} = messages().errors;
      let reason = exited(executable, exitCode);
      if (child.killed) {
        reason = timedOut(executable, formatDuration(timeoutMs));
      } else if (signal) {
        reason = killed(executable, signal);
      }
      const detail = stderr.trim();
      reject(
        new CommandError(
          detail ? `${reason}: ${detail}` : reason,
          exitCode,
          stdout,
        ),
      );
    });
  });
}
