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
  'echo "packages=$(pm list packages 2>/dev/null | tr "\\n" " ")"',
].join('; ');

const PLAY_STORE = 'com.android.vending';
const PLAY_SERVICES = 'com.google.android.gms';

/** What a running Android device reports about itself. */
export type RuntimeInfo = {
  /** `null` when there is no adb server to ask. */
  booted: boolean | null;
  cores: number | null;
  pageSizeKb: number | null;
  resolution: {width: number; height: number} | null;
  /** Installed Google software; `null` until the device can list its packages. */
  google: {playStore: boolean; playServices: boolean} | null;
};

function parseGoogle(packages: string): RuntimeInfo['google'] {
  const installed = new Set(packages.split(/\s+/));
  // Every Android has this package, so without it the list is not ready.
  if (!installed.has('package:android')) {
    return null;
  }
  return {
    playStore: installed.has(`package:${PLAY_STORE}`),
    playServices: installed.has(`package:${PLAY_SERVICES}`),
  };
}

export function parseRuntimeInfo(output: string): RuntimeInfo {
  const properties = parseProperties(output);
  const pageSize = readPositiveInt(properties, 'page');
  const size = /(\d+)x(\d+)/.exec(properties.get('size') ?? '');
  return {
    booted: properties.get('boot') === '1',
    cores: readPositiveInt(properties, 'cores'),
    pageSizeKb: pageSize && pageSize / 1024,
    resolution: size && {width: Number(size[1]), height: Number(size[2])},
    google: parseGoogle(properties.get('packages') ?? ''),
  };
}

/** Asks a running device for its boot state, hardware and Google software. */
export async function readRuntimeInfo(serial: string): Promise<RuntimeInfo> {
  try {
    return parseRuntimeInfo(await adbShell(serial, PROBE_COMMAND));
  } catch (error) {
    const unknown = {
      cores: null,
      pageSizeKb: null,
      resolution: null,
      google: null,
    };
    if (error instanceof AdbServerNotRunningError) {
      return {booted: null, ...unknown};
    }
    if (error instanceof DeviceUnreachableError) {
      return {booted: false, ...unknown};
    }
    throw error;
  }
}
