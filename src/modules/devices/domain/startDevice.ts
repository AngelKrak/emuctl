import type {Device} from './device.js';
import type {DeviceProvider} from './provider.js';
import type {StartMode} from './startMode.js';

/** A cold start with the light profile takes about a minute. */
export const SLOW_START_MS = 120_000;

/**
 * Starts a device and resolves when it is ready. If it is taking long and the
 * light profile could help, calls `onSlowStart` once while it is still starting.
 */
export async function startDevice(
  provider: DeviceProvider,
  device: Device,
  mode: StartMode,
  onSlowStart: () => void,
): Promise<void> {
  let starting = true;
  const suggest = async () => {
    // The start goes on even if the settings cannot be read.
    const helps = await provider.settings
      ?.suggestsLightProfile(device)
      .catch(() => false);
    if (helps && starting) {
      onSlowStart();
    }
  };
  const timer = setTimeout(() => void suggest(), SLOW_START_MS);
  try {
    await provider.start(device, mode);
  } finally {
    starting = false;
    clearTimeout(timer);
  }
}
