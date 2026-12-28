import {expect, test} from 'vitest';
import {readFlavor} from './imageFlavor.js';

test.each([
  ['google_apis_playstore', 'google_apis_playstore', 'play-store'],
  ['google_apis_playstore_ps16k', 'google_apis,page_size_16kb', 'play-store'],
  ['google_apis_tablet', 'google_apis,tablet', 'google-apis'],
  ['google-tv', 'google-tv', 'google-apis'],
  ['default', 'default', 'open-source'],
  ['aosp_atd', 'aosp_atd', 'open-source'],
  ['android-desktop', 'android-desktop', null],
])('%s is %s', (folder, tags, flavor) => {
  const config = new Map([
    ['image.sysdir.1', `system-images/android-35/${folder}/x86_64/`],
    ['tag.ids', tags],
  ]);
  expect(readFlavor(config)).toBe(flavor);
});

test('does not guess when the AVD has no image', () => {
  expect(readFlavor(new Map())).toBeNull();
});
