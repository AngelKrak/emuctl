import type {BoxProps, TextProps} from 'ink';

export const styles = {
  screen: {flexDirection: 'column', paddingX: 1} satisfies BoxProps,
  header: {columnGap: 2} satisfies BoxProps,
  title: {bold: true, color: 'cyan'} satisfies TextProps,
  tabs: {columnGap: 1, marginTop: 1} satisfies BoxProps,
  tab: (active: boolean): TextProps =>
    active ? {inverse: true, bold: true} : {dimColor: true},
  list: {flexDirection: 'column', marginY: 1} satisfies BoxProps,
  question: {color: 'yellow', bold: true} satisfies TextProps,
};
