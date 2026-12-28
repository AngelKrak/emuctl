import {messages} from '../../../shared/i18n/index.js';
import {readPositiveInt, type Properties} from '../../../shared/properties.js';
import type {
  Setting,
  SettingsForm,
  SettingsValues,
} from '../../devices/index.js';

export type Host = {cores: number; memoryMb: number};

type Option = Setting['options'][number];

const SHORT_SIDES = [720, 1080, 1440];
const LIGHT_SHORT_SIDE = 720;
const MEMORY_MB = [2048, 3072, 4096, 6144, 8192];
const LIGHT_MEMORY_MB = 4096;
const LIGHT_CORES = 4;

function onOffOptions(): Option[] {
  const {on, off} = messages().settings;
  return [
    {value: 'on', label: on},
    {value: 'off', label: off},
  ];
}

type ScreenSize = {width: number; height: number; density: number};

function readScreen(config: Properties): ScreenSize | null {
  const width = readPositiveInt(config, 'hw.lcd.width');
  const height = readPositiveInt(config, 'hw.lcd.height');
  const density = readPositiveInt(config, 'hw.lcd.density');
  // The hinge of a foldable is defined in pixels of its original screen.
  const foldable = config.get('hw.sensor.hinge') === 'yes';
  return width && height && density && !foldable
    ? {width, height, density}
    : null;
}

/** Resizes a screen keeping its shape and the size of what it shows. */
function scaleScreen(screen: ScreenSize, shortSide: number): ScreenSize {
  const factor = shortSide / Math.min(screen.width, screen.height);
  const toEven = (pixels: number) => Math.round((pixels * factor) / 2) * 2;
  return {
    width: toEven(screen.width),
    height: toEven(screen.height),
    density: Math.round(screen.density * factor),
  };
}

function screenOption({width, height, density}: ScreenSize): Option {
  return {
    value: `${width}x${height}@${density}`,
    label: `${width} x ${height}, ${density} dpi`,
  };
}

function screenSetting(screen: ScreenSize): Setting {
  const shortSide = Math.min(screen.width, screen.height);
  const sizes = SHORT_SIDES.filter(side => side !== shortSide)
    .map(side => scaleScreen(screen, side))
    .concat(screen)
    .sort((a, b) => a.width - b.width);
  return {
    key: 'screen',
    label: messages().settings.screen,
    hint: messages().settings.screenHint,
    value: screenOption(screen).value,
    options: sizes.map(screenOption),
  };
}

function numberOptions(
  current: number,
  choices: number[],
  label: (value: number) => string,
): Option[] {
  return [...new Set([...choices, current])]
    .sort((a, b) => a - b)
    .map(value => ({value: String(value), label: label(value)}));
}

function readMemoryMb(config: Properties): number {
  const match = /^(\d+)\s*([MG]?)B?$/i.exec(config.get('hw.ramSize') ?? '');
  if (!match) {
    return MEMORY_MB[0]!;
  }
  return Number(match[1]) * (match[2]?.toUpperCase() === 'G' ? 1024 : 1);
}

function memorySetting(config: Properties, host: Host): Setting {
  const current = readMemoryMb(config);
  const choices = MEMORY_MB.filter(memory => memory <= host.memoryMb / 2);
  return {
    key: 'memory',
    label: messages().settings.memory,
    hint: messages().settings.memoryHint,
    value: String(current),
    options: numberOptions(current, choices, memory =>
      memory % 1024 === 0 ? `${memory / 1024} GB` : `${memory} MB`,
    ),
  };
}

function coresSetting(config: Properties, host: Host): Setting {
  const current = readPositiveInt(config, 'hw.cpu.ncore') ?? 1;
  const available = Math.max(1, host.cores - 1);
  const choices = Array.from({length: available}, (_, index) => index + 1);
  return {
    key: 'cores',
    label: messages().settings.cores,
    hint: messages().settings.coresHint,
    value: String(Math.min(current, available)),
    options: numberOptions(Math.min(current, available), choices, String),
  };
}

function readGraphics(config: Properties): string {
  return config.get('hw.gpu.mode') || 'auto';
}

/** Automatic graphics may draw by software, which is very slow. */
export function hasAutomaticGraphics(config: Properties): boolean {
  return readGraphics(config) === 'auto';
}

function graphicsSetting(config: Properties): Setting {
  const value = readGraphics(config);
  const options = [
    {value: 'auto', label: messages().settings.graphicsAuto},
    {value: 'host', label: messages().settings.graphicsHost},
    {value: 'software', label: messages().settings.graphicsSoftware},
  ];
  return {
    key: 'graphics',
    label: messages().settings.graphics,
    hint: messages().settings.graphicsHint,
    value,
    options: options.some(option => option.value === value)
      ? options
      : [...options, {value, label: value}],
  };
}

function camerasSetting(config: Properties): Setting {
  const cameras = [config.get('hw.camera.back'), config.get('hw.camera.front')];
  const off = cameras.every(camera => !camera || camera === 'none');
  return {
    key: 'cameras',
    label: messages().settings.cameras,
    hint: messages().settings.camerasHint,
    value: off ? 'off' : 'on',
    options: onOffOptions(),
  };
}

function microphoneSetting(config: Properties): Setting {
  return {
    key: 'microphone',
    label: messages().settings.microphone,
    hint: messages().settings.microphoneHint,
    value: config.get('hw.audioInput') === 'no' ? 'off' : 'on',
    options: onOffOptions(),
  };
}

/** Offers the settings of an AVD with the values that this computer allows. */
export function buildSettingsForm(
  config: Properties,
  host: Host,
): Omit<SettingsForm, 'canRestore'> {
  const screen = readScreen(config);
  const settings = [
    ...(screen ? [screenSetting(screen)] : []),
    memorySetting(config, host),
    coresSetting(config, host),
    graphicsSetting(config),
    camerasSetting(config),
    microphoneSetting(config),
  ];
  const lightProfile: SettingsValues = {
    memory: String(
      Math.max(
        MEMORY_MB[0]!,
        ...MEMORY_MB.filter(
          memory => memory <= Math.min(LIGHT_MEMORY_MB, host.memoryMb / 2),
        ),
      ),
    ),
    cores: String(Math.max(1, Math.min(LIGHT_CORES, host.cores - 1))),
    graphics: 'host',
    cameras: 'off',
    microphone: 'off',
  };
  if (screen && Math.min(screen.width, screen.height) > LIGHT_SHORT_SIDE) {
    lightProfile.screen = screenOption(
      scaleScreen(screen, LIGHT_SHORT_SIDE),
    ).value;
  }
  return {settings, lightProfile};
}

function screenChanges(value: string): Record<string, string> {
  const [size = '', density = ''] = value.split('@');
  const [width = '', height = ''] = size.split('x');
  return {
    'hw.lcd.width': width,
    'hw.lcd.height': height,
    'hw.lcd.density': density,
    // Device frames are drawn for one resolution only.
    showDeviceFrame: 'no',
    'skin.dynamic': 'no',
    'skin.name': size,
    'skin.path': '_no_skin',
  };
}

/** Translates setting values to the keys of `config.ini`. */
export function toConfigChanges(
  values: SettingsValues,
): Record<string, string> {
  const {screen, memory, cores, graphics, cameras, microphone} = values;
  return {
    ...(screen && screenChanges(screen)),
    ...(memory && {'hw.ramSize': memory}),
    ...(cores && {'hw.cpu.ncore': cores}),
    ...(graphics && {'hw.gpu.enabled': 'yes', 'hw.gpu.mode': graphics}),
    ...(cameras && {
      'hw.camera.back': cameras === 'on' ? 'virtualscene' : 'none',
      'hw.camera.front': cameras === 'on' ? 'emulated' : 'none',
    }),
    ...(microphone && {'hw.audioInput': microphone === 'on' ? 'yes' : 'no'}),
  };
}
