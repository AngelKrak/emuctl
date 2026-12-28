import {afterEach, beforeEach, expect, test, vi} from 'vitest';
import type {Device} from './device.js';
import type {DeviceProvider} from './provider.js';
import {SLOW_START_MS, startDevice} from './startDevice.js';

const DEVICE = {id: 'Pixel_Tablet'} as Device;

function providerThatTakes(
  milliseconds: number,
  suggestsLightProfile?: () => Promise<boolean>,
) {
  return {
    start: () => new Promise(resolve => setTimeout(resolve, milliseconds)),
    settings: suggestsLightProfile && {suggestsLightProfile},
  } as unknown as DeviceProvider;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

test.each([
  ['slow and it would help', SLOW_START_MS * 3, async () => true, 1],
  ['slow but it would not help', SLOW_START_MS * 3, async () => false, 0],
  ['fast', SLOW_START_MS / 2, async () => true, 0],
  ['slow without settings', SLOW_START_MS * 3, undefined, 0],
  [
    'slow with unreadable settings',
    SLOW_START_MS * 3,
    () => Promise.reject(new Error('no config.ini')),
    0,
  ],
])('%s', async (_, duration, suggestsLightProfile, calls) => {
  const onSlowStart = vi.fn();
  const provider = providerThatTakes(duration, suggestsLightProfile);
  const started = startDevice(provider, DEVICE, 'normal', onSlowStart);
  await vi.runAllTimersAsync();
  await started;
  expect(onSlowStart).toHaveBeenCalledTimes(calls);
});
