import type {BoxProps, TextProps} from 'ink';
import type {DeviceState} from '../domain/device.js';

export const styles = {
  row: {columnGap: 1} satisfies BoxProps,
  cursor: {width: 1, flexShrink: 0} satisfies BoxProps,
  cursorText: {color: 'cyan', bold: true} satisfies TextProps,
  state: {width: 19, flexShrink: 0} satisfies BoxProps,
  name: {width: 29} satisfies BoxProps,
  system: {width: 12} satisfies BoxProps,
  flavor: {width: 12} satisfies BoxProps,
};

export const stateStyles: Record<DeviceState, TextProps & {marker: string}> = {
  on: {marker: '●', color: 'green'},
  starting: {marker: '◐', color: 'yellow'},
  stopping: {marker: '◐', color: 'yellow'},
  off: {marker: '○', dimColor: true},
};
