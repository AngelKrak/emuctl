export type MouseClick = {x: number; y: number};

// eslint-disable-next-line no-control-regex -- Mouse events start with Escape.
const LEFT_BUTTON_PRESS = /\u001B\[<0;(\d+);(\d+)M/g;

/**
 * Finds the left clicks in what the terminal sends in SGR mode, such as
 * `ESC[<0;12;5M`. Positions start at zero, like those of Ink.
 */
export function parseMouseClicks(input: string): MouseClick[] {
  return [...input.matchAll(LEFT_BUTTON_PRESS)].map(([, x, y]) => ({
    x: Number(x) - 1,
    y: Number(y) - 1,
  }));
}
