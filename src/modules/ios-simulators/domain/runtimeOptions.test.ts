import {expect, test} from 'vitest';
import {parseRuntimeOptions} from './runtimeOptions.js';

test('lists the available runtimes from the newest', () => {
  const type = {identifier: 'type.iPhone-17', name: 'iPhone 17'};
  const runtimes = [
    {identifier: 'iOS-9', name: 'iOS 9.0', version: '9.0'},
    {
      identifier: 'iOS-26',
      name: 'iOS 26.3',
      version: '26.3',
      isAvailable: true,
      supportedDeviceTypes: [type],
    },
    {identifier: 'x', name: 'iOS 27', version: '27', isAvailable: false},
  ];
  expect(parseRuntimeOptions(JSON.stringify({runtimes}))).toEqual([
    {
      id: 'iOS-26',
      label: 'iOS 26.3',
      detail: null,
      models: [{id: 'type.iPhone-17', label: 'iPhone 17'}],
    },
    {id: 'iOS-9', label: 'iOS 9.0', detail: null, models: []},
  ]);
});
