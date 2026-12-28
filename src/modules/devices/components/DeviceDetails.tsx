import {messages} from '../../../shared/i18n/index.js';
import {Box, Text} from 'ink';
import type {Device} from '../domain/device.js';
import {styles} from './DeviceDetails.styles.js';

function describe(device: Device): string[] {
  const {screen, apiLevel, flavor, pageSizeKb, cores, serial} = device;
  const {details} = messages();
  const density = screen?.density ? details.density(screen.density) : '';
  return [
    apiLevel && `API ${apiLevel}`,
    flavor && messages().flavors[flavor],
    screen && `${screen.width} x ${screen.height}${density}`,
    pageSizeKb && details.pages(pageSizeKb),
    cores && details.cores(cores),
    serial,
  ].filter(fact => typeof fact === 'string');
}

type Props = {device: Device; providerLabel: string};

/** What is known about the selected device. */
export function DeviceDetails({device, providerLabel}: Props) {
  return (
    <Box {...styles.container}>
      <Text wrap="truncate">
        <Text bold>{device.name}</Text> · {providerLabel}
      </Text>
      <Text wrap="truncate" dimColor>
        {describe(device).join(' · ') || ' '}
      </Text>
    </Box>
  );
}
