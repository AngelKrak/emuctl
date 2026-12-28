import type {StartMode} from '../../devices/index.js';
import {readPositiveInt, type Properties} from '../../../shared/properties.js';

const MODE_OPTIONS: Record<StartMode, string[]> = {
  normal: [],
  cold: ['-no-snapshot-load'],
  silent: ['-no-audio'],
  headless: ['-no-window', '-no-audio'],
};

/** Below this, the emulator uses one core whatever its settings say. */
const MIN_CORES_FOR_CONFIG = 6;

/**
 * Builds the emulator arguments. On small computers it hands the configured
 * cores straight to QEMU, always leaving one for the system.
 */
export function launchArguments(
  id: string,
  config: Properties,
  {
    hostCores,
    mode,
    snapshotStale,
  }: {hostCores: number; mode: StartMode; snapshotStale: boolean},
): string[] {
  const args = ['-avd', id, ...MODE_OPTIONS[mode]];
  if (snapshotStale && mode !== 'cold') {
    args.push(...MODE_OPTIONS.cold);
  }
  if (hostCores >= MIN_CORES_FOR_CONFIG) {
    return args;
  }
  const available = hostCores - 1;
  const cores = Math.min(
    readPositiveInt(config, 'hw.cpu.ncore') ?? available,
    available,
  );
  return cores > 1 ? [...args, '-qemu', '-smp', String(cores)] : args;
}
