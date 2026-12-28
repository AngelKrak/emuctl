import type {RuntimeInfo} from '../../../shared/android/runtimeInfo.js';
import type {Device, DeviceState} from '../../devices/index.js';

/** The fields of `gmtool admin list` that the tool uses. */
export type Instance = {
  uuid: string;
  name: string;
  state: string;
  adb_serial?: string;
  recipe?: {osimage?: {android_version?: string; api_version?: string}};
};

export function parseInstances(json: string): Instance[] {
  const {instances} = JSON.parse(json) as {instances?: Instance[]};
  return instances ?? [];
}

/**
 * Serial of a running instance. Stopped ones all report the same placeholder,
 * so theirs is discarded.
 */
export function runningSerial(instance: Instance): string | null {
  return instance.state === 'off' ? null : (instance.adb_serial ?? null);
}

/** gmtool reports `on` as soon as the machine runs, before Android boots. */
function stateOf(instance: Instance, info: RuntimeInfo | null): DeviceState {
  if (instance.state === 'off') {
    return 'off';
  }
  return instance.state === 'on' && info?.booted !== false ? 'on' : 'starting';
}

/** Describes an instance; `info` is only available while it runs. */
export function toDevice(instance: Instance, info: RuntimeInfo | null): Device {
  const image = instance.recipe?.osimage;
  const release = image?.android_version?.replace(/(\.0)+$/, '');
  return {
    provider: 'genymotion',
    id: instance.uuid,
    name: instance.name,
    state: stateOf(instance, info),
    system: release ? `Android ${release}` : null,
    apiLevel: image?.api_version ?? null,
    screen: info?.resolution ? {...info.resolution, density: null} : null,
    serial: runningSerial(instance),
    cores: info?.cores ?? null,
    pageSizeKb: info?.pageSizeKb ?? null,
  };
}
