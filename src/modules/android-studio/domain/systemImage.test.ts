import {expect, test} from 'vitest';
import {describeSystem, kindOf, packageOf, runsOn} from './systemImage.js';

const image = {
  api: 'android-37.0',
  variant: 'google_apis_ps16k',
  abi: 'x86_64',
  source: new Map(),
  release: '17',
};

test('names the image for people and for avdmanager', () => {
  expect(describeSystem(image)).toBe('Android 17 (API 37.0)');
  expect(describeSystem({...image, release: null})).toBe('API 37.0');
  expect(packageOf(image)).toBe(
    'system-images;android-37.0;google_apis_ps16k;x86_64',
  );
});

test.each([
  ['google-tv,google_apis,page_size_16kb', 'tv'],
  ['android-tv', 'tv'],
  ['android-automotive-playstore', 'automotive'],
  ['google_apis,tablet', 'phone'],
  ['', 'phone'],
])('"%s" is for a %s', (tags, kind) => {
  expect(kindOf(tags)).toBe(kind);
});

test.each([
  ['arm64', 'arm64-v8a', true],
  ['arm64', 'x86_64', false],
  ['x64', 'x86', true],
  ['x64', 'arm64-v8a', false],
])('a %s computer with %s: %s', (architecture, abi, runs) => {
  expect(runsOn(architecture, abi)).toBe(runs);
});
