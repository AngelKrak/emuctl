import {Text} from 'ink';
import {messages} from '../../../shared/i18n/index.js';
import {NoticeLine, type Notice} from '../../../shared/ui/NoticeLine.js';
import {TextField} from '../../../shared/ui/TextField.js';
import type {Device} from '../domain/device.js';
import type {useDeviceCommands} from '../hooks/useDeviceCommands.js';
import {styles} from './DevicePrompt.styles.js';
import {StartModePicker} from './StartModePicker.js';

type Props = {
  commands: ReturnType<typeof useDeviceCommands>;
  device: Device | undefined;
  notice: Notice | null;
};

/** What the tool is asking about a device or, if nothing, the last notice. */
export function DevicePrompt({commands, device, notice}: Props) {
  const {question, chosenMode, startModes, copyName} = commands;
  const {confirmStop, confirmRemove, confirmStart, copyNameLabel} =
    messages().list;
  if (device && question) {
    if (question === 'remove') {
      return <Text {...styles.danger}>{confirmRemove(device.name)}</Text>;
    }
    const ask = question === 'stop' ? confirmStop : confirmStart[question];
    return <Text {...styles.question}>{ask(device.name)}</Text>;
  }
  if (chosenMode) {
    return <StartModePicker modes={startModes} chosen={chosenMode} />;
  }
  if (copyName !== null) {
    return <TextField label={copyNameLabel} value={copyName} />;
  }
  return <NoticeLine notice={notice} />;
}
