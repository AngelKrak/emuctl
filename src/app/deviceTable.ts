import {messages} from '../shared/i18n/index.js';
import {type Device, type ProviderId} from '../modules/devices/index.js';

const COLUMN_GAP = '  ';
const UNKNOWN = '-';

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
  const {table: titles} = messages();
  const header = [
    titles.name,
    titles.state,
    titles.system,
    titles.google,
    titles.screen,
    titles.pages,
    titles.cores,
    titles.serial,
    titles.provider,
  ];
  const rows = devices.map(device => [
    device.name,
    messages().states[device.state],
    describeSystem(device),
    device.flavor ? messages().flavors[device.flavor] : UNKNOWN,
    describeScreen(device),
    device.pageSizeKb ? `${device.pageSizeKb} KB` : UNKNOWN,
    device.cores ? String(device.cores) : UNKNOWN,
    device.serial ?? UNKNOWN,
    providerLabels.get(device.provider) ?? device.provider,
  ]);
  const table = [header, ...rows];
  const widths = header.map((_, column) =>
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
