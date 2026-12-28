import {parseProperties, readPositiveInt} from '../properties.js';
import {
  adbShell,
  AdbServerNotRunningError,
  DeviceUnreachableError,
} from './adbShell.js';

const PROBE_COMMAND = [
  'echo "boot=$(getprop sys.boot_completed)"',
  'echo "cores=$(nproc)"',
  'echo "page=$(getconf PAGE_SIZE)"',
  // The last line is the override when there is one, else the physical size.
  'echo "size=$(wm size 2>/dev/null | tail -n 1)"',
].join('; ');

/** What a running Android device reports about itself. */
export type RuntimeInfo = {
  /** `null` when there is no adb server to ask. */
  booted: boolean | null;
  cores: number | null;
  pageSizeKb: number | null;
  resolution: {width: number; height: number} | null;
};

export function parseRuntimeInfo(output: string): RuntimeInfo {
  const properties = parseProperties(output);
  const pageSize = readPositiveInt(properties, 'page');
  const size = /(\d+)x(\d+)/.exec(properties.get('size') ?? '');
  return {
    booted: properties.get('boot') === '1',
    cores: readPositiveInt(properties, 'cores'),
    pageSizeKb: pageSize && pageSize / 1024,
    resolution: size && {width: Number(size[1]), height: Number(size[2])},
  };
}

/** Asks a running device for its boot state, cores, page size and resolution. */
export async function readRuntimeInfo(serial: string): Promise<RuntimeInfo> {
  try {
    return parseRuntimeInfo(await adbShell(serial, PROBE_COMMAND));
  } catch (error) {
    const unknown = {cores: null, pageSizeKb: null, resolution: null};
    if (error instanceof AdbServerNotRunningError) {
      return {booted: null, ...unknown};
    }
    if (error instanceof DeviceUnreachableError) {
      return {booted: false, ...unknown};
    }
    throw error;
  }
}
