# Lit element - Components prebuild

[English](README.md) · **Español**

> **Rama `only-frontend`:** solo el frontend, sin servidor: sin `api/`, sin `server/` y sin nada de Firebase. Se queda
> `ApiService`, listo para llamar a cualquier backend que indiques en `VITE_API_URL`. Sirve para reutilizar la
> arquitectura en otras plataformas (por ejemplo, una app de escritorio con Tauri o una app móvil) y se mantiene al día
> con [`main`](https://github.com/jesusuzcategui/basic-vite/tree/main), que tiene el proyecto completo.

Un **sistema de diseño de Web Components** flat y accesible, hecho con [Lit](https://lit.dev), inspirado en
[UIKit 3](https://getuikit.com) y con los colores de [Catppuccin](https://catppuccin.com) y siete paletas más. Incluye un
catálogo en vivo (`/docs/atomic-design`), un shell de aplicación de una sola página y un servicio HTTP (`ApiService`)
listo para hablar con cualquier backend.

También es un proyecto de práctica: cada componente tiene tests, se verifica en navegadores reales (Chromium y Firefox)
y se audita con Lighthouse sobre el build de producción.

- **24 componentes** organizados con atomic design (11 átomos, 5 moléculas, 6 organismos y 2 de layout), más utilidades
  de formularios, animación y temas.
- **8 temas de color** (oscuros y claros), todos cumplen el contraste **WCAG 2.1 AA**, comprobado con tests automáticos.
- **Lighthouse 100 / 100 / 100 / 100** (rendimiento, accesibilidad, buenas prácticas y SEO) en todas las páginas, móvil
  y escritorio.
- **1103 tests automáticos** con Vitest.
- **Reglas del diseño flat garantizadas por tests:** sin bordes redondeados, y los componentes solo usan tokens de diseño.

---

## Índice

- [Instalar como paquete](#instalar-como-paquete)
- [Lighthouse](#lighthouse)
- [Tecnologías](#tecnologías)
- [Cómo empezar](#cómo-empezar)
- [Scripts](#scripts)
- [Estructura de carpetas](#estructura-de-carpetas)
- [Sistema de diseño](#sistema-de-diseño)
- [Temas](#temas)
- [Formularios y validación](#formularios-y-validación)
- [Accesibilidad](#accesibilidad)
- [Rendimiento y SEO](#rendimiento-y-seo)
- [Servicio de API](#servicio-de-api)
- [Tests](#tests)
- [Despliegue](#despliegue)
- [Próximos pasos](#próximos-pasos)
- [Autor](#autor)
- [Más documentación](#más-documentación)

---

## Instalar como paquete

Este repositorio es un **paquete de desarrollo** que se publica en **GitHub Packages** (el registro npm de GitHub):
se instala con `npm install` desde el registro o, sin registro, desde git o desde una carpeta local. Es público y de
código abierto (licencia MIT).

- Repositorio: <https://github.com/jesusuzcategui/giselo-package-frontend> · Licencia: [MIT](LICENSE)
- Página del proyecto (GitHub Pages): <https://jesusuzcategui.github.io/giselo-package-frontend/> — en inglés por defecto y en español en <https://jesusuzcategui.github.io/giselo-package-frontend/es.html>

Los componentes están inspirados en [UIKit 3](https://getuikit.com); son una implementación propia en Web Components
con Lit, no una copia ni un fork.

### Instalación

Desde GitHub Packages (hace falta un token con `read:packages` en el `.npmrc`, también en paquetes públicos):

```bash
# .npmrc del proyecto que lo consume
@jesusuzcategui:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}

npm install @jesusuzcategui/giselo-package-frontend
```

Sin registro ni token (el repositorio es público):

```bash
# Por HTTPS
npm install github:jesusuzcategui/giselo-package-frontend

# O por SSH, fijando rama, etiqueta o commit
npm install git+ssh://git@github.com/jesusuzcategui/giselo-package-frontend.git#main

# O desde una carpeta local (npm crea un enlace simbólico: los cambios se ven al instante)
npm install ../giselo-package-frontend
```

`lit` y `@lit/context` son dependencias *peer*: se instalan en el proyecto que consume el paquete, para que haya una
sola instancia de Lit en la app.

```bash
npm install lit @lit/context
```

### Uso

```js
import '@jesusuzcategui/giselo-package-frontend';                     // registra los 24 componentes
import '@jesusuzcategui/giselo-package-frontend/styles/tokens.css';   // tokens de diseño
import '@jesusuzcategui/giselo-package-frontend/styles/themes.css';   // los 8 temas
import '@jesusuzcategui/giselo-package-frontend/icons';               // iconos por nombre (opcional)
```

```html
<ui-button variant="primary">Guardar</ui-button>
```

También se puede cargar un solo componente, o usar la API desde JavaScript:

```js
import '@jesusuzcategui/giselo-package-frontend/components/atoms/ui-button.js'; // solo <ui-button>
import { notify, setTheme, openModal, ApiService } from '@jesusuzcategui/giselo-package-frontend';
```

| Subruta | Qué expone |
|---|---|
| `@jesusuzcategui/giselo-package-frontend` | Todos los componentes y la API pública (`src/index.js`) |
| `@jesusuzcategui/giselo-package-frontend/components/*` | Un componente concreto (p. ej. `components/atoms/ui-button.js`) |
| `@jesusuzcategui/giselo-package-frontend/styles/*` | `tokens.css`, `themes.css`, `shared.js` y `breakpoints.js` |
| `@jesusuzcategui/giselo-package-frontend/icons` | Registra el conjunto de iconos por defecto (41 iconos de Lucide) |
| `@jesusuzcategui/giselo-package-frontend/icons/registry` y `/icons/lucide` | `registerIcons` y los iconos sueltos de Lucide |
| `@jesusuzcategui/giselo-package-frontend/services/*`, `/controllers/*`, `/utils/*` | Temas, `ApiService`, controllers y utilidades |

A tener en cuenta:

- El paquete se distribuye como **código fuente ESM**: el proyecto que lo consume necesita un bundler (Vite) que resuelva `lit` y los CSS.
- La tipografía del sistema es opcional: instálala en tu proyecto (`npm install @fontsource-variable/geist`) e impórtala.
- La app de documentación (`index.html`, `src/app-container.js`, `src/pages/`, `src/seo/`) no forma parte de la API pública: es el catálogo para desarrollar el paquete.
- Hay una skill para agentes en `.agents/skills/giselo-package-frontend/` (instalación, API de cada componente y guías), con la referencia generada a partir del código (`npm run skill:reference`).

### Astro

```js
// astro.config.mjs
import giseloPackageFrontend from '@jesusuzcategui/giselo-package-frontend/astro';

export default defineConfig({
  integrations: [giseloPackageFrontend({ theme: 'latte', icons: true })],
});
```

La integración inyecta en todas las páginas los estilos base, el módulo del paquete y, con `theme`, el tema antes de
pintar. Los tipos de las etiquetas `ui-*` se activan con `/// <reference types="@jesusuzcategui/giselo-package-frontend/astro/types" />`
en `src/env.d.ts`. Como Astro solo escribe atributos, las propiedades con datos van en JSON en el atributo del mismo
nombre (`options` en `ui-select`, `icon` en `ui-icon`) y los eventos se escuchan desde un `<script>`.

Si solo quieres algunos componentes, pasa `script: false` y importa en cada página lo que uses:

```astro
<script>
  import '@jesusuzcategui/giselo-package-frontend/components/atoms/ui-button.js';
  import '@jesusuzcategui/giselo-package-frontend/components/organisms/ui-modal.js';
</script>
```

Cada archivo registra su custom element y arrastra lo que necesita; la entrada principal (`@jesusuzcategui/giselo-package-frontend`)
registra los 24. El ejemplo del repositorio tiene las dos páginas: `index.astro` (paquete completo) y `about.astro`
(importación selectiva, que comprueba con `customElements.get()` qué se registró).

Ejemplo completo en el repositorio: `astro/example/` (`npm install && npm run dev`).

---

## Lighthouse

Auditado sobre el **build de producción** (`npm run build && npm run preview`).

| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
|---|---|---|---|---|
| `/` (móvil y escritorio) | 100 | 100 | 100 | 100 |
| `/docs` (móvil y escritorio) | 100 | 100 | 100 | 100 |
| `/docs/atomic-design` (móvil y escritorio) | 100 | 100 | 100 | 100 |

La accesibilidad da 100 en **los 8 temas** del catálogo.

### Cómo reproducirlo

```bash
npm run build
npm run preview          # http://localhost:4173
# y pasa Lighthouse sobre http://localhost:4173 (Chrome DevTools → Lighthouse, o la CLI)
```

> **No audites el servidor de desarrollo** (`npm run dev` o `vercel dev`). Sirve módulos sin minificar ni empaquetar,
> más las Vite DevTools (varios MB), y da puntuaciones engañosas. Para auditar un tema, usa `?theme=<id>`; por ejemplo,
> `http://localhost:4173/docs/atomic-design?theme=nord`.

---

## Tecnologías

| Área | Tecnología |
|---|---|
| Componentes | [Lit 3](https://lit.dev) (Web Components, Shadow DOM, sin decoradores) |
| Estado e inyección | [`@lit/task`](https://lit.dev/docs/data/task/) (estados asíncronos), [`@lit/context`](https://lit.dev/docs/data/context/) (inyección de dependencias) |
| Rutas | [`@lit-labs/router`](https://www.npmjs.com/package/@lit-labs/router) |
| Iconos | [Lucide](https://lucide.dev) (importados uno a uno) |
| Tipografía | [Geist](https://vercel.com/font) variable (`@fontsource-variable/geist`) |
| HTTP | [axios](https://axios-http.com), detrás de un `ApiService` |
| Build | [Vite 8](https://vite.dev) + dos plugins propios pequeños (`vite-plugins/`) |
| Estilos | CSS con variables (tokens de diseño). Sin framework de CSS |
| Tests | [Vitest 5](https://vitest.dev) + [happy-dom](https://github.com/capricorn86/happy-dom) |

---

## Cómo empezar

### Requisitos

- **Node.js 24 o superior** (desarrollado con Node 26) y npm. El router de la app de ejemplo usa `URLPattern`, que no existe en Node 22.

### Instalar y arrancar

```bash
npm install
npm run dev              # http://localhost:5173
```

El catálogo está en `/docs/atomic-design`. Sin backend, la portada indica que la API no está disponible; es lo esperado.

### Conectar con un backend

Por defecto, `ApiService` llama a `/api` en el mismo origen. Para usar otro backend, pon su URL en `.env.local` (Git lo
ignora) o en el entorno de tu build:

```bash
VITE_API_URL=https://api.ejemplo.com
```

| Variable | La usa | Descripción |
|---|---|---|
| `VITE_API_URL` | `ApiService` | Opcional. URL base del backend. Por defecto: `/api` |
| `VITE_SITE_URL` | Build | Opcional. URL pública para el canonical, Open Graph y el sitemap. En Vercel se toma sola de `VERCEL_PROJECT_PRODUCTION_URL` |

---

## Scripts

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo de Vite |
| `npm run build` | Build de producción en `dist/` (un HTML por ruta, con sitemap y robots) |
| `npm run preview` | Sirve `dist/` en `http://localhost:4173` |
| `npm test` | Todos los tests, una vez (igual que `npm run test:unit`) |
| `npm run test:watch` | Vitest en modo watch |
| `npm run test:unit` | Todos los tests, una vez |
| `npm run site:dev` | Servidor de desarrollo de la página del proyecto (`site/`) |
| `npm run site:build` | Build de la página en `site/dist/` (lo que publica GitHub Pages) |
| `npm run site:preview` | Sirve `site/dist/` |
| `npm run skill:reference` | Regenera la referencia de componentes de la skill de agentes (`.agents/skills/`) |
| `npm run astro:types` | Regenera `astro/types.d.ts` (atributos de las etiquetas `ui-*` para Astro) |
| `npm run astro:example:dev` | Servidor de desarrollo del ejemplo de Astro (`astro/example/`) |
| `npm run astro:example:build` | Build del ejemplo de Astro |
| `npm run astro:example:check` | Comprueba los tipos de las plantillas del ejemplo (`astro check`) |

---

## Estructura de carpetas

```
.
├── src/
│   ├── main.js               Punto de entrada: importa app-container
│   ├── index.js              API pública del paquete (registra los componentes y los exporta)
│   ├── app-container.js      Shell de la app: navbar, menú móvil, router, ApiService y metadatos por ruta
│   ├── pages/                home-page, docs-page, atomic-design-page (el catálogo)
│   ├── components/
│   │   ├── atoms/            ui-heading, ui-text, ui-display, ui-icon, ui-button, ui-input,
│   │   │                     ui-checkbox, ui-switch, ui-radio, ui-image, ui-skeleton
│   │   ├── molecules/        ui-select, ui-radio-group, ui-navbar-item, ui-skeleton-group, ui-code-block
│   │   ├── organisms/        ui-card, ui-carousel, ui-drawer, ui-modal, ui-navbar, ui-notification,
│   │   │                     dialog-base (común a drawer y modal), modal-service (modales por JS)
│   │   ├── layout/           ui-container, ui-grid
│   │   ├── field.js          Obligatorio, ayuda y error de los campos
│   │   └── form-validation.js validateForm, clearErrorsOnInput
│   ├── controllers/          drag-scroll, scroll-stops, motion, toggle (data-ui-toggle)
│   ├── services/             api-service (+ api-error, api-context), theme
│   ├── icons/                lucide.js (icono a icono), registry, index (iconos disponibles por nombre)
│   ├── seo/                  pages.js (metadatos por ruta), meta.js (etiquetas)
│   ├── utils/                escape.js (texto para atributos HTML/XML)
│   ├── styles/               tokens.css, themes.css, shared.js, breakpoints.js
│   └── style.css             Entrada global (fuente, tokens, temas y base)
├── site/                     Página del proyecto (GitHub Pages): presentación, catálogo y documentación
├── .agents/skills/           Skill para agentes: uso del paquete (SKILL.md + referencias generadas)
├── astro/                    Capa de Astro: integración, tipos generados y ejemplo mínimo
├── scripts/                  generate-reference.mjs (skill), generate-astro-types.mjs (tipos de Astro)
├── vite-plugins/             inline-css.js, seo-pages.js
├── public/                   og-image.png, imágenes de ejemplo
├── test/                     Refleja src/ (más reglas de diseño, SEO, plugins de build y config de Vercel)
├── index.html                HTML de entrada (aplica el tema guardado antes de pintar)
├── vite.config.js
└── vercel.json               Rewrites por ruta + respaldo de la SPA
```

---

## Sistema de diseño

### Principios

- **Flat y cuadrado.** Inspirado en UIKit 3: colores sólidos, bordes de 1px, sin sombras y **sin bordes redondeados**
  (`--ui-radius: 0`). Las únicas formas redondas son recortes con `clip-path`: imágenes circulares y skeletons de avatar.
- **Tokens de diseño.** Los componentes solo usan tokens semánticos (`--ui-primary`, `--ui-text`, `--ui-surface`…),
  nunca colores de la paleta. Los temas redefinen esos tokens.
- **Atomic design.** Átomos → moléculas → organismos, más primitivas de layout.
- **Primero la plataforma nativa.** `<dialog>` para las capas superpuestas, custom elements asociados a formularios
  (`ElementInternals`) para los campos, y scroll-snap con `::scroll-button` / `::scroll-marker` para el carrusel.
- **Iconos finos.** Lucide con un trazo fijo de 1px que no engorda al agrandar el icono, y puntas rectas.

### Componentes

**Átomos**

| Componente | Qué es | API principal |
|---|---|---|
| `ui-heading` | Título semántico h1–h6 | `level` |
| `ui-text` | Párrafo | `variant`: default, lead, meta, small, muted |
| `ui-display` | Titular grande y ligero (los `uk-heading-*` de UIKit) | `size`: small…2xlarge (responsivo), `level` |
| `ui-icon` | Icono de Lucide | `name`, `.icon` o `icon` (JSON), `size`, `label` |
| `ui-button` | Botón | `variant`: default, primary, secondary, danger, text · `size` · `text-case` · `type`: submit/reset · `label` · `data-ui-toggle` |
| `ui-input` | Campo de texto (asociado a formularios) | `label`, `type`, `required`, `help`, `error`, `hide-label` |
| `ui-checkbox`, `ui-switch` | Controles on/off (asociados a formularios) | `checked`, `value`, `required`, `indeterminate` (checkbox), `help`, `error` |
| `ui-radio` | Opción de radio (dentro de `ui-radio-group`) | `value`, `disabled` |
| `ui-image` | Imagen | `ratio`, `fit`, `shape` (circle, diamond, hexagon, triangle), `overlay` (dark, gradient), slot de pie de foto, carga diferida |
| `ui-skeleton` | Silueta de carga | `variant`: text, heading, image, circle, button, input · `lines` · `ratio` · `size` |

**Moléculas**

| Componente | Qué es | API principal |
|---|---|---|
| `ui-select` | Selector propio con búsqueda opcional (sin `<select>` nativo) | `.options` o `options` (JSON), `searchable`, `required`, `help`, `error` |
| `ui-radio-group` | Grupo de radios (asociado a formularios) | `name`, `value`, `label`, `inline`, `required` |
| `ui-navbar-item` | Enlace, acción o desplegable de la navbar | `href`, `active`, hijos con `slot="dropdown"` |
| `ui-skeleton-group` | Skeletons compuestos, anunciados una sola vez | `preset`: card, form, media, list · `count` · `label` |
| `ui-code-block` | Bloque de código con botón de copiar (documentación) | `.code`, `language`, `copy-label`, `copied-label`, `code-label` · evento `ui-copy` |

**Organismos**

| Componente | Qué es | API principal |
|---|---|---|
| `ui-card` | Tarjeta | `variant`: default, primary, secondary · `size` · `hover` · slots media, header, footer |
| `ui-carousel` | Carrusel, slideshow o "uno y parte del siguiente" | `per-view` (1–6, responsivo), `peek`, `navigation`, `gap` |
| `ui-drawer` | Panel lateral (el offcanvas de UIKit) | `mode`: slide, push, reveal, none · `flip` · `overlay` · `show()`, `hide()`, `toggle()` |
| `ui-modal` | Ventana modal | `size`: default (600px), large (1200px), full · `alert` · `show()`, `hide()`, `toggle()` |
| `ui-navbar` | Barra de navegación | slots logo, left, center, right · `transparent`: light, dark · `sticky` · `drawer` (menú móvil) |
| `ui-notification` | Notificación (toast) | se crea con `notify()`; `closeAll()` |

**Layout**

| Componente | Qué es | API principal |
|---|---|---|
| `ui-container` | Contenedor centrado (tamaños de UIKit) | `size`: xsmall…xlarge, full · `flush` |
| `ui-grid` | Grilla responsiva de 12 columnas | `columns` (1–6) y `span` (1–12) en los hijos, ambos con variantes `-s`, `-m`, `-l`, `-xl` · `gap` |

Drawer y modal comparten la misma API y los mismos eventos a través de `DialogBase`: `ui-before-show` (cancelable),
`ui-shown`, `ui-before-hide` (cancelable, con `detail.reason`) y `ui-hidden`.

### Ejemplos

```html
<!-- Abrir un modal desde cualquier botón, sin escribir JavaScript -->
<ui-button variant="primary" data-ui-toggle="bienvenida">Abrir</ui-button>

<ui-modal id="bienvenida" size="large">
  <ui-heading slot="header" level="2">Bienvenida</ui-heading>
  <ui-text>Contenido</ui-text>
  <div slot="footer"><ui-button data-ui-toggle="bienvenida">Cerrar</ui-button></div>
</ui-modal>
```

```js
import { confirmModal } from './src/components/organisms/modal-service.js';
import { notify } from './src/components/organisms/ui-notification.js';

if (await confirmModal({ title: 'Eliminar', message: '¿Seguro?', danger: true })) {
  const aviso = notify({ message: 'Eliminado', status: 'success' });
  aviso.closed.then((motivo) => console.log('cerrada por', motivo)); // timeout | button | escape | api
}
```

Todos los componentes, con sus variantes y su código, están en el catálogo: **`/docs/atomic-design`**.

---

## Temas

| Tema | Tipo | Acento |
|---|---|---|
| Catppuccin Mocha (por defecto) | oscuro | azul |
| Catppuccin Latte | claro | azul |
| Dracula | oscuro | morado |
| Gruvbox | oscuro | amarillo |
| Everforest | oscuro | verde |
| Nord | oscuro | azul escarcha |
| Tokyo Night | oscuro | azul |
| green-clear | claro | el verde de Mocha, sobre los grises de Latte |

- **Cambiar el tema:** con el selector de la parte superior del catálogo, desde código con `setTheme('nord')`
  (`src/services/theme.js`) o con `?theme=nord` en la URL.
- **Se recuerda** en `localStorage` y se aplica **antes de pintar** con un script mínimo en `index.html`, así que no hay
  parpadeo.
- **Solo cambian los colores.** Cada tema es un bloque de `src/styles/themes.css` que redefine los tokens semánticos.
- **Los temas claros siguen siendo accesibles:** cada acento tiene una versión de relleno (`--ui-primary`) y una de
  texto (`--ui-primary-text`), y cada relleno tiene su propio color de texto legible (`--ui-on-primary`…).

**Añadir un tema:** añade un bloque a `src/styles/themes.css`, una entrada a `THEMES` en `src/services/theme.js` y su id
a la lista de `index.html`. Los tests fallan si las tres listas no coinciden, si falta un token o si alguna combinación
de colores no llega a WCAG AA.

---

## Formularios y validación

- Los campos son **custom elements asociados a formularios**: envían su valor con `name`, respetan `required`, se
  limpian con `form.reset()` y funcionan dentro de un `<form>` nativo.
- **Obligatorio:** el campo muestra un `*` visual, oculto para los lectores de pantalla, que anuncian el campo como
  obligatorio.
- **`help`** (o `slot="help"` para contenido rico) añade una ayuda bajo el campo, enlazada con `aria-describedby`.
- **`error`** muestra el mensaje con un icono y un borde rojo, activa `aria-invalid` y lo anuncia mediante una región
  `aria-live`.
- **`validateForm(form)`** pone un mensaje junto a cada campo inválido según su estado de validez, enfoca el primero y
  devuelve si el formulario es válido. **`clearErrorsOnInput(form)`** quita cada error en cuanto el campo se corrige.

```html
<form novalidate>
  <ui-input name="email" label="Email" type="email" required help="Solo lo usamos para avisarte de cambios."></ui-input>
  <ui-select name="pais" label="País" searchable required></ui-select>
  <ui-button type="submit" variant="primary">Enviar</ui-button>
</form>
```

```js
import { validateForm, clearErrorsOnInput } from './src/components/form-validation.js';

clearErrorsOnInput(form);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (validateForm(form)) enviar(new FormData(form));
});
```

---

## Accesibilidad

La accesibilidad se comprueba con **tests** y se verifica en **navegadores reales**.

- **Contraste WCAG 2.1 AA en los 8 temas.** Los tests calculan los colores reales de cada tema: el texto llega a 4.5:1
  sobre los fondos, las superficies y las zonas atenuadas; el texto sobre cada relleno de color, a 4.5:1, también en
  hover; y los bordes de los campos, a 3:1 (criterio 1.4.11).
- **Foco visible** en todo, también en los campos con error (criterio 2.4.7).
- **Teclado:** selector (flechas, Inicio/Fin, Enter, Espacio, Escape y saltar a una opción escribiendo su inicial),
  grupo de radios (flechas con roving tabindex), desplegables de la navbar, carrusel, drawer y modal (el foco queda
  atrapado dentro, Escape cierra y el foco vuelve a quien lo abrió).
- **Roles y nombres correctos:** `dialog` / `alertdialog`, `combobox` + `listbox`, `radiogroup`, `switch`, `status` /
  `alert` en las notificaciones y campos con su label.
- **Lo decorativo queda oculto** para los lectores de pantalla (iconos sin `label`, skeletons). La carga se anuncia una
  sola vez.
- **"Reducir movimiento"** se respeta en todas las animaciones.
- **`lang="es"`** en el documento, acorde con el contenido.
- **Rodeo para un bug de Chromium:** los puntos nativos del carrusel (`::scroll-marker`) podían recibir el foco detrás
  de un modal abierto. Se ocultan mientras haya un modal o un drawer abierto.

---

## Rendimiento y SEO

- **Ningún CSS bloquea el render:** el CSS global se incrusta en el HTML durante el build y la fuente principal se
  precarga (`vite-plugins/inline-css.js`).
- **Rutas bajo demanda:** las páginas de docs son chunks separados.
- **Catálogo progresivo:** `/docs/atomic-design` pinta dos secciones primero y el resto cuando el navegador está libre.
  El tiempo de bloqueo total es de 0 ms en móvil.
- **Sin saltos de contenido** (CLS 0). Los skeletons miden lo mismo que el contenido que reemplazan.
- **Iconos importados uno a uno**, así que solo entran en el bundle los que se usan.
- **Metadatos por ruta en el HTML** (`vite-plugins/seo-pages.js`): título, descripción, canonical, Open Graph y Twitter
  cards. Los rastreadores de redes sociales no ejecutan JavaScript, por eso las etiquetas se escriben en el build; el
  router las actualiza al navegar. También se generan `sitemap.xml` y `robots.txt`.
- **Imagen Open Graph:** `public/og-image.png` (1200×630).

Los metadatos de cada ruta están en un único archivo: `src/seo/pages.js`.

---

## Servicio de API

`ApiService` (`src/services/api-service.js`) envuelve axios con async/await y se inyecta en toda la app con
`@lit/context`.

- **URL base:** la opción `baseURL`; si no, `VITE_API_URL`; si no, `/api`.
- **Métodos:** `get`, `post`, `put` y `delete`. Resuelven con los datos de la respuesta y aceptan una configuración de
  axios como último argumento (por ejemplo, `{ signal }` para cancelar).
- **Errores:** cualquier error se convierte en un `ApiError` con `message` y `status` (0 si es de red o una cancelación).

```js
const api = new ApiService({ baseURL: 'https://api.ejemplo.com' });
const tareas = await api.get('/tareas', { signal });
```

---

## Tests

```bash
npm run test:unit          # 1103 tests, sin red
```

| Área | Tests |
|---|---|
| Reglas de diseño y accesibilidad (redondeo, tokens, contraste en 8 temas, imports de iconos) | 286 |
| Átomos | 138 |
| Organismos | 115 |
| Moléculas | 87 |
| Campos y validación de formularios | 56 |
| SEO, plugins de build y config de Vercel | 55 |
| Controladores (arrastre, posiciones de scroll, animación) | 41 |
| Servicios (API, temas) | 27 |
| Shell, páginas y componente de ejemplo | 25 |
| Layout | 13 |
| Setup de tests (el fake de `ElementInternals`) | 4 |
| Paquete (`exports`, componentes registrados) | 42 |
| Página del proyecto (`site/`: catálogo en dos idiomas, API generada, temas) | 125 |
| Skill de agentes (dos idiomas, componentes documentados, referencias al día) | 54 |
| Capa de Astro (tipos generados, integración, ejemplo) | 35 |
| **Total** | **1103** |

Cómo se prueba el código:

- **Tests unitarios en happy-dom.** happy-dom no implementa `ElementInternals`, así que `test/setup/element-internals.js`
  aporta una versión simulada para probar los formularios. Rechaza lo que el navegador rechaza (un mensaje sin ningún
  flag de invalidez, `customError` sin mensaje o la falta de ancla).
- **Pruebas de mutación, hechas a mano.** Se rompió a propósito la lógica clave (foco, teclado, contraste, tiempos,
  rutas…) para comprobar que algún test falla cada vez.
- **Verificación en navegadores reales.** Lo que happy-dom no puede reproducir (layout, top layer, foco, scroll-snap, el
  carrusel CSS, el deslizamiento y el arrastre) se verificó en Chromium y Firefox con `puppeteer-core`. Esos scripts no
  forman parte del repositorio.
- **Lighthouse** sobre el build de producción; la accesibilidad, en todos los temas.

---

## Despliegue

El frontend es un sitio estático. Está listo para **Vercel**:

- `vercel.json` reescribe cada ruta documentada a su HTML (`/docs` → `/docs.html`), para que cada URL tenga sus propios
  metadatos, y manda cualquier otra ruta a la SPA. `/api/*` queda fuera. `trailingSlash: false` redirige `/docs/` a
  `/docs`.
- **No** se usa `cleanUrls`, a propósito: también redirige las peticiones `.html` internas de Vite y rompe `vercel dev`
  (un test lo vigila).
- Si el backend está en otro dominio, configura `VITE_API_URL` en el proyecto de Vercel.

---

## Próximos pasos

- Esta rama se actualiza haciendo merge de `main` cada vez que cambian los componentes (`git merge main`).
- Construir la aplicación sobre el sistema de diseño.

---

## Autor

**Jesus Uzcategui** — <https://jesusuzcategui.com>

- TikTok: [@seniorjesusuzcategui](https://www.tiktok.com/@seniorjesusuzcategui)
- Instagram: [@seniorjesusuzcategui](https://www.instagram.com/seniorjesusuzcategui)
- Facebook: [facebook.com/seniorjesusuzcategui](https://www.facebook.com/seniorjesusuzcategui)
- YouTube: [@seniorjesusuzcategui](https://www.youtube.com/@seniorjesusuzcategui)

---

## Más documentación

- El catálogo en vivo: `/docs/atomic-design`.
