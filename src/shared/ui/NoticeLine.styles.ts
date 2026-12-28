import type {TextProps} from 'ink';

export const toneStyles = {
  info: {color: 'yellow'},
  success: {color: 'green'},
  error: {color: 'red'},
} satisfies Record<string, TextProps>;
