import type {Key} from 'ink';
import {useState} from 'react';
import type {StartMode} from '../domain/startMode.js';

/** Choice of how to start a device, which captures the keyboard while open. */
export function useStartModePicker(onChoose: (mode: StartMode) => void) {
  const [modes, setModes] = useState<readonly StartMode[]>([]);
  const [index, setIndex] = useState(0);

  const handleKey = (key: Key) => {
    if (key.leftArrow || key.rightArrow) {
      const step = key.leftArrow ? -1 : 1;
      setIndex((index + step + modes.length) % modes.length);
    } else if (key.return || key.escape) {
      setModes([]);
      if (key.return) {
        onChoose(modes[index]!);
      }
    }
  };

  return {
    modes,
    chosen: modes[index],
    handleKey,
    open: (available: readonly StartMode[]) => {
      setModes(available);
      setIndex(0);
    },
    close: () => setModes([]),
  };
}
