import {messages} from '../shared/i18n/index.js';
import {
  loadCatalog,
  matchDevices,
  startDevice,
  type Device,
  type DeviceProvider,
  type StartMode,
} from '../modules/devices/index.js';
import {withProgress} from './progress.js';
import {providers} from './providers.js';

function describeMatches(query: string, matches: Device[]): string {
  const options = matches.map(
    ({id, system, state}) =>
      `  ${id}  ${system ?? ''} (${messages().states[state]})`,
  );
  return `${messages().cli.severalDevices(query)}\n${options.join('\n')}`;
}

function providerOf(device: Device): DeviceProvider {
  return providers.find(({id}) => id === device.provider)!;
}

/** Finds the only device that `query` names or prints why there is none. */
async function selectDevice(
  query: string,
  prefer: (device: Device) => boolean = () => true,
): Promise<Device | null> {
  const {devices, failures} = await loadCatalog(providers);
  const matches = matchDevices(devices, query);
  const preferred = matches.filter(prefer);
  const candidates = preferred.length > 0 ? preferred : matches;
  if (candidates.length === 1) {
    return candidates[0]!;
  }
  if (candidates.length > 1) {
    console.error(describeMatches(query, candidates));
    return null;
  }
  for (const {label, reason} of failures) {
    console.error(messages().list.failure(label, reason));
  }
  console.error(messages().cli.noSuchDevice(query));
  return null;
}

async function run(
  label: string,
  task: Promise<void>,
  done: string,
  explain: (reason: string) => string,
): Promise<number> {
  try {
    const duration = await withProgress(label, task);
    console.log(`${done} (${duration})`);
    return 0;
  } catch (error) {
    console.error(explain((error as Error).message));
    return 1;
  }
}

/** Starts a device by name or id. @returns The process exit code. */
export async function startCommand(
  query: string,
  mode: StartMode,
): Promise<number> {
  const device = await selectDevice(query);
  if (!device) {
    return 1;
  }
  const {name, state} = device;
  const text = messages().power;
  if (state !== 'off') {
    console.log(text.already(name, messages().states[state]));
    return state === 'stopping' ? 1 : 0;
  }
  const provider = providerOf(device);
  if (mode !== 'normal' && !provider.startModes?.includes(mode)) {
    console.error(messages().list.onlyNormalStart(provider.label));
    return 1;
  }
  let slow = false;
  const exitCode = await run(
    text.starting(name),
    startDevice(provider, device, mode, () => (slow = true)),
    text.ready(name),
    reason => text.startFailed(name, reason),
  );
  if (slow) {
    console.error(text.tryLightProfile);
  }
  return exitCode;
}

/** Stops a device by name or id. @returns The process exit code. */
export async function stopCommand(query: string): Promise<number> {
  const device = await selectDevice(query, ({state}) => state !== 'off');
  if (!device) {
    return 1;
  }
  const {name, state} = device;
  const text = messages().power;
  if (state === 'off') {
    console.log(text.already(name, messages().states.off));
    return 0;
  }
  return run(
    text.stopping(name),
    providerOf(device).stop(device),
    text.off(name),
    reason => text.stopFailed(name, reason),
  );
}
