# emuctl

[Español](README.es.md)

Android emulators, Genymotion devices and iOS simulators in one terminal menu: start them, stop them, make them faster, create new ones and
even use a TV remote.

![The emuctl menu with Android and iOS devices](docs/images/menu.en.png)

- **Everything in one list**, updated live, with the system, the screen and the saved settings of each device.
- **Faster emulators** with one key: the light profile uses your graphics card and fewer pixels.
- **All the cores you ask for**: on computers with less than 6 logical cores the Android emulator uses only one, and `emuctl` fixes it.
- **Create, duplicate and delete** devices without opening Android Studio or Xcode.
- **A remote for Android TV**, with keyboard and mouse.
- In English and Spanish, and with commands for scripts.

## Install

```sh
git clone https://github.com/AngelKrak/emuctl.git
cd emuctl
npm install
npm run build
npm link
```

You need:

- macOS and Node.js 22 or newer.
- At least one of Android Studio, Genymotion or Xcode. The ones you do not have are hidden.
- To create Android devices, "Android SDK Command-line Tools", from the SDK Manager of Android Studio.

The Android SDK is found through `ANDROID_HOME`, `ANDROID_SDK_ROOT` or its default folder.

## Usage

```sh
emuctl
```

The keys that work are always shown at the bottom:

| Key | Action |
|---|---|
| `↑` `↓` | Move |
| `Enter` | Start the device, or stop it if it is running or still starting (it asks first) |
| `o` | Start it once in another way |
| `c` | Configure it |
| `m` | Open the remote of a running Android TV |
| `n` | Create a device |
| `d` | Duplicate it with its apps and data |
| `x` | Delete it (it asks first) |
| `/` | Search by name, system or Google software (`play store`, `google apis`, `open source`) |
| `Tab` | Filter by Android Studio, Genymotion or iOS |
| `r` | Refresh now (it also updates by itself) |
| `i` | Switch between English and Spanish |
| `q` | Quit; running devices stay open |

### What works with each one

| | Android Studio | Genymotion | iOS |
|---|---|---|---|
| List, start and stop | ✓ | ✓ | ✓ |
| Create, duplicate and delete | ✓ | | ✓ |
| Configure and start in other ways | ✓ | | |
| TV remote | ✓ | | |

Genymotion only lets other tools create, change or delete its devices with a paid license.

### Settings

Press `c` on a stopped Android Studio device to change its screen, memory, cores, graphics, cameras and microphone. Pick each value with
`←` `→` and save with `Enter`.

- `l` chooses the light profile, which makes the device run faster.
- `o` goes back to the original settings: a copy is kept before the first change.

If a device takes more than two minutes to start with automatic graphics, `emuctl` suggests the light profile. It also warns you before
starting more devices than your computer can handle well.

### Other ways to start

Press `o` on a stopped Android Studio device. The choice is only for that time and keeps your data:

| Mode | What for |
|---|---|
| Normal | Continues where you left it |
| Cold | Boots Android from scratch: slower, but fixes a device in a bad state |
| No sound | Without sound or microphone |
| No window | For automated tests; stop it from `emuctl` |

The first start of a device is always slow, sometimes a few minutes. The next ones take seconds.

### New devices

Press `n`, choose the system and the model, and give it a name. It offers the systems that you have already downloaded with Android Studio
or Xcode. New Android devices use your graphics card from the beginning.

### Remote for Android TV

![The remote for Android TV](docs/images/remote.en.png)

Press `m` on a running Android TV or Google TV. Use the keyboard or click the buttons. Press `t` to type text, without accents because
Android cannot receive them this way.

### Scripts

```sh
emuctl list --json              # unknown values are null
emuctl start <name>             # waits until the device is ready
emuctl start <name> --headless  # or --cold, --silent; Android Studio only
emuctl stop <name>
```

`<name>` is the name or the id of the device.

### Language

It follows the language of the terminal or the system until you press `i`. That choice is saved in `~/.config/emuctl/preferences.json`;
delete the file to detect the language again.

## Development

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

What is known about each emulator is in [docs/EMULATORS.md](docs/EMULATORS.md), and what comes next in [docs/PLAN.md](docs/PLAN.md), both in
Spanish.

## License

[MIT](LICENSE)
