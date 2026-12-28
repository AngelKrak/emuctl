import type {Properties} from '../../../shared/properties.js';
import type {AndroidFlavor} from '../../devices/index.js';

/**
 * Tells which Google software an AVD's system image has. Some images, such as
 * the desktop ones, do not say it.
 */
export function readFlavor(config: Properties): AndroidFlavor | null {
  // system-images/android-35/google_apis_playstore/x86_64/
  const folder = config.get('image.sysdir.1')?.split(/[\\/]/)[2] ?? '';
  const tags = [
    folder,
    config.get('tag.id') ?? '',
    ...(config.get('tag.ids') ?? '').split(','),
  ];
  const some = (pattern: RegExp) => tags.some(tag => pattern.test(tag));
  if (some(/playstore/)) {
    return 'play-store';
  }
  if (some(/^google[_-]/)) {
    return 'google-apis';
  }
  return some(/^(?:default|aosp)/) ? 'open-source' : null;
}
