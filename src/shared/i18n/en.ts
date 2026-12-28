/** Every text of the interface in English, which defines what others translate. */
export const en = {
  states: {
    off: 'off',
    starting: 'starting',
    on: 'on',
    stopping: 'stopping',
    duplicating: 'duplicating',
    removing: 'deleting',
  },
  flavors: {
    'play-store': 'Play Store',
    'google-apis': 'Google APIs',
    'open-source': 'Open source',
  },
  list: {
    all: 'All',
    summary: (total: number, running: number) =>
      `${total} devices, ${running} running`,
    loading: 'looking for devices...',
    search: 'Search:',
    empty: 'No devices to show.',
    nothingInstalled:
      'Install Android Studio, Genymotion or Xcode to see devices here.',
    failure: (provider: string, reason: string) =>
      `Could not list ${provider} devices: ${reason}`,
    confirmStop: (name: string) =>
      `Stop ${name}? Press y to stop it, any other key to cancel`,
    confirmStart: {
      'too-many-devices': (name: string) =>
        `Other devices are running and this could slow down your computer. Press y to start ${name} anyway, any other key to cancel`,
      busy: (name: string) =>
        `Your computer is very busy and it would start slowly. Press y to start ${name} anyway, any other key to cancel`,
    },
    stillStarting: (name: string) => `${name} is still starting`,
    stillStopping: (name: string) => `${name} is still stopping`,
    stillBusy: (name: string) => `Wait until ${name} is finished`,
    confirmRemove: (name: string) =>
      `Delete ${name} with its apps and data? This cannot be undone. Press y to delete it, any other key to cancel`,
    copyNameLabel: 'Name of the copy:',
    cannotDuplicate: (provider: string) =>
      `${provider} devices cannot be duplicated from here`,
    cannotRemove: (provider: string) =>
      `${provider} devices cannot be deleted from here`,
    stopToDuplicate: (name: string) => `Stop ${name} first to duplicate it`,
    stopToRemove: (name: string) => `Stop ${name} first to delete it`,
    notConfigurable: (provider: string) =>
      `${provider} devices cannot be configured here yet`,
    remoteOnlyTv: 'The remote is only for Android TV devices',
    remoteStartFirst: (name: string) => `Start ${name} first to use its remote`,
    onlyNormalStart: (provider: string) =>
      `${provider} devices only start in the normal way`,
    alreadyStarted: (name: string) =>
      `Stop ${name} first to start it in another way`,
    configureInGenymotion:
      'Genymotion only lets other tools change settings with a license. Use the Genymotion app instead',
    stopFirst: (name: string) => `Stop ${name} first to change its settings`,
  },
  details: {
    density: (dpi: number) => ` at ${dpi} dpi`,
    pages: (kilobytes: number) => `${kilobytes} KB pages`,
    cores: (count: number) => `${count} ${count === 1 ? 'core' : 'cores'}`,
  },
  hints: {
    move: 'move',
    start: 'start',
    stop: 'stop',
    startWith: 'start options',
    configure: 'configure',
    remote: 'remote',
    search: 'search',
    filter: 'filter',
    refresh: 'refresh',
    quit: 'quit',
    keepResults: 'keep results',
    cancelSearch: 'cancel search',
    change: 'change',
    lightProfile: 'light profile (faster)',
    restore: 'restore original',
    save: 'save',
    back: 'back',
    choose: 'choose',
    create: 'create',
    createDevice: 'new device',
    duplicate: 'duplicate',
    remove: 'delete',
    cancel: 'cancel',
  },
  power: {
    starting: (name: string) => `Starting ${name}`,
    stopping: (name: string) => `Stopping ${name}`,
    ready: (name: string) => `${name} is ready`,
    off: (name: string) => `${name} is off`,
    startFailed: (name: string, reason: string) =>
      `Could not start ${name}: ${reason}`,
    stopFailed: (name: string, reason: string) =>
      `Could not stop ${name}: ${reason}`,
    tryLightProfile:
      'It could start faster without automatic graphics: stop it and configure it (c) in the menu with the light profile (l)',
    duplicated: (name: string, copy: string) => `${name} duplicated as ${copy}`,
    removed: (name: string) => `${name} deleted`,
    duplicateFailed: (name: string, reason: string) =>
      `Could not duplicate ${name}: ${reason}`,
    removeFailed: (name: string, reason: string) =>
      `Could not delete ${name}: ${reason}`,
    already: (name: string, state: string) => `${name} is already ${state}`,
  },
  settings: {
    title: (name: string) => `Settings of ${name}`,
    reading: 'Reading settings...',
    saving: 'Saving...',
    changed: 'changed',
    lightProfile: 'Light profile',
    confirmDiscard:
      'Leave without saving? Press y to leave, any other key to stay',
    confirmRestore:
      'Go back to the original settings? Press y to restore them, any other key to cancel',
    saved: (name: string) =>
      `${name} saved. The changes apply the next time it starts`,
    restored: (name: string) => `${name} is back to its original settings`,
    on: 'On',
    off: 'Off',
    screen: 'Screen',
    screenHint: 'Fewer pixels run smoother. The content keeps its size.',
    memory: 'Memory',
    memoryHint: 'Taken from your computer while the device runs.',
    cores: 'Processor cores',
    coresHint: 'One core always stays free for your computer.',
    graphics: 'Graphics',
    graphicsHint:
      'The graphics card is the fastest. Use software if you see glitches.',
    graphicsAuto: 'Automatic',
    graphicsHost: "Computer's graphics card",
    graphicsSoftware: 'Software (slow, most compatible)',
    cameras: 'Cameras',
    camerasHint: 'Simulated cameras use processor time when an app opens them.',
    microphone: 'Microphone',
    microphoneHint:
      "Lets the device listen through your computer's microphone.",
  },
  create: {
    title: 'New device',
    system: 'System:',
    model: 'Model:',
    name: 'Name:',
    search: {
      system: 'Choose the system or type to search:',
      model: 'Choose the model or type to search:',
    },
    loading: 'Looking for downloaded systems...',
    empty: 'Nothing matches.',
    creating: (name: string) => `Creating ${name}...`,
    created: (name: string) => `${name} created. Press Enter to start it`,
    nameTaken: (name: string) => `There is already a device named ${name}`,
  },
  startModes: {
    normal: {label: 'Normal', hint: 'Continues where you left it, if it can.'},
    cold: {
      label: 'Cold',
      hint: 'Boots Android from scratch: slower, but fixes a device in a bad state. Keeps your data.',
    },
    silent: {label: 'No sound', hint: 'Without sound or microphone.'},
    headless: {
      label: 'No window',
      hint: 'Without window or sound, for automated tests. Stop it from here.',
    },
  },
  remote: {
    title: (name: string) => `Remote of ${name}`,
    ok: 'select',
    back: 'back',
    home: 'home',
    spaceKey: 'Space',
    playPause: 'play or pause',
    volume: 'volume',
    mute: 'mute',
    power: 'turn the screen on or off',
    typeText: 'type text',
    mouse: 'You can also click the buttons',
    text: 'Text:',
    send: 'send',
    cancel: 'cancel',
    sent: (text: string) => `Sent: ${text}`,
    unreachable: (name: string) =>
      `${name} does not answer. Check that it is still running`,
  },
  table: {
    name: 'NAME',
    state: 'STATE',
    system: 'SYSTEM',
    google: 'GOOGLE',
    screen: 'SCREEN',
    pages: 'PAGES',
    cores: 'CORES',
    serial: 'SERIAL',
    provider: 'PROVIDER',
  },
  cli: {
    usage: `Usage: emuctl [command]

Without a command it opens an interactive menu.

Commands:
  list [--json]  Show Android Studio, Genymotion and iOS devices
  start <name>   Start a device and wait until it is ready
  stop <name>    Stop a device

Options for start (Android Studio only):
  --cold         Boot from scratch, keeping the data
  --silent       Without sound
  --headless     Without window or sound

Options:
  -h, --help     Show this help

<name> is the name or the id of the device.`,
    needsTerminal: 'The menu needs an interactive terminal.',
    noDevices: 'There are no devices yet.',
    nothingInstalled: `No emulators found. Install at least one of these:
  Android Studio  https://developer.android.com/studio
  Genymotion      https://www.genymotion.com/product-desktop/download/
  Xcode           https://developer.apple.com/xcode/
If the Android SDK is in a custom folder, set ANDROID_HOME to its path.`,
    unknownCommand: (command: string) => `Unknown command: ${command}`,
    invalidOption: (option: string) => `Invalid option: ${option}`,
    unexpectedArgument: (argument: string) =>
      `Unexpected argument: ${argument}`,
    jsonOnlyWithList: '--json only works with list',
    modeOnlyWithStart: (option: string) => `${option} only works with start`,
    oneModeOnly: 'Use only one of --cold, --silent and --headless',
    whichDevice: (command: string) => `Which device? emuctl ${command} <name>`,
    noSuchDevice: (name: string) =>
      `There is no device named "${name}". See them with: emuctl list`,
    severalDevices: (name: string) =>
      `Several devices are named "${name}". Use the id:`,
  },
  errors: {
    notInstalled: (tool: string) => `${tool} is not installed`,
    noAvdManager:
      'To create Android devices, install "Android SDK Command-line Tools" from the SDK Manager of Android Studio',
    stopFirst: 'Stop the device first',
    disksNotCopyable:
      'Its disks point to a fixed folder, so the copy would depend on the original',
    emulatorClosed: 'The emulator closed before Android finished booting',
    stillBooting: (duration: string, log: string) =>
      `Android is still booting after ${duration}. Log: ${log}`,
    stillClosing: (serial: string) => `${serial} is still closing`,
    exited: (tool: string, code: number | null) =>
      `${tool} exited with code ${code}`,
    timedOut: (tool: string, duration: string) =>
      `${tool} timed out after ${duration}`,
    killed: (tool: string, signal: string) =>
      `${tool} was stopped by ${signal}`,
    languageNotSaved: (reason: string) =>
      `The language could not be saved: ${reason}`,
  },
};

export type Messages = typeof en;
