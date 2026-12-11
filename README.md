# 📝 To-Do List App

Aplicación para gestionar tareas y categorías, desarrollada con **Angular 22** e **Ionic 9**, siguiendo **Clean Architecture**. Se compila para Android con **Cordova** y usa **Firebase Remote Config** para activar o desactivar funcionalidades en tiempo real, sin publicar una nueva versión.

- 🌐 **App web:** [to-do-list-2698a.web.app](https://to-do-list-2698a.web.app)
- 📱 **APK para Android:** [apk/mis-tareas.apk](apk/mis-tareas.apk)
- 🖼️ **Evidencias:** [docs/evidencias](docs/evidencias)
- 🎥 **Video de la demo:** [YouTube](https://www.youtube.com/watch?v=rG9D0bAxWoc)

---

## 🚀 Características

**Tareas**

- Crear, editar, completar y eliminar tareas.
- Fecha opcional y categoría opcional por tarea.
- Pestañas **Todas**, **Pendientes** y **Completadas**, con contador.
- Búsqueda por nombre y filtro por categoría, combinables entre sí.

**Categorías**

- Crear, editar, eliminar y buscar categorías.
- Cada categoría tiene un color propio que se repite en sus tareas.
- Al eliminar una categoría, sus tareas quedan sin categoría.

**Experiencia de uso**

- Confirmación antes de eliminar.
- Mensajes guía cuando una lista está vacía o una búsqueda no tiene resultados.
- Diseño adaptado a móvil (desde 320 px) y escritorio.
- Ícono adaptativo de Android y pantalla de inicio con el logo de la app.

**Datos y configuración**

- Los datos se guardan en el dispositivo (`localStorage`) y se conservan al cerrar la app.
- 8 feature flags de Firebase Remote Config, aplicados en tiempo real.

---

## 📱 Compatibilidad

| Plataforma | Cómo se usa |
|---|---|
| **Android** | APK generado con Cordova, probado en Android 16 |
| **iOS** | Compilado con Cordova, probado en el simulador de iPhone 17 (iOS 26.5) |
| **Web** | Cualquier navegador moderno, en local o en [Firebase Hosting](https://to-do-list-2698a.web.app) |

---

## 🧱 Arquitectura

El proyecto separa responsabilidades en cuatro capas. Las capas internas no dependen de Angular ni de Ionic:

```
src/app/
├── domain/            → Modelos (Task, Category, TaskStatus) y utilidades puras
├── application/       → Puertos (interfaces de repositorio) y servicios de aplicación
├── infrastructure/    → Adaptadores de localStorage y servicio de feature flags
└── presentation/      → Páginas, modales y componentes de Ionic
    ├── tabs/          → Navegación inferior
    ├── tasks/         → Lista de tareas y modales de crear/editar
    ├── categories/    → Lista de categorías y modales de crear/editar
    └── shared/        → Utilidades de presentación (color de categoría)
```

- **domain:** `task.model.ts`, `category.model.ts`, `task-status.enum.ts`, `text-search.ts`.
- **application:** `task.repository.ts` y `category.repository.ts` definen los puertos; `TaskService` y `CategoryService` exponen el estado con *signals*.
- **infrastructure:** `LocalStorageTaskRepository` y `LocalStorageCategoryRepository` implementan los puertos; `FeatureFlagsService` encapsula Remote Config.
- **presentation:** componentes *standalone* que solo hablan con los servicios de aplicación.

Cambiar `localStorage` por otra fuente de datos (por ejemplo, una API) solo requiere un nuevo adaptador en `infrastructure`.

---

## 📦 Tecnologías

| Tecnología | Versión | Uso |
|---|---|---|
| Angular | 22 | Framework principal (componentes *standalone* y *signals*) |
| Ionic | 9 | Componentes de interfaz móvil |
| Cordova (cordova-android) | 15 | Compilación del APK |
| Cordova (cordova-ios) | 8 | Compilación para iOS |
| Firebase JS SDK | 13 | Remote Config (feature flags) y Hosting |
| TypeScript | 6 | Lenguaje |
| Jasmine + Karma | 7 / 6 | Pruebas unitarias |
| ESLint + Prettier | 10 / 3 | Linting y formato |

---

## 🔥 Firebase Remote Config

La app lee 8 flags booleanos al iniciar y luego escucha cambios en tiempo real: al publicar un cambio en la consola de Firebase, la interfaz se actualiza en segundos.

| Flag | Qué controla |
|---|---|
| `enable_add_task` | Botón para crear tareas |
| `enable_complete_task` | Marcar tareas como completadas |
| `enable_edit_task` | Botón para editar tareas |
| `enable_delete_task` | Botón para eliminar tareas |
| `enable_task_categories` | Categorías: pestaña, asignación a tareas y filtro |
| `enable_add_category` | Botón para crear categorías |
| `enable_edit_category` | Botón para editar categorías |
| `enable_delete_category` | Botón para eliminar categorías |

- **Valores por defecto:** todos en `false`. Si no hay conexión la primera vez, la app abre en modo de solo lectura en lugar de fallar.
- **Intervalo de descarga:** 1 hora en producción y 0 en desarrollo. Las actualizaciones en tiempo real no esperan ese intervalo.
- **Plantilla:** [`remoteconfig.template.json`](remoteconfig.template.json) documenta los 8 parámetros con su descripción.

**Ejemplo:** al desactivar `enable_delete_task` en la consola de Firebase, los botones de eliminar desaparecen en segundos, sin recargar la app. Al volver a activarlo, reaparecen. Este efecto se muestra en el video de demostración.

### Configurar otro proyecto de Firebase

1. Crea un proyecto en [Firebase](https://console.firebase.google.com) y registra una app web.
2. Copia su configuración en `src/environments/environment.ts` y `src/environments/environment.prod.ts`:

   ```ts
   export const environment = {
     production: false,
     firebase: {
       apiKey: '',
       authDomain: '',
       projectId: '',
       storageBucket: '',
       messagingSenderId: '',
       appId: '',
     },
   };
   ```

3. Crea los 8 parámetros de la tabla en Remote Config (tipo booleano) y publícalos.

---

## ⚙️ Requisitos

| Herramienta | Versión usada | Para qué |
|---|---|---|
| Node.js | 24 | Todo el proyecto |
| Cordova CLI | 13 (`npm install -g cordova`) | Compilar para Android |
| JDK | 17 o superior (probado con 21) | Compilar para Android |
| Android SDK | Plataforma 36 y build-tools 36 | Compilar para Android |
| Gradle | 8 o superior | Compilar para Android |
| Xcode | 26 (solo en macOS) | Compilar para iOS |
| Firebase CLI | `npm install -g firebase-tools` | Solo para desplegar la web |

La forma más simple de obtener el JDK y el Android SDK es instalar **Android Studio**. Después hay que definir estas variables de entorno, según cómo se haga en cada sistema operativo:

| Variable | Debe apuntar a |
|---|---|
| `ANDROID_HOME` | La carpeta del Android SDK. Se ve en Android Studio → *Settings* → *Languages & Frameworks* → *Android SDK* |
| `JAVA_HOME` | La carpeta del JDK. Sirve el que trae Android Studio, en la carpeta `jbr` de su instalación |
| `PATH` | Agregar `platform-tools` y `emulator`, que están dentro de `ANDROID_HOME`, para usar `adb` y el emulador |

Para comprobar que todo quedó bien configurado:

```bash
cordova requirements android
```

Si solo falla *Android target*, instala *Android SDK Command-line Tools* desde Android Studio → *SDK Manager* → *SDK Tools*. Ese aviso no impide compilar el APK.

---

## 🛠️ Instalación y ejecución en el navegador

```bash
git clone https://github.com/ydpard43/To_Do_List.git
cd To_Do_List
npm install
npm start
```

Esto levanta un servidor de desarrollo **en tu computadora**: la app se abre en `http://localhost:4200` y solo funciona mientras el comando siga corriendo. Para probarla sin instalar nada, usa la versión publicada en [to-do-list-2698a.web.app](https://to-do-list-2698a.web.app).

---

## 📲 Compilación para Android (Cordova)

1. Agrega la plataforma Android (la carpeta `platforms/` no se versiona):

   ```bash
   cordova platform add android
   ```

2. Compila la app web y genera el APK:

   ```bash
   npm run build:android
   ```

   El APK queda en `platforms/android/app/build/outputs/apk/debug/app-debug.apk`.

3. Ejecuta la app en un **emulador**. Crea uno desde Android Studio → *Device Manager* y luego:

   ```bash
   cordova emulate android
   ```

4. O ejecútala en un **dispositivo físico**. Activa *Opciones de desarrollador* → *Depuración USB*, conecta el teléfono y:

   ```bash
   cordova run android --device
   ```

También puedes instalar un APK ya generado con `adb`:

```bash
adb install -r platforms/android/app/build/outputs/apk/debug/app-debug.apk
```

### Instalar el APK incluido

El repositorio incluye el APK listo para instalar en [apk/mis-tareas.apk](apk/mis-tareas.apk).

1. Descarga el apk.
2. Ábrelo en el teléfono y permite la instalación de apps de origen desconocido.

El APK está firmado con la clave de depuración, para instalarlo y probarlo.

---

## 🍎 Compilación para iOS (Cordova)

Se necesita una Mac con Xcode.

1. Agrega la plataforma iOS:

   ```bash
   cordova platform add ios
   ```

2. Compila la app web y ejecútala en el **simulador**:

   ```bash
   npm run build
   cordova emulate ios --target="iPhone-17, 26.5"
   ```

   Para ver los simuladores disponibles usa `cordova run ios --list --emulator`.

Para instalarla en un iPhone físico, abre `platforms/ios/App.xcworkspace` en Xcode, conecta el teléfono y ejecútala desde ahí.

---

## 🌐 Despliegue web (Firebase Hosting)

```bash
firebase login
npm run deploy:web
```

[`firebase.json`](firebase.json) redirige todas las rutas a `index.html`, guarda en caché por un año los archivos con hash (JS y CSS) y sirve el HTML sin caché, para que cada despliegue se vea al instante.

---

## 🧪 Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm start` | Servidor de desarrollo (`ng serve`) |
| `npm run build` | Compila la app web en `www/` |
| `npm run build:android` | Compila la app web y genera el APK con Cordova |
| `npm run deploy:web` | Compila y publica la app en Firebase Hosting |
| `npm run test:unit` | Pruebas unitarias (Karma + Jasmine) |
| `npm run lint` | ESLint, verificación de tipos y Prettier |
| `npm run lint:fix` | Corrige automáticamente lo que ESLint y Prettier permitan |

---

## 🔀 Flujo de trabajo con Git

- Una rama por funcionalidad (`feature/add-task`, `feature/edit-category`, `feature/search-and-filter`, etc.), integrada a `main` mediante *pull request*.
- Mensajes de commit con el formato *Conventional Commits* (`feat:`, `fix:`, `chore:`, `docs:`).
- Cada funcionalidad tiene sus pruebas unitarias.

---

## 📋 Cambios realizados

Resumen de lo implementado para la prueba técnica, en el orden del historial de commits:

1. **Base del proyecto:** Ionic + Angular *standalone*, alias `@app` y `@env`, ESLint y Prettier.
2. **Firebase Remote Config:** `FeatureFlagsService`, con valores por defecto y manejo de errores.
3. **Tareas:** listar, crear (con fecha opcional), completar, eliminar con confirmación y editar.
4. **Categorías:** listar, crear, editar y eliminar; al eliminar una categoría, sus tareas quedan sin categoría.
5. **Asignación de categorías** a las tareas, desde los modales de crear y editar.
6. **Búsqueda y filtros:** búsqueda de tareas y categorías, filtro por categoría y pestañas por estado con contador.
7. **Rediseño de la interfaz:** tarjetas, encabezado con logo y fecha, colores por categoría, mensajes de estado vacío, modales y alertas renovados, y diseño responsive.
8. **Android con Cordova:** configuración de `cordova-android`, ícono adaptativo, ícono monocromático y pantalla de inicio.
9. **Flags en tiempo real** con `onConfigUpdate`.
10. **Firebase Hosting** y plantilla de Remote Config.
11. **Evidencias** capturadas en el emulador de Android.

---

## 🖼️ Evidencias

Capturas de la app en un emulador de Android. Todas están en [docs/evidencias](docs/evidencias).

De izquierda a derecha: Inicio, tareas creadas, filtro por categoría, confirmar eliminación, nueva tarea, categorías, editar categoría, tras reiniciar la app.

<p>
  <img src="docs/evidencias/01-inicio-vacio.png" width="180" alt="Inicio" title="Inicio">
  <img src="docs/evidencias/12-tareas-creadas.png" width="180" alt="Tareas creadas" title="Tareas creadas">
  <img src="docs/evidencias/17-filtro-categoria-trabajo.png" width="180" alt="Filtro por categoría" title="Filtro por categoría">
  <img src="docs/evidencias/21-tarea-eliminar-alerta.png" width="180" alt="Confirmar eliminación" title="Confirmar eliminación">
  <img src="docs/evidencias/11-tarea-modal-completo.png" width="180" alt="Nueva tarea" title="Nueva tarea">
  <img src="docs/evidencias/04-categorias-creadas.png" width="180" alt="Categorías" title="Categorías">
  <img src="docs/evidencias/05-categoria-editar.png" width="180" alt="Editar categoría" title="Editar categoría">
  <img src="docs/evidencias/23-tras-reiniciar.png" width="180" alt="Tras reiniciar la app" title="Tras reiniciar la app">
</p>
