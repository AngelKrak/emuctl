import type {Device} from './device.js';

/**
 * Finds the devices that a user means by `query`, which is a name or an id in any
 * letter case. Several can match because simulators repeat names across versions.
 */
export function matchDevices(
  devices: readonly Device[],
  query: string,
): Device[] {
  const wanted = query.toLowerCase();
  const byId = devices.filter(({id}) => id.toLowerCase() === wanted);
  return byId.length > 0
    ? byId
    : devices.filter(({name}) => name.toLowerCase() === wanted);
}
