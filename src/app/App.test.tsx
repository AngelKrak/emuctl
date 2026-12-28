import {render} from 'ink-testing-library';
import {afterEach, expect, test, vi} from 'vitest';
import type {
  Device,
  DeviceProvider,
  SettingsForm,
} from '../modules/devices/index.js';
import {SLOW_START_MS} from '../modules/devices/domain/startDevice.js';
import {adbShell} from '../shared/android/adbShell.js';
import {saveLanguage, setLanguage} from '../shared/i18n/index.js';
import {App} from './App.js';

const computer = vi.hoisted(() => ({cores: 4, waitingProcesses: 1}));

vi.mock('../modules/devices/data/computerLoad.js', () => ({
  readComputerLoad: () => computer,
}));

vi.mock('../shared/i18n/languageStore.js', () => ({
  readSavedLanguage: async () => null,
  saveLanguage: vi.fn(async () => {}),
}));

vi.mock('../shared/android/adbShell.js', () => ({
  adbShell: vi.fn(async () => ''),
}));

const ENTER = '\r';
const RIGHT = '\u001B[C';
const DOWN = '\u001B[B';
const ESCAPE = '\u001B';

const FORM: SettingsForm = {
  settings: [
    {
      key: 'memory',
      label: 'Memory',
      hint: '',
      value: '2048',
      options: [
        {value: '2048', label: '2 GB'},
        {value: '4096', label: '4 GB'},
      ],
    },
  ],
  lightProfile: {memory: '4096'},
  canRestore: false,
};

function device(overrides: Partial<Device>): Device {
  return {
    provider: 'android-studio',
    id: 'Pixel_10',
    name: 'Pixel 10',
    state: 'off',
    system: 'Android 17',
    apiLevel: '37.0',
    flavor: 'google-apis',
    isAndroidTv: false,
    screen: null,
    serial: null,
    cores: null,
    pageSizeKb: 16,
    ...overrides,
  };
}

/** Opens the interface with a phone that can be configured and a simulator. */
async function openApp(genymotionDevices: Device[] = []) {
  const phone = device({});
  const android = {
    id: 'android-studio',
    label: 'Android Studio',
    isInstalled: async () => true,
    listDevices: async () => [{...phone}],
    start: vi.fn(async () => {
      phone.state = 'on';
    }),
    startModes: ['normal', 'cold', 'headless'],
    stop: vi.fn(async () => {
      phone.state = 'off';
    }),
    duplicate: vi.fn(async () => 'copy'),
    remove: vi.fn(async () => {}),
    creator: {
      listSystems: async () => [
        {
          id: 'image-17',
          label: 'Android 17 (API 37.0)',
          detail: 'Google APIs',
          models: [
            {id: 'pixel_10', label: 'Pixel 10'},
            {id: 'pixel_9', label: 'Pixel 9'},
          ],
        },
      ],
      create: vi.fn(async () => 'Pixel_10_2'),
    },
    settings: {
      read: async () => FORM,
      save: vi.fn(async () => {}),
      restore: vi.fn(async () => {}),
      suggestsLightProfile: async () => true,
    },
  } satisfies DeviceProvider;
  const ios: DeviceProvider = {
    id: 'ios-simulators',
    label: 'iOS Simulator',
    isInstalled: async () => true,
    listDevices: async () => [
      device({provider: 'ios-simulators', id: 'udid', name: 'iPhone 16e'}),
    ],
    start: () => Promise.reject(new Error('no space left')),
    stop: async () => {},
  };

  const genymotion: DeviceProvider = {
    ...ios,
    id: 'genymotion',
    label: 'Genymotion',
    listDevices: async () => genymotionDevices,
    settingsAdvice: () => 'Use the Genymotion app',
  };

  const {stdin, lastFrame} = render(
    <App providers={[android, ios, genymotion]} />,
  );
  const shows = (text: string) =>
    vi.waitFor(() => expect(lastFrame()).toContain(text), {timeout: 5_000});
  const press = async (...keys: string[]) => {
    for (const key of keys) {
      stdin.write(key);
      // Ink waits this long to tell Escape from the start of an arrow key.
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  };
  await shows(`${2 + genymotionDevices.length} devices, 0 running`);
  return {phone, android, press, shows, frame: () => lastFrame() ?? ''};
}

// Each key press waits for Ink, which adds up on a busy computer.
vi.setConfig({testTimeout: 20_000});

afterEach(() => {
  vi.restoreAllMocks();
  setLanguage('en');
  computer.waitingProcesses = 1;
});

test('starts a device and asks before stopping it', async () => {
  const {android, press, shows} = await openApp();
  await press(ENTER);
  await shows('Pixel 10 is ready');
  await shows('1 running');

  await press(ENTER);
  await shows('Stop Pixel 10?');
  await press('n');
  expect(android.stop).not.toHaveBeenCalled();

  await press(ENTER, 'y');
  await shows('Pixel 10 is off');
  expect(android.stop).toHaveBeenCalledOnce();
});

test('suggests the light profile when a device starts slowly', async () => {
  const wait = globalThis.setTimeout;
  vi.spyOn(globalThis, 'setTimeout').mockImplementation(((
    callback: () => void,
    delay?: number,
  ) =>
    wait(callback, delay === SLOW_START_MS ? 0 : delay)) as typeof setTimeout);
  const {phone, android, press, shows} = await openApp();
  let finishBooting = () => {};
  android.start.mockImplementation(async () => {
    await new Promise<void>(resolve => (finishBooting = resolve));
    phone.state = 'on';
  });
  await press(ENTER);
  await shows('Pixel 10 is still starting');
  await shows('It could start faster');

  finishBooting();
  await shows('Pixel 10 is ready');
  await shows('It could start faster');
});

test('stops a device that is still starting', async () => {
  const {phone, android, press, shows, frame} = await openApp();
  let failStart: (error: Error) => void = () => {};
  android.start.mockImplementation(
    () => new Promise<void>((_, reject) => (failStart = reject)),
  );
  await press(ENTER, ENTER);
  await shows('Pixel 10 is still starting');

  phone.state = 'starting';
  await shows('1 running');
  await press(ENTER);
  await shows('Stop Pixel 10?');
  await press('y');
  await shows('Pixel 10 is off');

  failStart(new Error('the emulator closed'));
  await new Promise(resolve => setTimeout(resolve, 100));
  expect(frame()).toContain('Pixel 10 is off');
  expect(frame()).not.toContain('Could not start');
});

test('controls a running television with the keyboard and the mouse', async () => {
  const {phone, press, shows, frame} = await openApp();
  await press('m');
  await shows('only for Android TV');
  Object.assign(phone, {
    isAndroidTv: true,
    state: 'on',
    serial: 'emulator-5554',
  });
  await shows('1 running');
  await press('m');
  await shows('Remote of Pixel 10');

  const sent = (command: string) =>
    expect(adbShell).toHaveBeenLastCalledWith('emulator-5554', command);
  await press(DOWN);
  sent('input keyevent 20');

  const lines = frame().split('\n');
  const y = lines.findIndex(line => line.includes('MUTE'));
  const x = lines[y]!.indexOf('MUTE');
  await press(`\u001B[<0;${x + 1};${y + 1}M`, `\u001B[<0;${x + 1};${y + 1}m`);
  sent('input keyevent 164');

  await press('t', ...'té q', ENTER);
  sent("input text 'te%sq'");
  await press(ESCAPE);
  await shows('2 devices');
});

test('explains why a device did not start', async () => {
  const {press, shows} = await openApp();
  await press(DOWN, ENTER);
  await shows('Could not start iPhone 16e: no space left');
});

test('changes a setting and saves only that', async () => {
  const {android, press, shows} = await openApp();
  await press('c');
  await shows('‹ 2 GB ›');
  await press(RIGHT);
  await shows('‹ 4 GB ›');
  await press(ENTER);
  await shows('Pixel 10 saved');
  expect(android.settings.save).toHaveBeenCalledWith(
    expect.objectContaining({id: 'Pixel_10'}),
    {memory: '4096'},
  );
});

test('does not lose unsaved changes without asking', async () => {
  const {android, press, shows} = await openApp();
  await press('c');
  await shows('Memory');
  await press('l', ESCAPE);
  await shows('Leave without saving?');
  await press('y');
  await shows('2 devices');
  expect(android.settings.save).not.toHaveBeenCalled();
});

test('explains that simulators cannot be configured', async () => {
  const {press, shows} = await openApp();
  await press(DOWN, 'c');
  await shows('iOS Simulator devices cannot be configured');
});

test('starts a device in another way, also after a warning', async () => {
  const {android, press, shows, frame} = await openApp();
  await press('o', RIGHT);
  await shows('Boots Android from scratch');
  await press(ESCAPE);
  await vi.waitFor(() => expect(frame()).not.toContain('from scratch'));
  expect(android.start).not.toHaveBeenCalled();

  computer.waitingProcesses = 80;
  await press('o', RIGHT, ENTER);
  await shows('Your computer is very busy');
  await press('y');
  await shows('Pixel 10 is ready');
  expect(android.start).toHaveBeenCalledWith(
    expect.objectContaining({id: 'Pixel_10'}),
    'cold',
  );
});

test('shows the saved settings of the selected device', async () => {
  const {shows, press, frame} = await openApp();
  await shows('Memory: 2 GB');
  expect(frame()).not.toContain('Light profile');
  await press(DOWN);
  await vi.waitFor(() => expect(frame()).not.toContain('Memory: 2 GB'));
});

test('creates a device step by step', async () => {
  const {android, press, shows} = await openApp();
  await press('n');
  await shows('Android 17 (API 37.0) · Google APIs');
  await press(ENTER, ...'pixel 10');
  await shows('❯ Pixel 10');
  await press(ENTER);
  await shows('Name: Pixel 10 2');
  await press('\u007F\u007F', ENTER);
  await shows('already a device named Pixel 10');
  await press(...' b', ENTER);
  await shows('Pixel 10 b created');
  expect(android.creator.create).toHaveBeenCalledExactlyOnceWith({
    systemId: 'image-17',
    modelId: 'pixel_10',
    name: 'Pixel 10 b',
  });
});

test('duplicates a device with another name', async () => {
  const {android, press, shows} = await openApp();
  await press('d');
  await shows('Name of the copy: Pixel 10 2');
  await press('\u007F', 'x', ENTER);
  await shows('Pixel 10 duplicated as Pixel 10 x');
  expect(android.duplicate).toHaveBeenCalledWith(
    expect.objectContaining({id: 'Pixel_10'}),
    'Pixel 10 x',
  );
});

test('deletes a device only when it is off and after asking', async () => {
  const {phone, android, press, shows, frame} = await openApp();
  await press('x');
  await shows('Delete Pixel 10 with its apps and data?');
  await press(ENTER);
  expect(frame()).not.toContain('Delete Pixel 10');
  expect(android.remove).not.toHaveBeenCalled();

  phone.state = 'on';
  await shows('1 running');
  await press('x');
  await shows('Stop Pixel 10 first to delete it');
  phone.state = 'off';
  await shows('0 running');
  await press('x', 'y');
  await shows('Pixel 10 deleted');
  expect(android.remove).toHaveBeenCalledOnce();
});

test('explains where to configure a device when the tool cannot', async () => {
  const pixel = device({provider: 'genymotion', id: 'uuid', name: 'Pixel 9'});
  const {press, shows} = await openApp([pixel]);
  await press('/', ...'pixel 9', ENTER, 'c');
  await shows('Use the Genymotion app');
});

test('searches while typing, even letters that are shortcuts', async () => {
  const {press, shows, frame} = await openApp();
  await press('/', ...'iphone c');
  await shows('Search: iphone c');
  await press('\u007F', '\u007F');
  expect(frame()).toContain('iPhone 16e');
  expect(frame()).not.toContain('Pixel 10');
});

test('changes the language on the spot and remembers it', async () => {
  const {android, press, shows} = await openApp();
  await press('i');
  await shows('2 dispositivos, 0 en marcha');
  expect(saveLanguage).toHaveBeenCalledWith('es');

  await press(ENTER);
  await shows('Pixel 10 está listo');
  await press(ENTER, 's');
  await shows('Pixel 10 está apagado');
  expect(android.stop).toHaveBeenCalledOnce();
});

test('notices a device that is started or stopped outside the tool', async () => {
  const {phone, shows} = await openApp();
  phone.state = 'on';
  await shows('2 devices, 1 running');
  phone.state = 'off';
  await shows('2 devices, 0 running');
});

test('forgets the question when the device stops by itself', async () => {
  const {phone, android, press, shows, frame} = await openApp();
  await press(ENTER);
  await shows('1 running');
  await press(ENTER);
  await shows('Stop Pixel 10?');
  phone.state = 'off';
  await shows('0 running');
  expect(frame()).not.toContain('Stop Pixel 10?');
  await press('y');
  expect(android.stop).not.toHaveBeenCalled();
});

test('warns before starting a device on a busy computer', async () => {
  const {android, press, shows} = await openApp();
  computer.waitingProcesses = 80;
  await press(ENTER);
  await shows('Your computer is very busy');
  await press('n');
  expect(android.start).not.toHaveBeenCalled();
  await press(ENTER, 'y');
  await shows('Pixel 10 is ready');
});

test('warns before starting a second device', async () => {
  const {press, shows} = await openApp();
  await press(ENTER);
  await shows('1 running');
  await press(DOWN, ENTER);
  await shows('Other devices are running');
  await press('y');
  await shows('Could not start iPhone 16e');
});
