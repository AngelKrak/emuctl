/**
 * Changes some keys of a `config.ini`, leaving every other line and the order
 * untouched. Keys that were not there are added at the end.
 */
export function updateConfigText(
  text: string,
  changes: Readonly<Record<string, string>>,
): string {
  const pending = new Map(Object.entries(changes));
  const lines = text.trimEnd().split(/\r?\n/);
  const updated = lines.map(line => {
    const key = line.split('=', 1)[0]!.trim();
    const value = pending.get(key);
    pending.delete(key);
    return value === undefined ? line : `${key}=${value}`;
  });
  const added = [...pending].map(([key, value]) => `${key}=${value}`);
  return [...updated, ...added].filter(Boolean).join('\n') + '\n';
}
