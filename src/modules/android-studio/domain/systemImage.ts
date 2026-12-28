import type {Properties} from '../../../shared/properties.js';

/** Kinds of device: an image only works on models of its own kind. */
const SPECIAL_KINDS = ['tv', 'wear', 'automotive', 'desktop', 'xr', 'glasses'];

/** An installed image: `system-images/<api>/<variant>/<abi>`. */
export type SystemImage = {
  api: string;
  variant: string;
  abi: string;
  /** Its `source.properties`. */
  source: Properties;
  /** Android version, such as `17`; `null` if the image does not tell. */
  release: string | null;
};

/** Finds the kind of device that some tags mention. */
export function kindOf(tags: string): string {
  return SPECIAL_KINDS.find(kind => tags.includes(kind)) ?? 'phone';
}

/** Tells whether the computer can run an image at full speed. */
export function runsOn(architecture: string, abi: string): boolean {
  return architecture === 'arm64' ? abi === 'arm64-v8a' : abi.startsWith('x86');
}

/** Package name that `avdmanager` expects. */
export function packageOf({api, variant, abi}: SystemImage): string {
  return ['system-images', api, variant, abi].join(';');
}

/** Name of the version: two images of one Android differ in their API. */
export function describeSystem({api, release}: SystemImage): string {
  const level = api.replace(/^android-/, '');
  return release ? `Android ${release} (API ${level})` : `API ${level}`;
}
