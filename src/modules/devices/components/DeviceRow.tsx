import {messages} from '../../../shared/i18n/index.js';
import {Box, Text} from 'ink';
import {ElapsedTime} from '../../../shared/ui/ElapsedTime.js';
import type {Device} from '../domain/device.js';
import type {PowerTasks} from '../hooks/usePowerActions.js';
import {stateStyles, styles} from './DeviceRow.styles.js';

type Props = {
  device: Device;
  selected: boolean;
  task: ReturnType<PowerTasks['get']>;
};

export function DeviceRow({device, selected, task}: Props) {
  const taskState = task?.action === 'start' ? 'starting' : 'stopping';
  const state = task ? taskState : device.state;
  const {marker, ...stateStyle} = stateStyles[state];
  return (
    <Box {...styles.row}>
      <Box {...styles.cursor}>
        <Text {...styles.cursorText}>{selected ? '❯' : ' '}</Text>
      </Box>
      <Box {...styles.state}>
        <Text {...stateStyle}>
          {marker} {messages().states[state]}{' '}
          {task && <ElapsedTime startedAt={task.startedAt} />}
        </Text>
      </Box>
      <Box {...styles.name}>
        <Text wrap="truncate" bold={selected}>
          {device.name}
        </Text>
      </Box>
      <Box {...styles.system}>
        <Text wrap="truncate" dimColor={!selected}>
          {device.system ?? ''}
        </Text>
      </Box>
      <Box {...styles.flavor}>
        <Text wrap="truncate" dimColor={!selected}>
          {device.flavor && messages().flavors[device.flavor]}
        </Text>
      </Box>
    </Box>
  );
}
