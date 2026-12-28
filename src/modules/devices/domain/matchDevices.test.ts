import {expect, test} from 'vitest';
import type {Device} from './device.js';
import {matchDevices} from './matchDevices.js';

const devices = [
  {id: 'udid-1', name: 'iPhone 16e'},
  {id: 'udid-2', name: 'iPhone 16e'},
  {id: 'Pixel_10', name: 'Pixel 10'},
] as Device[];

test.each([
  ['pixel 10', ['Pixel_10']],
  ['PIXEL_10', ['Pixel_10']],
  ['iphone 16e', ['udid-1', 'udid-2']],
  ['udid-2', ['udid-2']],
  ['Pixel', []],
])('%s', (query, ids) => {
  expect(matchDevices(devices, query).map(({id}) => id)).toEqual(ids);
});
