import {messages} from '../../../shared/i18n/index.js';
import type {Device, ProviderId} from './device.js';

/** Identifies a device across providers. */
export function deviceKey({
  provider,
  id,
}: Pick<Device, 'provider' | 'id'>): string {
  return `${provider}:${id}`;
}

export type ListFilter = {
  /** `null` shows every provider. */
  provider: ProviderId | null;
  search: string;
};

/** Keeps the devices whose name, system or flavor contains every searched word. */
export function filterDevices(
  devices: readonly Device[],
  {provider, search}: ListFilter,
): Device[] {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return devices.filter(device => {
    const flavor = device.flavor ? messages().flavors[device.flavor] : '';
    const text =
      `${device.name} ${device.system ?? ''} ${flavor}`.toLowerCase();
    return (
      (!provider || device.provider === provider) &&
      words.every(word => text.includes(word))
    );
  });
}

/** Index of the first visible row that keeps the selected one in view. */
export function firstVisibleRow(
  selected: number,
  total: number,
  height: number,
): number {
  const centered = selected - Math.floor(height / 2);
  return Math.max(0, Math.min(centered, total - height));
}
