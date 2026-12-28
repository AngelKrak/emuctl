import {expect, test} from 'vitest';
import type {Device} from './device.js';
import {filterDevices, firstVisibleRow} from './listView.js';

const devices = [
  {
    provider: 'genymotion',
    name: 'Google Pixel 9',
    system: 'Android 15',
    flavor: 'play-store',
  },
  {provider: 'ios-simulators', name: 'iPhone 16e', system: 'iOS 18.6'},
  {provider: 'ios-simulators', name: 'iPhone 16e', system: 'iOS 26.1'},
] as Device[];

test('searches every word in the name and the system', () => {
  const found = filterDevices(devices, {provider: null, search: '16E ios 26'});
  expect(found).toEqual([devices[2]]);
});

test('searches by Google software', () => {
  const found = filterDevices(devices, {provider: null, search: 'play'});
  expect(found).toEqual([devices[0]]);
});

test('filters by provider', () => {
  const found = filterDevices(devices, {provider: 'genymotion', search: ''});
  expect(found).toEqual([devices[0]]);
});

test.each([
  [0, 37, 10, 0],
  [20, 37, 10, 15],
  [36, 37, 10, 27],
  [2, 3, 10, 0],
])('selected %i of %i in %i rows starts at %i', (row, total, height, first) => {
  expect(firstVisibleRow(row, total, height)).toBe(first);
});
