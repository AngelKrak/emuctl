# Lo que ya se sabe de los emuladores

Comprobado el 2026-12-28 en un Mac Intel de 4 núcleos con macOS 15.7, emulator 37.3.10 y Genymotion 3.12.0, salvo donde se indique.

## Android Studio

- SDK: `$ANDROID_HOME`, `$ANDROID_SDK_ROOT` o `~/Library/Android/sdk`. Ejecutable: `emulator/emulator`.
- Lista: `emulator -list-avds`. Configuración: `~/.android/avd/<nombre>.avd/config.ini`. La ruta real está en `<nombre>.ini`.
- Encendidos: cada emulador escucha en un puerto par entre 5554 y 5682 y responde `avd name` sin autenticación, también mientras
  arranca. El serial es `emulator-<puerto>`. No depende de adb. La carpeta `avd/running` de los temporales puede estar vacía.
- Versión de Android: `ro.build.version.release` en el `build.prop` de la imagen (`image.sysdir.1`, relativa al SDK).
- Consultas a un dispositivo encendido: por el socket del servidor adb (puerto 5037), no con el ejecutable, que reinicia el
  servidor si las versiones no coinciden.
- Arranque listo: `adb -s <serial> shell getprop sys.boot_completed` devuelve `1`.
- Apagar: `adb -s <serial> emu kill`. No usa el servidor adb. La consola se cierra antes que el proceso, que sigue guardando el estado:
  esperar a que termine el PID de `hardware-qemu.ini.lock`.
- Crear: `avdmanager create avd -n <nombre> -k <imagen> -d <dispositivo>`, en `cmdline-tools/latest/bin`. Necesita Java.

### Núcleos

Con menos de 6 núcleos lógicos en el equipo, el emulador usa **uno solo** e ignora `hw.cpu.ncore` y `-cores`. El log dice
"Running on a system with less than 6 logical cores. Setting number of virtual cores to 1". Lo que funciona es pasárselo a QEMU, al
final del comando: `-qemu -smp 3`. Comprobar con `adb shell nproc`.

### Arranque rápido

`emulator -avd <nombre> -port 5580 -no-boot-anim -no-audio -no-metrics -qemu -smp 3`: arranque en frío en 68 s.

`-port 5580` da el serial fijo `emulator-5580`. El puerto tiene que ser par.

### Claves útiles de `config.ini`

| Clave | Valor ligero |
|---|---|
| `hw.lcd.width`, `hw.lcd.height`, `hw.lcd.density` | 720, 1616, 280 |
| `hw.gpu.mode` | `host` |
| `hw.ramSize` | 4096 |
| `vm.heapSize` | 512 |
| `hw.camera.back`, `hw.camera.front` | `none` |
| `hw.audioInput` | `no` |
| `showDeviceFrame`, `skin.dynamic` | `no` |
| `skin.name`, `skin.path` | `720x1616`, `_no_skin` |

Después de cambiar la pantalla hay que arrancar en frío (`-no-snapshot-load`). Los datos se conservan. `emuctl` lo hace solo cuando
`config.ini` es más nuevo que `snapshots/default_boot/snapshot.pb`.

Al apagar un emulador que no terminó de arrancar, guarda la instantánea a medio arranque y la retoma la próxima vez. Para no volver a un
arranque atascado, `emuctl` actualiza la fecha de `config.ini` y el siguiente es en frío.

En los plegables (`hw.sensor.hinge=yes`) la bisagra está en píxeles de la pantalla original: no cambiarla.

`hw.gpu.mode=auto` puede elegir dibujo por software (SwiftShader). En el equipo de prueba, una tableta de 2560x1600 no terminó de
arrancar en 6 minutos: casi todo el tiempo se fue en `composer3-service.ranchu`. Usar `host`. Si un arranque
pasa de 2 minutos en `auto`, `emuctl` sugiere el perfil ligero.

### Play Store, Google APIs o código abierto

Sale de la carpeta de la imagen y de `tag.ids`: `playstore`, `google_apis` o `google-tv`, y `default` o `aosp*`. `android-desktop` y `android-tv`
no lo dicen. No mirar si está `com.android.vending`: puede existir sin ser la tienda. En Genymotion no hay etiqueta; con el dispositivo
encendido se consultan los paquetes `com.google.android.gms` y `com.android.vending`.

### Crear, duplicar y borrar

- `avdmanager create avd` deja `hw.gpu.enabled=no`, `hw.gpu.mode=auto`, 2 GB y sin teclado: `emuctl` lo corrige al crear. Necesita Java; sirve el de
  Android Studio (`Contents/jbr/Contents/Home`).
- `avdmanager` no duplica. Se copia la carpeta `.avd` con clonado de APFS: los `.qcow2` apuntan a su base con ruta relativa. Si alguna fuera
  absoluta, la copia dependería del original y `emuctl` no la hace.
- Primer arranque de un Pixel 9 nuevo con Android 17: 2 min 23 s.

### Modos de arranque

`-no-window` y `-no-audio` cargan la misma instantánea que el arranque normal (7 y 8 s en `Pixel_Tablet`). No usar `-no-snapshot-save`:
según la ayuda del emulador, abandona los cambios de la sesión.

### Mando de Android TV

- Teclas: `input keyevent <código>`. Admite varios códigos en una llamada: 1 tardó 0,7 s y 3 tardaron 1,7 s en `Television_4K`.
- Texto: `input text`, solo ASCII; los espacios se escriben `%s`. Las comillas simples evitan que el shell del dispositivo lo interprete.
- Ink 8 descarta los eventos del ratón: se leen de `stdin` (modo SGR, `ESC[?1000h` y `ESC[?1006h`) y hay que desactivarlos al salir.

### 16 KB

`tag.ids` contiene `page_size_16kb` y la imagen termina en `ps16k`. Confirmar con `adb shell getconf PAGE_SIZE` = 16384.

### Límite conocido

En ese equipo, con Android 17 y `hw.gpu.mode=host`, el decodificador H.264 por hardware congela los reproductores basados en mpv.
Se evita con decodificación por software en la app.

## Genymotion

- `gmtool` en `/Applications/Genymotion.app/Contents/MacOS/gmtool`.
- Lista: `gmtool --format json admin list` → `instances[]` con `name`, `state`, `adb_serial` y `recipe.osimage`.
- `admin start <nombre>` (`--coldboot`, `--no-wait`), `admin stop`, `admin wait`.
- `admin edit`: `--width`, `--height`, `--density` (lista cerrada), `--nbcpu` 1-4, `--ram` 256-8192. El dispositivo debe estar
  apagado (código 12 si no).
- **Licencia:** `admin details` responde con el código 14, `LICENSE_REQUIRED`, sin licencia, igual que `edit`, `clone`, `delete` y
  `hwprofiles`. `list`, `start` y `stop` funcionan. Sin licencia no se puede ni leer la configuración: el menú manda a la app de Genymotion.
- Varios dispositivos apagados muestran el mismo `adb_serial`: identificar por `uuid`, no por serial.
- `state` pasa a `on` antes de que Android termine de arrancar: confirmar con `sys.boot_completed`.
- Pantalla: `list` no la incluye y sin licencia no se conoce con el dispositivo apagado; encendido, `wm size` y `nproc` por adb.
- Trae su propio adb. Si es más viejo que el del SDK, los dos se pelean por el servidor; se configura en Settings → ADB.

## iOS (solo macOS con Xcode)

Listado, `boot` y `shutdown` comprobados; el resto, por probar.

- `xcrun simctl list devices --json`, `simctl boot <udid>`, `simctl shutdown <udid>`, `open -a Simulator`.
- Un simulador con `isAvailable: false` no tiene su runtime instalado y no arranca: no se lista.
- Pantalla: `mainScreenWidth`, `mainScreenHeight` y `mainScreenWidthDPI` en `Contents/Resources/profile.plist` del `bundlePath`
  de cada tipo de dispositivo.
- `simctl create <nombre> <tipo> <runtime>`, `simctl clone`, `simctl delete`, `simctl erase`.
