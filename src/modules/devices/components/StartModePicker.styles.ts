import type {BoxProps, TextProps} from 'ink';

export const styles = {
  container: {flexDirection: 'column'} satisfies BoxProps,
  modes: {columnGap: 1} satisfies BoxProps,
  mode: (chosen: boolean): TextProps =>
    chosen ? {inverse: true, bold: true} : {dimColor: true},
};
