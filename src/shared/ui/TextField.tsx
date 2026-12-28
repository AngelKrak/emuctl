import {Text} from 'ink';

/** A label with the text that is being typed and a cursor. */
export function TextField({label, value}: {label: string; value: string}) {
  return (
    <Text>
      {label} <Text bold>{value}</Text>
      <Text inverse> </Text>
    </Text>
  );
}
