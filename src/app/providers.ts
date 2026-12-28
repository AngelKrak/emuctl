import {androidStudio} from '../modules/android-studio/index.js';
import type {DeviceProvider} from '../modules/devices/index.js';
import {genymotion} from '../modules/genymotion/index.js';
import {iosSimulators} from '../modules/ios-simulators/index.js';

/** Every supported provider, in the order they are shown. */
export const providers: readonly DeviceProvider[] = [
  androidStudio,
  genymotion,
  iosSimulators,
];
