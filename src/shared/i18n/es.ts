import type {Messages} from './en.js';

/** Every text of the interface in Spanish. */
export const es: Messages = {
  states: {
    off: 'apagado',
    starting: 'iniciando',
    on: 'encendido',
    stopping: 'apagando',
    duplicating: 'duplicando',
    removing: 'borrando',
  },
  flavors: {
    'play-store': 'Play Store',
    'google-apis': 'Google APIs',
    'open-source': 'Open source',
  },
  list: {
    all: 'Todos',
    summary: (total, running) => `${total} dispositivos, ${running} en marcha`,
    loading: 'buscando dispositivos...',
    search: 'Buscar:',
    empty: 'No hay dispositivos para mostrar.',
    nothingInstalled:
      'Instala Android Studio, Genymotion o Xcode para ver dispositivos aquí.',
    failure: (provider, reason) =>
      `No se pudieron leer los dispositivos de ${provider}: ${reason}`,
    confirmStop: name =>
      `¿Apagar ${name}? Pulsa s para apagarlo o cualquier otra tecla para cancelar`,
    confirmStart: {
      'too-many-devices': name =>
        `Ya hay otros dispositivos en marcha y tu equipo podría ir lento. Pulsa s para abrir ${name} de todos modos o cualquier otra tecla para cancelar`,
      busy: name =>
        `Tu equipo está muy ocupado y tardaría en arrancar. Pulsa s para abrir ${name} de todos modos o cualquier otra tecla para cancelar`,
    },
    stillStarting: name => `${name} todavía se está iniciando`,
    stillStopping: name => `${name} todavía se está apagando`,
    stillBusy: name => `Espera a que termine ${name}`,
    confirmRemove: name =>
      `¿Borrar ${name} con sus apps y datos? No se puede deshacer. Pulsa s para borrarlo o cualquier otra tecla para cancelar`,
    copyNameLabel: 'Nombre de la copia:',
    cannotDuplicate: provider =>
      `Los dispositivos de ${provider} no se pueden duplicar desde aquí`,
    cannotRemove: provider =>
      `Los dispositivos de ${provider} no se pueden borrar desde aquí`,
    stopToDuplicate: name => `Apaga ${name} antes de duplicarlo`,
    stopToRemove: name => `Apaga ${name} antes de borrarlo`,
    notConfigurable: provider =>
      `Los dispositivos de ${provider} todavía no se pueden configurar aquí`,
    remoteOnlyTv: 'El mando es solo para dispositivos Android TV',
    remoteStartFirst: name => `Abre ${name} primero para usar su mando`,
    onlyNormalStart: provider =>
      `Los dispositivos de ${provider} solo se abren de forma normal`,
    alreadyStarted: name => `Apaga ${name} antes de abrirlo de otra forma`,
    configureInGenymotion:
      'Genymotion solo permite cambiar la configuración desde otras herramientas con licencia. Hazlo en la app de Genymotion',
    stopFirst: name => `Apaga ${name} antes de cambiar su configuración`,
  },
  details: {
    density: dpi => ` a ${dpi} dpi`,
    pages: kilobytes => `páginas de ${kilobytes} KB`,
    cores: count => `${count} ${count === 1 ? 'núcleo' : 'núcleos'}`,
  },
  hints: {
    move: 'mover',
    start: 'abrir',
    stop: 'apagar',
    startWith: 'opciones para abrir',
    configure: 'configurar',
    remote: 'mando',
    search: 'buscar',
    filter: 'filtrar',
    refresh: 'actualizar',
    quit: 'salir',
    keepResults: 'ver resultados',
    cancelSearch: 'cancelar búsqueda',
    change: 'cambiar',
    lightProfile: 'perfil ligero (más rápido)',
    restore: 'restaurar original',
    save: 'guardar',
    back: 'volver',
    choose: 'elegir',
    create: 'crear',
    createDevice: 'nuevo dispositivo',
    duplicate: 'duplicar',
    remove: 'borrar',
    cancel: 'cancelar',
  },
  power: {
    starting: name => `Abriendo ${name}`,
    stopping: name => `Apagando ${name}`,
    ready: name => `${name} está listo`,
    off: name => `${name} está apagado`,
    startFailed: (name, reason) => `No se pudo abrir ${name}: ${reason}`,
    stopFailed: (name, reason) => `No se pudo apagar ${name}: ${reason}`,
    tryLightProfile:
      'Podría arrancar más rápido sin los gráficos en «Automático»: apágalo y configúralo (c) en el menú con el perfil ligero (l)',
    duplicated: (name, copy) => `${name} duplicado como ${copy}`,
    removed: name => `${name} borrado`,
    duplicateFailed: (name, reason) => `No se pudo duplicar ${name}: ${reason}`,
    removeFailed: (name, reason) => `No se pudo borrar ${name}: ${reason}`,
    already: (name, state) => `${name} ya está ${state}`,
  },
  settings: {
    title: name => `Configuración de ${name}`,
    reading: 'Leyendo la configuración...',
    saving: 'Guardando...',
    changed: 'cambiado',
    lightProfile: 'Perfil ligero',
    confirmDiscard:
      '¿Salir sin guardar? Pulsa s para salir o cualquier otra tecla para seguir',
    confirmRestore:
      '¿Volver a la configuración original? Pulsa s para restaurarla o cualquier otra tecla para cancelar',
    saved: name =>
      `${name} guardado. Los cambios se aplican la próxima vez que se abra`,
    restored: name => `${name} volvió a su configuración original`,
    on: 'Sí',
    off: 'No',
    screen: 'Pantalla',
    screenHint:
      'Con menos píxeles va más fluido. El contenido conserva su tamaño.',
    memory: 'Memoria',
    memoryHint: 'Se toma de tu equipo mientras el dispositivo está abierto.',
    cores: 'Núcleos',
    coresHint: 'Siempre queda un núcleo libre para tu equipo.',
    graphics: 'Gráficos',
    graphicsHint:
      'La tarjeta gráfica es lo más rápido. Usa software si ves fallos.',
    graphicsAuto: 'Automático',
    graphicsHost: 'Tarjeta gráfica del equipo',
    graphicsSoftware: 'Software (lento, más compatible)',
    cameras: 'Cámaras',
    camerasHint:
      'Las cámaras simuladas gastan procesador cuando una app las abre.',
    microphone: 'Micrófono',
    microphoneHint:
      'Permite que el dispositivo escuche por el micrófono de tu equipo.',
  },
  create: {
    title: 'Nuevo dispositivo',
    system: 'Sistema:',
    model: 'Modelo:',
    name: 'Nombre:',
    search: {
      system: 'Elige el sistema o escribe para buscar:',
      model: 'Elige el modelo o escribe para buscar:',
    },
    loading: 'Buscando los sistemas descargados...',
    empty: 'No hay coincidencias.',
    creating: name => `Creando ${name}...`,
    created: name => `${name} creado. Pulsa Enter para abrirlo`,
    nameTaken: name => `Ya hay un dispositivo llamado ${name}`,
  },
  startModes: {
    normal: {label: 'Normal', hint: 'Sigue donde lo dejaste, si puede.'},
    cold: {
      label: 'En frío',
      hint: 'Arranca Android desde cero: tarda más, pero arregla un dispositivo en mal estado. Conserva tus datos.',
    },
    silent: {label: 'Sin sonido', hint: 'Sin sonido ni micrófono.'},
    headless: {
      label: 'Sin ventana',
      hint: 'Sin ventana ni sonido, para pruebas automáticas. Apágalo desde aquí.',
    },
  },
  remote: {
    title: name => `Mando de ${name}`,
    ok: 'aceptar',
    back: 'atrás',
    home: 'inicio',
    spaceKey: 'Espacio',
    playPause: 'reproducir o pausar',
    volume: 'volumen',
    mute: 'silenciar',
    power: 'encender o apagar la pantalla',
    typeText: 'escribir texto',
    mouse: 'También puedes hacer clic en los botones',
    text: 'Texto:',
    send: 'enviar',
    cancel: 'cancelar',
    sent: text => `Enviado: ${text}`,
    unreachable: name => `${name} no responde. Comprueba que siga encendido`,
  },
  table: {
    name: 'NOMBRE',
    state: 'ESTADO',
    system: 'SISTEMA',
    google: 'GOOGLE',
    screen: 'PANTALLA',
    pages: 'PÁGINAS',
    cores: 'NÚCLEOS',
    serial: 'SERIAL',
    provider: 'PROVEEDOR',
  },
  cli: {
    usage: `Uso: emuctl [comando]

Sin comando abre un menú interactivo.

Comandos:
  list [--json]   Muestra los dispositivos de Android Studio, Genymotion e iOS
  start <nombre>  Abre un dispositivo y espera a que esté listo
  stop <nombre>   Apaga un dispositivo

Opciones de start (solo Android Studio):
  --cold          Arranca desde cero y conserva los datos
  --silent        Sin sonido
  --headless      Sin ventana ni sonido

Opciones:
  -h, --help      Muestra esta ayuda

<nombre> es el nombre o el id del dispositivo.`,
    needsTerminal: 'El menú necesita una terminal interactiva.',
    noDevices: 'Todavía no hay dispositivos.',
    nothingInstalled: `No se encontró ningún emulador. Instala al menos uno:
  Android Studio  https://developer.android.com/studio
  Genymotion      https://www.genymotion.com/product-desktop/download/
  Xcode           https://developer.apple.com/xcode/
Si el SDK de Android está en otra carpeta, pon su ruta en ANDROID_HOME.`,
    unknownCommand: command => `Comando desconocido: ${command}`,
    invalidOption: option => `Opción no válida: ${option}`,
    unexpectedArgument: argument => `Argumento inesperado: ${argument}`,
    jsonOnlyWithList: '--json solo funciona con list',
    modeOnlyWithStart: option => `${option} solo funciona con start`,
    oneModeOnly: 'Usa solo una opción: --cold, --silent o --headless',
    whichDevice: command => `¿Qué dispositivo? emuctl ${command} <nombre>`,
    noSuchDevice: name =>
      `No hay ningún dispositivo llamado "${name}". Míralos con: emuctl list`,
    severalDevices: name =>
      `Hay varios dispositivos llamados "${name}". Usa el id:`,
  },
  errors: {
    notInstalled: tool => `${tool} no está instalado`,
    noAvdManager:
      'Para crear dispositivos Android, instala «Android SDK Command-line Tools» desde el SDK Manager de Android Studio',
    stopFirst: 'Apaga el dispositivo primero',
    disksNotCopyable:
      'Sus discos apuntan a una carpeta fija, así que la copia dependería del original',
    emulatorClosed: 'El emulador se cerró antes de que Android arrancara',
    stillBooting: (duration, log) =>
      `Android sigue arrancando después de ${duration}. Registro: ${log}`,
    stillClosing: serial => `${serial} todavía se está cerrando`,
    exited: (tool, code) => `${tool} terminó con el código ${code}`,
    timedOut: (tool, duration) => `${tool} no respondió en ${duration}`,
    killed: (tool, signal) => `${tool} fue detenido por ${signal}`,
    languageNotSaved: reason => `No se pudo guardar el idioma: ${reason}`,
  },
};
