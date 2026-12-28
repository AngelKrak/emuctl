import {Box, Text} from 'ink';
import {messages} from '../../../shared/i18n/index.js';
import type {StartMode} from '../domain/startMode.js';
import {styles} from './StartModePicker.styles.js';

type Props = {modes: readonly StartMode[]; chosen: StartMode};

/** The ways to start a device and what the chosen one does. */
export function StartModePicker({modes, chosen}: Props) {
  const {startModes} = messages();
  return (
    <Box {...styles.container}>
      <Box {...styles.modes}>
        {modes.map(mode => (
          <Text key={mode} {...styles.mode(mode === chosen)}>
            {` ${startModes[mode].label} `}
          </Text>
        ))}
      </Box>
      <Text dimColor>{startModes[chosen].hint}</Text>
    </Box>
  );
}
