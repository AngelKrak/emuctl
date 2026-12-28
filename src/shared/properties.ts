export type Properties = ReadonlyMap<string, string>;

/** Parses `key=value` lines, the format of AVD `.ini` files and `build.prop`. */
export function parseProperties(text: string): Properties {
  const properties = new Map<string, string>();
  for (const line of text.split(/\r?\n/)) {
    const separator = line.indexOf('=');
    if (separator <= 0 || line.startsWith('#')) {
      continue;
    }
    properties.set(
      line.slice(0, separator).trim(),
      line.slice(separator + 1).trim(),
    );
  }
  return properties;
}

/** Reads a positive integer property, or `null` if it is missing or invalid. */
export function readPositiveInt(
  properties: Properties,
  key: string,
): number | null {
  const value = Number(properties.get(key) || NaN);
  return Number.isInteger(value) && value > 0 ? value : null;
}
