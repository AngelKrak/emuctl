import {kindOf} from './systemImage.js';

export type HardwareProfile = {
  id: string;
  name: string;
  /** Kind of device, which has to match that of the system image. */
  kind: string;
};

/** Recent Pixels first, then the rest of Google's and the generic ones. */
function rank({name, manufacturer}: {name: string; manufacturer: string}) {
  const generation = Number(/^Pixel (\d+)/.exec(name)?.[1] ?? 0);
  return manufacturer === 'Google' ? generation : -1;
}

/** Parses `avdmanager list device`. */
export function parseHardwareProfiles(output: string): HardwareProfile[] {
  return output
    .split(/^-+$/m)
    .flatMap(block => {
      const id = /^id: \d+ or "(.+)"$/m.exec(block)?.[1];
      const field = (label: string) =>
        new RegExp(`^\\s+${label}\\s*: (.+)$`, 'm').exec(block)?.[1]?.trim();
      const name = field('Name');
      return id && name
        ? [
            {
              id,
              name,
              kind: kindOf(field('Tag') ?? ''),
              manufacturer: field('OEM') ?? '',
            },
          ]
        : [];
    })
    .sort((a, b) => rank(b) - rank(a))
    .map(({id, name, kind}) => ({id, name, kind}));
}
