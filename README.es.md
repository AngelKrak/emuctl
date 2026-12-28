# emuctl

[English](README.md)

Lista, configura y abre emuladores de Android, dispositivos de Genymotion y simuladores de iOS desde un solo lugar en la terminal.

> En desarrollo y sin publicar todavía. El plan está en [docs/PLAN.md](docs/PLAN.md).

```
 ❯ ● encendido  Pixel 9            Android 17   Google APIs
   ○ apagado    Television (4K)    Android 16   Google APIs
   ○ apagado    iPhone 17e         iOS 26.3
```

## Uso

```sh
emuctl
```

Abre un menú con todos los dispositivos en una sola lista. Las teclas disponibles se ven siempre abajo:

| Tecla | Acción |
|---|---|
| `↑` `↓` | Moverse |
| `Enter` | Abrir el dispositivo, o apagarlo si está en marcha o arrancando (pregunta antes) |
| `o` | Abrir una vez de otra forma un dispositivo de Android Studio: en frío, sin sonido o sin ventana |
| `c` | Configurar: pantalla, memoria, núcleos, gráficos, cámaras y micrófono |
| `m` | Abrir el mando de un Android TV encendido |
| `n` | Crear un dispositivo de Android Studio o un simulador de iOS con un sistema ya descargado |
| `d` | Duplicar un dispositivo apagado con sus apps y datos |
| `x` | Borrar un dispositivo apagado (pregunta antes) |
| `/` | Buscar por nombre, sistema o software de Google (`play store`, `google apis`, `open source`) |
| `Tab` | Filtrar por Android Studio, Genymotion o iOS |
| `r` | Actualizar ahora (también se actualiza solo) |
| `i` | Cambiar entre español e inglés |
| `q` | Salir; los dispositivos abiertos siguen en marcha |

La lista se actualiza sola, también cuando abres o apagas un dispositivo por otro lado. El menú avisa antes de abrir más dispositivos de los
que el equipo puede manejar bien, o si está muy ocupado. Si un dispositivo de Android Studio tarda más de dos minutos en arrancar con los
gráficos en automático, `emuctl` sugiere el perfil ligero.

### Configuración

La lista muestra la configuración guardada del dispositivo seleccionado.

En la pantalla de configuración, elige cada valor con `←` `→` y guarda con `Enter`. Pulsa `l` para el perfil ligero, que hace que el dispositivo
vaya más rápido, y `o` para volver a la configuración original: se guarda una copia antes del primer cambio.

Solo se pueden configurar los dispositivos de Android Studio, y tienen que estar apagados. Genymotion solo permite crear, cambiar o borrar sus
dispositivos desde otras herramientas con una licencia de pago, así que `emuctl` los lista, los abre y los apaga.

### Mando para Android TV

Pulsa `m` sobre un Android TV o Google TV encendido para controlarlo con un mando dibujado en la terminal. Usa el teclado o haz clic en sus
botones; las teclas se ven al lado. Pulsa `t` para escribir texto, sin acentos porque Android no los recibe por esta vía.

### Idioma

Español e inglés. Usa el idioma de la terminal o del sistema hasta que pulses `i`; esa elección se guarda en
`~/.config/emuctl/preferences.json`. Borra el archivo para volver a detectarlo.

### Scripts

```sh
emuctl list --json    # los valores desconocidos son null
emuctl start <nombre>   # espera a que el dispositivo esté listo
emuctl start <nombre> --headless    # o --cold, --silent; solo Android Studio
emuctl stop <nombre>
```

`<nombre>` es el nombre o el id del dispositivo.

### Requisitos

macOS y al menos uno de estos: Android Studio, Genymotion o Xcode. El SDK de Android se busca en `ANDROID_HOME`, en `ANDROID_SDK_ROOT` o en su
carpeta habitual. Para crear dispositivos Android, instala «Android SDK Command-line Tools» desde el SDK Manager de Android Studio.

## Desarrollo

Requiere Node.js 22 o más nuevo.

```sh
npm install
npm run typecheck
npm run lint
npm test
npm run build
node dist/main.js
```
