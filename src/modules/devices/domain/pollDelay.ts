const MIN_DELAY_MS = 3_000;
const MAX_DELAY_MS = 60_000;
const REST_PER_WORK = 20;

/**
 * How long to wait before reading a provider again. It rests in proportion to
 * what the last read took, so slow providers and busy computers are asked less.
 */
export function pollDelay(readMs: number): number {
  return Math.min(MAX_DELAY_MS, Math.max(MIN_DELAY_MS, readMs * REST_PER_WORK));
}
