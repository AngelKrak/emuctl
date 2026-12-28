import type {BoxProps, TextProps} from 'ink';

export const styles = {
  container: {flexWrap: 'wrap', columnGap: 3} satisfies BoxProps,
  key: {bold: true, color: 'cyan'} satisfies TextProps,
};
