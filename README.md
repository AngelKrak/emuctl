# emuctl

[Español](README.es.md)

List, configure and launch Android emulators, Genymotion devices and iOS simulators from one place in the terminal.

> In development and not published yet. The plan is in [docs/PLAN.md](docs/PLAN.md).

```
 ❯ ● on       Pixel 9            Android 17   Google APIs
   ○ off      Television (4K)    Android 16   Google APIs
   ○ off      iPhone 17e         iOS 26.3
```

## Usage

```sh
emuctl
```

This opens a menu with every device in one list. The keys that work are always shown at the bottom:

| Key | Action |
|---|---|
| `↑` `↓` | Move |
| `Enter` | Start the device, or stop it if it is running or still starting (it asks first) |
| `o` | Start an Android Studio device once in another way: cold, without sound or without window |
| `c` | Configure: screen, memory, cores, graphics, cameras and microphone |
| `m` | Open the remote of a running Android TV |
| `n` | Create an Android Studio device or an iOS simulator with a system that is already downloaded |
| `d` | Duplicate a stopped device with its apps and data |
| `x` | Delete a stopped device (it asks first) |
| `/` | Search by name, system or Google software (`play store`, `google apis`, `open source`) |
| `Tab` | Filter by Android Studio, Genymotion or iOS |
| `r` | Refresh now (it also updates by itself) |
| `i` | Switch between English and Spanish |
| `q` | Quit; running devices stay open |

The list updates by itself, also when you start or stop a device elsewhere. Before starting one more device than the computer can handle
well, or while it is very busy, the menu warns you. If an Android Studio device takes more than two minutes to start with automatic
graphics, `emuctl` suggests the light profile.

### Settings

The list shows the saved settings of the selected device.

In the settings screen, pick each value with `←` `→` and save with `Enter`. Press `l` for the light profile, which makes the device run faster, and `o` to go back
to the original settings: a copy is kept before the first change.

Only Android Studio devices can be configured, and they must be stopped. Genymotion only lets other tools create, change or delete its
devices with a paid license, so `emuctl` lists, starts and stops them.

### Remote for Android TV

Press `m` on a running Android TV or Google TV to control it with a remote drawn in the terminal. Use the keyboard or click its buttons;
the keys are shown next to it. Press `t` to type text, without accents because Android cannot receive them this way.

### Language

English and Spanish. It follows the language of the terminal or the system until you press `i`; that choice is saved in
`~/.config/emuctl/preferences.json`. Delete the file to detect the language again.

### Scripts

```sh
emuctl list --json    # unknown values are null
emuctl start <name>   # waits until the device is ready
emuctl start <name> --headless    # or --cold, --silent; Android Studio only
emuctl stop <name>
```

`<name>` is the name or the id of the device.

### Requirements

macOS, and at least one of Android Studio, Genymotion or Xcode. The Android SDK is found through `ANDROID_HOME`, `ANDROID_SDK_ROOT` or
its default folder. To create Android devices, install "Android SDK Command-line Tools" from the SDK Manager of Android Studio.

## Development

Requires Node.js 22 or newer.

```sh
npm install
npm run typecheck
npm run lint
npm test
npm run build
node dist/main.js
```
