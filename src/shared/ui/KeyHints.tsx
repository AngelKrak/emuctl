import {Box, Text} from 'ink';
import {styles} from './KeyHints.styles.js';

export type KeyHint = readonly [key: string, action: string];

/** The keys that work right now and what each one does. */
export function KeyHints({hints}: {hints: readonly KeyHint[]}) {
  return (
    <Box {...styles.container}>
      {hints.map(([key, action]) => (
        <Text key={key}>
          <Text {...styles.key}>{key}</Text> {action}
        </Text>
      ))}
    </Box>
  );
}
