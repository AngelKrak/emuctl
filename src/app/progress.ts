import {formatDuration} from '../shared/formatDuration.js';

const REFRESH_MS = 1_000;

/**
 * Shows `label` with the elapsed time while `task` runs. Without a terminal
 * it prints the label once.
 *
 * @returns How long the task took.
 */
export async function withProgress(
  label: string,
  task: Promise<void>,
): Promise<string> {
  const startedAt = Date.now();
  const elapsed = () => formatDuration(Date.now() - startedAt);
  const {stderr} = process;
  if (!stderr.isTTY) {
    stderr.write(`${label}...\n`);
    await task;
    return elapsed();
  }

  const draw = () => {
    stderr.cursorTo(0);
    stderr.write(`${label}... ${elapsed()}`);
    stderr.clearLine(1);
  };
  draw();
  const timer = setInterval(draw, REFRESH_MS);
  try {
    await task;
    return elapsed();
  } finally {
    clearInterval(timer);
    stderr.cursorTo(0);
    stderr.clearLine(0);
  }
}
