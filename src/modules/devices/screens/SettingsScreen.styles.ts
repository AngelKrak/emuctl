import type {BoxProps, TextProps} from 'ink';

export const styles = {
  screen: {flexDirection: 'column', paddingX: 1} satisfies BoxProps,
  title: {bold: true, color: 'cyan'} satisfies TextProps,
  rows: {flexDirection: 'column', marginY: 1} satisfies BoxProps,
  label: {width: 18, flexShrink: 0} satisfies BoxProps,
  rowText: (selected: boolean): TextProps =>
    selected ? {bold: true, color: 'cyan'} : {},
  changed: {color: 'yellow'} satisfies TextProps,
};
