import {expect, test} from 'vitest';
import {parseScreen, parseSimulators, toDevice} from './simulator.js';

const LISTING = JSON.stringify({
  devices: {
    'runtime.iOS-18-6': [
      {
        udid: 'udid-1',
        name: 'iPhone 16',
        state: 'Booted',
        isAvailable: true,
        deviceTypeIdentifier: 'type.iPhone-16',
      },
    ],
    'runtime.iOS-26-0': [
      {udid: 'udid-2', name: 'Gone', state: 'Shutdown', isAvailable: false},
    ],
  },
  runtimes: [{identifier: 'runtime.iOS-18-6', name: 'iOS 18.6'}],
  devicetypes: [{identifier: 'type.iPhone-16', bundlePath: '/types/iPhone 16'}],
});

test('resolves runtimes and drops simulators that cannot start', () => {
  expect(parseSimulators(LISTING)).toEqual([
    {
      udid: 'udid-1',
      name: 'iPhone 16',
      state: 'Booted',
      runtime: 'iOS 18.6',
      bundlePath: '/types/iPhone 16',
    },
  ]);
});

test('describes a booted simulator', () => {
  const screen = parseScreen(
    '{"mainScreenWidth":1179,"mainScreenHeight":2556,"mainScreenWidthDPI":460}',
  );
  expect(toDevice(parseSimulators(LISTING)[0]!, screen)).toMatchObject({
    id: 'udid-1',
    state: 'on',
    system: 'iOS 18.6',
    screen: {width: 1179, height: 2556, density: 460},
  });
});

test('has no screen when the profile does not include it', () => {
  expect(parseScreen('{}')).toBeNull();
});
