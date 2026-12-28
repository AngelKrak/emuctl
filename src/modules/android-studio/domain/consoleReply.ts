const GREETING = /^Android Console:[\s\S]*?^OK\r?\n/m;

/** Tells whether the emulator console finished its greeting. */
export function isConsoleReady(output: string): boolean {
  return GREETING.test(output);
}

/** Extracts the answer to `avd name`, or `null` if it is not complete yet. */
export function parseAvdName(output: string): string | null {
  const reply = output.replace(GREETING, '');
  return /^(.+?)\r?\nOK\r?\n/.exec(reply)?.[1] ?? null;
}
