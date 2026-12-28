# emuctl

List, configure and launch Android emulators, Genymotion devices and iOS simulators from one place in the terminal.

> In development and not published yet: for now it only lists devices. The plan is in [docs/PLAN.md](docs/PLAN.md).

## Usage

```sh
emuctl list          # every device with its state, system, screen, page size and serial
emuctl list --json   # the same for scripts; unknown values are null
```

Only installed tools are listed. Cores are shown for running devices, because the real number may differ from the configured one.

It runs on macOS. The Android SDK is found through `ANDROID_HOME`, `ANDROID_SDK_ROOT` or its default folder.

## Development

Requires Node.js 22 or newer.

```sh
npm install
npm run typecheck
npm run lint
npm test
npm run build
node dist/main.js list
```
