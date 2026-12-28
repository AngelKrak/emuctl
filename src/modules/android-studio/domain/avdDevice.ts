import type {RuntimeInfo} from '../../../shared/android/runtimeInfo.js';
import {readPositiveInt, type Properties} from '../../../shared/properties.js';
import type {Device, DeviceState, Screen} from '../../devices/index.js';
import {readFlavor} from './imageFlavor.js';

type AvdDescription = {
  id: string;
  config: Properties;
  imageProperties: Properties;
  /** Only for running AVDs. */
  running: {serial: string; info: RuntimeInfo} | null;
};

function readScreen(config: Properties): Screen | null {
  const width = readPositiveInt(config, 'hw.lcd.width');
  const height = readPositiveInt(config, 'hw.lcd.height');
  return width && height
    ? {width, height, density: readPositiveInt(config, 'hw.lcd.density')}
    : null;
}

function readApiLevel(config: Properties): string | null {
  const image = config.get('image.sysdir.1') ?? '';
  return /system-images[\\/]android-([^\\/]+)/.exec(image)?.[1] ?? null;
}

function readPageSizeKb(config: Properties): number | null {
  const tags = config.get('tag.ids') ?? config.get('tag.id');
  if (!tags) {
    return null;
  }
  const image = config.get('image.sysdir.1') ?? '';
  return tags.split(',').includes('page_size_16kb') || image.includes('ps16k')
    ? 16
    : 4;
}

function isAndroidTv(config: Properties): boolean {
  const tags = config.get('tag.ids') ?? config.get('tag.id') ?? '';
  return tags.split(',').some(tag => /^(?:android|google)-tv/.test(tag));
}

function stateOf(running: AvdDescription['running']): DeviceState {
  if (!running) {
    return 'off';
  }
  return running.info.booted === false ? 'starting' : 'on';
}

/** Describes an AVD from its files and, if it is running, what it reports. */
export function toDevice(avd: AvdDescription): Device {
  const {id, config, imageProperties, running} = avd;
  const release = imageProperties.get('ro.build.version.release');
  return {
    provider: 'android-studio',
    id,
    name: config.get('avd.ini.displayname') || id,
    state: stateOf(running),
    system: release ? `Android ${release}` : null,
    apiLevel: readApiLevel(config),
    flavor: readFlavor(config),
    isAndroidTv: isAndroidTv(config),
    screen: readScreen(config),
    serial: running?.serial ?? null,
    cores: running?.info.cores ?? null,
    pageSizeKb: running?.info.pageSizeKb ?? readPageSizeKb(config),
  };
}
