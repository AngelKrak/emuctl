import {measureElement, type DOMElement} from 'ink';
import {useCallback, useRef} from 'react';
import type {MouseClick} from '../../../shared/ui/mouseClick.js';
import type {RemoteButton} from '../domain/remoteButton.js';

/** Remembers where each button is drawn to know which one was clicked. */
export function useButtonAreas() {
  const elements = useRef(new Map<RemoteButton, DOMElement>());

  const register = useCallback(
    (button: RemoteButton, element: DOMElement | null) => {
      if (element) {
        elements.current.set(button, element);
      } else {
        elements.current.delete(button);
      }
    },
    [],
  );

  const buttonAt = useCallback((click: MouseClick): RemoteButton | null => {
    for (const [button, element] of elements.current) {
      const {x, y, width, height} = measureElement(element);
      const inside =
        click.x >= x &&
        click.x < x + width &&
        click.y >= y &&
        click.y < y + height;
      if (inside) {
        return button;
      }
    }
    return null;
  }, []);

  return {register, buttonAt};
}
