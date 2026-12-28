import {expect, test} from 'vitest';
import {loadCatalog} from './catalog.js';
import type {Device} from './device.js';
import type {DeviceProvider} from './provider.js';

function device(name: string, state: Device['state'] = 'off'): Device {
  return {
    provider: 'genymotion',
    id: name,
    name,
    state,
    system: null,
    apiLevel: null,
    flavor: null,
    isAndroidTv: false,
    screen: null,
    serial: null,
    cores: null,
    pageSizeKb: null,
  };
}

function provider(overrides: Partial<DeviceProvider>): DeviceProvider {
  return {
    id: 'genymotion',
    label: 'Genymotion',
    isInstalled: async () => true,
    listDevices: async () => [],
    start: async () => {},
    stop: async () => {},
    ...overrides,
  };
}

test('puts running devices first and sorts names naturally', async () => {
  const {devices} = await loadCatalog([
    provider({
      listDevices: async () => [
        device('Pixel 10'),
        device('Pixel 9'),
        device('Tablet', 'on'),
      ],
    }),
  ]);
  expect(devices.map(({name}) => name)).toEqual([
    'Tablet',
    'Pixel 9',
    'Pixel 10',
  ]);
});

test('hides providers that are not installed', async () => {
  const catalog = await loadCatalog([
    provider({
      isInstalled: async () => false,
      listDevices: () => Promise.reject(new Error('must not be called')),
    }),
  ]);
  expect(catalog).toEqual({devices: [], failures: [], installedProviders: 0});
});

test('keeps the other devices when a provider fails', async () => {
  const catalog = await loadCatalog([
    provider({listDevices: () => Promise.reject(new Error('timed out'))}),
    provider({
      id: 'ios-simulators',
      listDevices: async () => [device('Pixel 9')],
    }),
  ]);
  expect(catalog.devices).toHaveLength(1);
  expect(catalog.failures).toEqual([
    {label: 'Genymotion', reason: 'timed out'},
  ]);
  expect(catalog.installedProviders).toBe(2);
});
