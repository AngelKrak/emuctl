import {useStdin, useStdout} from 'ink';
import {useEffect, useEffectEvent} from 'react';
import {parseMouseClicks, type MouseClick} from './mouseClick.js';

const ENABLE = '\u001B[?1000h\u001B[?1006h';
const DISABLE = '\u001B[?1006l\u001B[?1000l';

/**
 * Calls `onClick` with each left click while the component is shown. Meanwhile
 * the terminal cannot select text, so use it only where it is needed.
 *
 * Ink discards mouse events, so this reads them from the input. Call it after
 * `useInput`, which is what makes Ink start reading.
 */
export function useMouseClicks(onClick: (click: MouseClick) => void) {
  const {stdin} = useStdin();
  const {stdout} = useStdout();
  const handleInput = useEffectEvent((input: string | Buffer) => {
    parseMouseClicks(String(input)).forEach(onClick);
  });

  useEffect(() => {
    const listener = (input: string | Buffer) => handleInput(input);
    stdin.on('data', listener);
    return () => {
      stdin.off('data', listener);
    };
  }, [stdin]);

  useEffect(() => {
    if (!('isTTY' in stdout && stdout.isTTY)) {
      return;
    }
    stdout.write(ENABLE);
    return () => {
      stdout.write(DISABLE);
    };
  }, [stdout]);
}
