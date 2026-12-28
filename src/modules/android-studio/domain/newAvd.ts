import type {Properties} from '../../../shared/properties.js';
import {buildSettingsForm, toConfigChanges, type Host} from './avdSettings.js';

/** Turns a name into an AVD id, which only allows some characters. */
export function toAvdId(name: string): string {
  const id = name
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .replace(/[^A-Za-z0-9.-]+/g, '_')
    .replace(/^[_.-]+|_+$/g, '');
  return id || 'Device';
}

/**
 * Settings that `avdmanager` leaves out. It creates devices with automatic
 * graphics, little memory and without the keyboard of the computer.
 */
export function newAvdChanges(
  config: Properties,
  {id, name, host}: {id: string; name: string; host: Host},
): Record<string, string> {
  const {memory, cores, graphics} = buildSettingsForm(
    config,
    host,
  ).lightProfile;
  return {
    AvdId: id,
    'avd.ini.displayname': name,
    'hw.keyboard': 'yes',
    ...toConfigChanges({memory: memory!, cores: cores!, graphics: graphics!}),
  };
}
