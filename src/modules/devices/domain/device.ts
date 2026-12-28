export type ProviderId = 'android-studio' | 'genymotion' | 'ios-simulators';

export type DeviceState = 'off' | 'starting' | 'on' | 'stopping';

/** Google software that an Android image includes. */
export type AndroidFlavor = 'play-store' | 'google-apis' | 'open-source';

export type Screen = {
  width: number;
  height: number;
  /** Dots per inch. */
  density: number | null;
};

/**
 * A device as every provider describes it. `null` means that the provider does
 * not know the value, so that JSON output always has the same keys.
 */
export type Device = {
  provider: ProviderId;
  /** Unique within its provider: AVD id, Genymotion uuid or simulator udid. */
  id: string;
  name: string;
  state: DeviceState;
  /** System name and version, such as `Android 15` or `iOS 18.6`. */
  system: string | null;
  /** Android API level; `null` on iOS. */
  apiLevel: string | null;
  /** `null` on iOS and when it cannot be known. */
  flavor: AndroidFlavor | null;
  /** Android TV or Google TV, which are used with a remote. */
  isAndroidTv: boolean;
  screen: Screen | null;
  /** adb serial, only while the device is running. */
  serial: string | null;
  /** Cores the running system really has, which may not match its settings. */
  cores: number | null;
  /** Memory page size; `null` on iOS. */
  pageSizeKb: number | null;
};
