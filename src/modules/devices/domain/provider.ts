import type {DeviceCreator} from './creator.js';
import type {Device, ProviderId} from './device.js';
import type {SettingsEditor} from './settings.js';
import type {StartMode} from './startMode.js';

/** What each emulator family implements to appear in the catalog. */
export interface DeviceProvider {
  readonly id: ProviderId;
  /** Name shown to the user. */
  readonly label: string;
  isInstalled(): Promise<boolean>;
  listDevices(): Promise<Device[]>;
  /** Starts a stopped device and resolves when it is ready to use. */
  start(device: Device, mode?: StartMode): Promise<void>;
  /** Missing when the devices only start in the normal way. */
  readonly startModes?: readonly StartMode[];
  /** Stops a running device and resolves when it is off. */
  stop(device: Device): Promise<void>;
  /** Missing when the devices of this provider cannot be configured. */
  readonly settings?: SettingsEditor;
  /** Explains how to configure the devices when there are no `settings`. */
  settingsAdvice?(): string;
  /** Missing when this tool cannot create devices of this provider. */
  readonly creator?: DeviceCreator;
  /** Copies a stopped device with its data and returns the new id. */
  duplicate?(device: Device, name: string): Promise<string>;
  /** Deletes a stopped device with its data. */
  remove?(device: Device): Promise<void>;
}
