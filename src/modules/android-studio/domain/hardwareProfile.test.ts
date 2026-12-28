import {expect, test} from 'vitest';
import {parseHardwareProfiles} from './hardwareProfile.js';

const OUTPUT = `Available devices definitions:
id: 0 or "13.5in Freeform"
    Name: 13.5" Freeform
    OEM : Generic
---------
id: 1 or "pixel_tablet"
    Name: Pixel Tablet
    OEM : Google
---------
id: 2 or "pixel_9"
    Name: Pixel 9
    OEM : Google
---------
id: 3 or "pixel_10"
    Name: Pixel 10
    OEM : Google
---------
id: 4 or "tv_4k"
    Name: Television (4K)
    OEM : Google
    Tag : android-tv
`;

test('puts the recent phones first and knows what each model is', () => {
  expect(parseHardwareProfiles(OUTPUT)).toEqual([
    {id: 'pixel_10', name: 'Pixel 10', kind: 'phone'},
    {id: 'pixel_9', name: 'Pixel 9', kind: 'phone'},
    {id: 'pixel_tablet', name: 'Pixel Tablet', kind: 'phone'},
    {id: 'tv_4k', name: 'Television (4K)', kind: 'tv'},
    {id: '13.5in Freeform', name: '13.5" Freeform', kind: 'phone'},
  ]);
});
