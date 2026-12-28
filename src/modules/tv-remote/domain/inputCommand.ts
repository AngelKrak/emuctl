export type RemoteAction = {keyCode: number} | {text: string};

/** Android's `input text` only types ASCII: accents are removed. */
export function toTypeableText(text: string): string {
  return text.normalize('NFD').replace(/[^\x20-\x7E]/g, '');
}

function typeCommand(text: string): string {
  const quoted = text.replaceAll("'", `'\\''`).replaceAll(' ', '%s');
  return `input text '${quoted}'`;
}

/**
 * Builds one shell command that does everything in order. Keys that go together
 * share a call to `input`, since each one takes a while to load.
 */
export function inputCommand(actions: readonly RemoteAction[]): string {
  const commands: string[] = [];
  let keyCodes: number[] = [];
  const flushKeys = () => {
    if (keyCodes.length > 0) {
      commands.push(`input keyevent ${keyCodes.join(' ')}`);
      keyCodes = [];
    }
  };
  for (const action of actions) {
    if ('text' in action) {
      flushKeys();
      commands.push(typeCommand(action.text));
    } else {
      keyCodes.push(action.keyCode);
    }
  }
  flushKeys();
  return commands.join('; ');
}
