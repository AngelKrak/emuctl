import type {Key} from 'ink';
import {useState} from 'react';

/** Asks for a name, capturing the keyboard while it is open. */
export function useNamePrompt(onAccept: (name: string) => void) {
  const [name, setName] = useState<string | null>(null);

  const handleKey = (input: string, key: Key) => {
    if (key.escape) {
      setName(null);
    } else if (key.return) {
      if (name?.trim()) {
        onAccept(name.trim());
        setName(null);
      }
    } else if (key.backspace || key.delete) {
      setName(current => current && current.slice(0, -1));
    } else if (!key.ctrl && !key.meta && !key.tab) {
      setName(current => (current ?? '') + input);
    }
  };

  return {name, handleKey, open: setName, close: () => setName(null)};
}
