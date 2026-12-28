# emuctl

[English](README.md)

Emuladores de Android, dispositivos de Genymotion y simuladores de iOS en un solo menú de terminal: ábrelos, apágalos, hazlos más rápidos,
crea otros nuevos y hasta usa un mando de televisor.

![El menú de emuctl con dispositivos de Android e iOS](docs/images/menu.es.png)

- **Todo en una lista** que se actualiza sola, con el sistema, la pantalla y la configuración guardada de cada dispositivo.
- **Emuladores más rápidos** con una tecla: el perfil ligero usa tu tarjeta gráfica y menos píxeles.
- **Todos los núcleos que pidas**: en equipos con menos de 6 núcleos lógicos el emulador de Android usa solo uno, y `emuctl` lo corrige.
- **Crea, duplica y borra** dispositivos sin abrir Android Studio ni Xcode.
- **Un mando para Android TV**, con teclado y ratón.
- En español e inglés, y con comandos para scripts.

## Instalación

```sh
git clone https://github.com/AngelKrak/emuctl.git
cd emuctl
npm install
npm run build
npm link
```

Necesitas:

- macOS y Node.js 22 o más nuevo.
- Al menos uno de estos: Android Studio, Genymotion o Xcode. Los que no tengas no aparecen.
- Para crear dispositivos Android, «Android SDK Command-line Tools», desde el SDK Manager de Android Studio.

El SDK de Android se busca en `ANDROID_HOME`, en `ANDROID_SDK_ROOT` o en su carpeta habitual.

## Uso

```sh
emuctl
```

Las teclas disponibles se ven siempre abajo:

| Tecla | Acción |
|---|---|
| `↑` `↓` | Moverse |
| `Enter` | Abrir el dispositivo, o apagarlo si está en marcha o arrancando (pregunta antes) |
| `o` | Abrirlo una vez de otra forma |
| `c` | Configurarlo |
| `m` | Abrir el mando de un Android TV encendido |
| `n` | Crear un dispositivo |
| `d` | Duplicarlo con sus apps y datos |
| `x` | Borrarlo (pregunta antes) |
| `/` | Buscar por nombre, sistema o software de Google (`play store`, `google apis`, `open source`) |
| `Tab` | Filtrar por Android Studio, Genymotion o iOS |
| `r` | Actualizar ahora (también se actualiza solo) |
| `i` | Cambiar entre español e inglés |
| `q` | Salir; los dispositivos abiertos siguen en marcha |

### Qué funciona con cada uno

| | Android Studio | Genymotion | iOS |
|---|---|---|---|
| Listar, abrir y apagar | ✓ | ✓ | ✓ |
| Crear, duplicar y borrar | ✓ | | ✓ |
| Configurar y abrir de otras formas | ✓ | | |
| Mando de televisor | ✓ | | |

Genymotion solo permite crear, cambiar o borrar sus dispositivos desde otras herramientas con una licencia de pago.

### Configuración

Pulsa `c` sobre un dispositivo apagado de Android Studio para cambiar la pantalla, la memoria, los núcleos, los gráficos, las cámaras y el
micrófono. Elige cada valor con `←` `→` y guarda con `Enter`.

- `l` elige el perfil ligero, que hace que el dispositivo vaya más rápido.
- `o` vuelve a la configuración original: se guarda una copia antes del primer cambio.

Si un dispositivo tarda más de dos minutos en arrancar con los gráficos en automático, `emuctl` sugiere el perfil ligero. También avisa antes
de abrir más dispositivos de los que tu equipo puede manejar bien.

### Otras formas de abrir

Pulsa `o` sobre un dispositivo apagado de Android Studio. La elección vale solo para esa vez y conserva tus datos:

| Modo | Para qué |
|---|---|
| Normal | Sigue donde lo dejaste |
| En frío | Arranca Android desde cero: tarda más, pero arregla un dispositivo en mal estado |
| Sin sonido | Sin sonido ni micrófono |
| Sin ventana | Para pruebas automáticas; se apaga desde `emuctl` |

El primer arranque de un dispositivo siempre es lento, a veces de varios minutos. Los siguientes tardan segundos.

### Dispositivos nuevos

Pulsa `n`, elige el sistema y el modelo, y ponle un nombre. Ofrece los sistemas que ya descargaste con Android Studio o Xcode. Los
dispositivos Android nuevos usan tu tarjeta gráfica desde el principio.

### Mando para Android TV

![El mando para Android TV](docs/images/remote.es.png)

Pulsa `m` sobre un Android TV o Google TV encendido. Usa el teclado o haz clic en los botones. Pulsa `t` para escribir texto, sin acentos
porque Android no los recibe por esta vía.

### Scripts

```sh
emuctl list --json                # los valores desconocidos son null
emuctl start <nombre>             # espera a que el dispositivo esté listo
emuctl start <nombre> --headless  # o --cold, --silent; solo Android Studio
emuctl stop <nombre>
```

`<nombre>` es el nombre o el id del dispositivo.

### Idioma

Usa el idioma de la terminal o del sistema hasta que pulses `i`. Esa elección se guarda en `~/.config/emuctl/preferences.json`; borra el
archivo para volver a detectarlo.

## Desarrollo

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

Lo que se sabe de cada emulador está en [docs/EMULATORS.md](docs/EMULATORS.md), y lo que viene después, en [docs/PLAN.md](docs/PLAN.md).

## Licencia

[MIT](LICENSE)
