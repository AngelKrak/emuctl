import type {Key} from 'ink';
import {useState} from 'react';

/** Text search that captures the keyboard while it is open. */
export function useDeviceSearch() {
  const [search, setSearch] = useState('');
  const [typing, setTyping] = useState(false);

  /** Handles a key while typing. */
  const type = (input: string, key: Key) => {
    if (key.escape) {
      setSearch('');
      setTyping(false);
    } else if (key.return) {
      setTyping(false);
    } else if (key.backspace || key.delete) {
      setSearch(current => current.slice(0, -1));
    } else if (input && !key.ctrl && !key.meta && !key.tab) {
      setSearch(current => current + input);
    }
  };

  return {
    search,
    typing,
    type,
    open: () => setTyping(true),
    clear: () => setSearch(''),
  };
}
