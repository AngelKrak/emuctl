import type {Device, ProviderId} from './device.js';

/** What each emulator family implements to appear in the catalog. */
export interface DeviceProvider {
  readonly id: ProviderId;
  /** Name shown to the user. */
  readonly label: string;
  isInstalled(): Promise<boolean>;
  listDevices(): Promise<Device[]>;
}
