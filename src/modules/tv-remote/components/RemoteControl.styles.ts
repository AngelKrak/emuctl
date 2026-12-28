import type {BoxProps, TextProps} from 'ink';

const BODY = '#2b303b';
const RING = '#434b5c';
const BUTTON = '#566074';
const ACCENT = '#4fc3f7';
const POWER = '#e05561';
const LIGHT = '#f2f5fa';
const DARK = '#10151d';
const MUTED = '#8c96a8';

/** Half blocks filled with the colour of the shape soften its corners. */
const SOFT_EDGE: BoxProps['borderStyle'] = {
  topLeft: '▗',
  top: '▄',
  topRight: '▖',
  left: '▐',
  right: '▌',
  bottomLeft: '▝',
  bottom: '▀',
  bottomRight: '▘',
};

function softShape(color: string, behind?: string): BoxProps {
  return {
    borderStyle: SOFT_EDGE,
    borderColor: color,
    backgroundColor: color,
    ...(behind && {borderBackgroundColor: behind}),
  };
}

const CENTERED = {
  alignItems: 'center',
  justifyContent: 'center',
} satisfies BoxProps;

export type ButtonLook = 'key' | 'ok' | 'direction' | 'power';

const LOOKS: Record<ButtonLook, {color: string; text: string}> = {
  key: {color: BUTTON, text: LIGHT},
  ok: {color: ACCENT, text: DARK},
  direction: {color: RING, text: LIGHT},
  power: {color: BODY, text: POWER},
};

const FLAT: ReadonlySet<ButtonLook> = new Set(['direction', 'power']);

export const styles = {
  body: {
    ...softShape(BODY),
    width: 31,
    flexDirection: 'column',
    alignItems: 'center',
    flexShrink: 0,
  } satisfies BoxProps,
  top: {width: 25, justifyContent: 'space-between'} satisfies BoxProps,
  brand: {color: MUTED, bold: true} satisfies TextProps,
  ring: {
    ...softShape(RING, BODY),
    width: 23,
    flexDirection: 'column',
  } satisfies BoxProps,
  row: {columnGap: 1} satisfies BoxProps,
  middle: {justifyContent: 'space-between'} satisfies BoxProps,
  button(look: ButtonLook, pressed: boolean): BoxProps {
    const color = pressed ? LIGHT : LOOKS[look].color;
    return FLAT.has(look)
      ? {...CENTERED, backgroundColor: color}
      : {...CENTERED, ...softShape(color, look === 'ok' ? RING : BODY)};
  },
  icon: (look: ButtonLook, pressed: boolean): TextProps => ({
    bold: true,
    color: pressed ? DARK : LOOKS[look].text,
  }),
};
