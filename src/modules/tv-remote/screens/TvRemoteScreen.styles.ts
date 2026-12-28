import type {BoxProps, TextProps} from 'ink';

export const styles = {
  screen: {flexDirection: 'column', paddingX: 1} satisfies BoxProps,
  title: {bold: true, color: 'cyan'} satisfies TextProps,
  content: {columnGap: 3, alignItems: 'center'} satisfies BoxProps,
  keys: {flexDirection: 'column'} satisfies BoxProps,
  keyRow: {columnGap: 2} satisfies BoxProps,
  key: {width: 7, flexShrink: 0} satisfies BoxProps,
  keyText: {bold: true, color: 'cyan'} satisfies TextProps,
  mouse: {marginTop: 1} satisfies BoxProps,
};
