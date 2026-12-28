import type {Device, ProviderId} from '../modules/devices/index.js';

const COLUMN_GAP = '  ';
const UNKNOWN = '-';

const HEADER = [
  'NAME',
  'STATE',
  'SYSTEM',
  'SCREEN',
  'PAGES',
  'CORES',
  'SERIAL',
  'PROVIDER',
];

function describeSystem({system, apiLevel}: Device): string {
  if (!apiLevel) {
    return system ?? UNKNOWN;
  }
  return system ? `${system} (API ${apiLevel})` : `API ${apiLevel}`;
}

function describeScreen({screen}: Device): string {
  if (!screen) {
    return UNKNOWN;
  }
  const size = `${screen.width}x${screen.height}`;
  return screen.density ? `${size} @${screen.density}` : size;
}

/** Lays out the devices as aligned plain text columns. */
export function formatDeviceTable(
  devices: readonly Device[],
  providerLabels: ReadonlyMap<ProviderId, string>,
): string {
  const rows = devices.map(device => [
    device.name,
    device.state,
    describeSystem(device),
    describeScreen(device),
    device.pageSizeKb ? `${device.pageSizeKb} KB` : UNKNOWN,
    device.cores ? String(device.cores) : UNKNOWN,
    device.serial ?? UNKNOWN,
    providerLabels.get(device.provider) ?? device.provider,
  ]);
  const table = [HEADER, ...rows];
  const widths = HEADER.map((_, column) =>
    Math.max(...table.map(row => row[column]!.length)),
  );
  return table
    .map(row =>
      row
        .map((cell, column) => cell.padEnd(widths[column]!))
        .join(COLUMN_GAP)
        .trimEnd(),
    )
    .join('\n');
}
