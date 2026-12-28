import {messages} from '../../../shared/i18n/index.js';
import {Box, Text} from 'ink';
import {ElapsedTime} from '../../../shared/ui/ElapsedTime.js';
import type {Device} from '../domain/device.js';
import type {DeviceTasks} from '../hooks/useDeviceActions.js';
import {stateStyles, styles} from './DeviceRow.styles.js';

type Props = {
  device: Device;
  selected: boolean;
  task: ReturnType<DeviceTasks['get']>;
};

const TASK_STATES = {
  start: 'starting',
  stop: 'stopping',
  duplicate: 'duplicating',
  remove: 'removing',
} as const;

export function DeviceRow({device, selected, task}: Props) {
  const state = task ? TASK_STATES[task.action] : device.state;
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
