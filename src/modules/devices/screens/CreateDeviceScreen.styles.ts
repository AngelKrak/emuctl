import type {BoxProps, TextProps} from 'ink';

export const styles = {
  screen: {flexDirection: 'column', paddingX: 1} satisfies BoxProps,
  title: {bold: true, color: 'cyan'} satisfies TextProps,
  steps: {flexDirection: 'column', marginY: 1} satisfies BoxProps,
  options: {flexDirection: 'column', marginBottom: 1} satisfies BoxProps,
  option: (selected: boolean): TextProps =>
    selected ? {bold: true, color: 'cyan'} : {},
};
