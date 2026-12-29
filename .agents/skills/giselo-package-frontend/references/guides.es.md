# Guías de uso

## Subrutas de `exports`

| Subruta | Qué expone |
|---|---|
| `@jesusuzcategui/giselo-package-frontend` | Todos los componentes y la API pública (`src/index.js`) |
| `@jesusuzcategui/giselo-package-frontend/components/*` | Un componente concreto (p. ej. `components/atoms/ui-button.js`) |
| `@jesusuzcategui/giselo-package-frontend/styles/*` | `tokens.css`, `themes.css`, `shared.js`, `breakpoints.js` |
| `@jesusuzcategui/giselo-package-frontend/icons` | Registra el conjunto de iconos por defecto (41 iconos de Lucide) |
| `@jesusuzcategui/giselo-package-frontend/icons/registry` y `/icons/lucide` | `registerIcons` y los iconos sueltos de Lucide |
| `@jesusuzcategui/giselo-package-frontend/services/*`, `/controllers/*`, `/utils/*` | Temas, `ApiService`, controllers y utilidades |

Cargar un solo componente (`import '@jesusuzcategui/giselo-package-frontend/components/atoms/ui-button.js'`) registra solo ese
custom element: más ligero que importar el paquete entero.

## Temas

Ocho temas: `mocha` (oscuro, por defecto), `latte`, `dracula`, `gruvbox`, `everforest`, `nord`, `tokyo-night` y
`green-clear`. Solo cambian los tokens semánticos `--ui-*`.

```js
import { setTheme, getTheme, THEMES } from '@jesusuzcategui/giselo-package-frontend';

setTheme('nord');   // aplica el tema, lo guarda en localStorage y emite `ui-theme-change` en window
getTheme();         // id del tema aplicado
```

```html
<!-- sin JavaScript, antes de pintar -->
<html data-theme="latte">
```

Para no ver un parpadeo del tema por defecto, aplica el tema guardado en un `<script>` inline del `<head>`.

## Formularios y validación

`ui-input`, `ui-select`, `ui-checkbox`, `ui-switch` y `ui-radio-group` participan en el formulario como sus
equivalentes nativos: envían su valor con `name`, respetan `required` y `disabled` (también por un `<fieldset
disabled>` ancestro) y se limpian con `form.reset()`. Emiten `change` (burbujea).

```html
<form novalidate @submit=${onSubmit}>
  <ui-input label="Email" name="email" type="email" required help="Te escribiremos aquí"></ui-input>
  <ui-select label="País" name="pais" searchable .options=${paises}></ui-select>
  <ui-checkbox name="terminos" required>Acepto los términos</ui-checkbox>
  <ui-button type="submit" variant="primary">Enviar</ui-button>
</form>
```

```js
import { validateForm, clearErrorsOnInput } from '@jesusuzcategui/giselo-package-frontend';

function onSubmit(event) {
  event.preventDefault();
  if (validateForm(event.target)) enviar();
}

clearErrorsOnInput(form); // quita el error de un campo en cuanto se corrige
```

Cada campo acepta `help` (o contenido rico con `slot="help"`) y `error` (mensaje; mientras tenga texto, el campo es
inválido). `hide-label` oculta el label a la vista y lo mantiene para lectores de pantalla.

## Iconos

```js
import '@jesusuzcategui/giselo-package-frontend/icons'; // conjunto por defecto: <ui-icon name="search">

import { registerIcons } from '@jesusuzcategui/giselo-package-frontend';
import { Search } from '@jesusuzcategui/giselo-package-frontend/icons/lucide';
registerIcons({ search: Search });
```

```html
<ui-icon name="search"></ui-icon>                  <!-- decorativo -->
<ui-icon name="trash-2" label="Eliminar"></ui-icon> <!-- imagen accesible -->
<ui-icon .icon=${Search} size="24"></ui-icon>       <!-- por propiedad -->
```

## Modales, drawers y notificaciones

```html
<ui-button data-ui-toggle="aviso" variant="primary">Abrir</ui-button>
<ui-modal id="aviso" size="large">
  <ui-heading slot="header" level="2">Título</ui-heading>
  Contenido
  <div slot="footer"><ui-button data-ui-toggle="aviso">Cerrar</ui-button></div>
</ui-modal>
```

```js
import { openModal, confirmModal, alertModal, notify, closeAll } from '@jesusuzcategui/giselo-package-frontend';

if (await confirmModal({ title: 'Eliminar', message: '¿Seguro?', danger: true })) {
  const aviso = notify({ message: 'Eliminado', status: 'success' }); // status: default | primary | success | warning | danger
  aviso.closed.then((reason) => console.log('cerrada por', reason));  // timeout | button | escape | api
}

await alertModal({ title: 'Guardado', message: 'Los cambios se guardaron.' });
const valor = await openModal({ title: '…', message: '…', buttons: [{ label: 'Sí', value: 'si' }] });
await closeAll('grupo'); // cierra las notificaciones de un grupo
```

API de `ui-modal` y `ui-drawer`: `show()`, `hide(reason?)` y `toggle()` devuelven una promesa (`false` si un evento
`ui-before-show` / `ui-before-hide` canceló la operación). El texto de `message` se inserta como texto, nunca como HTML.

## Notificaciones de sistema (snackbar) y toasts

`notify()` crea la pila `ui-notification-stack` que haga falta (`position`: `top-left`, `top-center`, `top-right`,
`bottom-left`, `bottom-center`, `bottom-right`). El temporizador se pausa con el ratón encima o con el foco dentro.

## ApiService (utilidad opcional)

```js
import { ApiService, ApiError, apiContext } from '@jesusuzcategui/giselo-package-frontend';

const api = new ApiService({ baseURL: 'https://api.ejemplo.com' }); // por defecto: VITE_API_URL o '/api'
const usuario = await api.get('/usuarios/1');
await api.post('/usuarios', { nombre: 'Ana' });
```

`ApiError` lleva `status` (0 si no hubo respuesta o se canceló) y `cause` con el error original. `apiContext` es la
llave de `@lit/context` para compartir una instancia por el árbol de componentes.

## Bloques de código

```js
import { html } from 'lit';

html`<ui-code-block language="html" .code=${'<ui-button>Guardar</ui-button>'}></ui-code-block>`;
```

El código se muestra como texto y nunca se interpreta como HTML. También se puede escribir dentro de la etiqueta
(`<ui-code-block language="html">&lt;ui-button&gt;…</ui-button&gt;</ui-code-block>`): no hay slot, así que no se pinta
dos veces. Emite `ui-copy` (con `detail.code`) tras copiar.

## Layout

```html
<ui-container size="large">
  <ui-grid columns="1" columns-m="2" columns-l="4" gap="small">
    <ui-card>…</ui-card>
  </ui-grid>
</ui-container>
```

`ui-container`: `size` `xsmall | small | default | large | xlarge | full`, `flush`. `ui-grid`: atajo `columns` (1–6)
para hijos iguales o `span` (1–12) en cada hijo; ambos con variantes `-s`, `-m`, `-l`, `-xl` (breakpoints 640, 960,
1200 y 1600 px).

## Accesibilidad y diseño

- Todos los temas cumplen WCAG 2.1 AA (texto ≥ 4.5:1, bordes de campos ≥ 3:1), comprobado con tests.
- El foco visible usa `--ui-focus-ring`; no lo quites con `outline: none`.
- `ui-skeleton` es decorativo: para anunciar la carga, agrupa las piezas en `ui-skeleton-group` o marca el
  contenedor con `aria-busy`.
- `ui-carousel` necesita `label` (nombre accesible).
- Respeta `prefers-reduced-motion`: los controllers de animación (`play`, `finished`) lo tienen en cuenta.

## Astro

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';
import giseloPackageFrontend from '@jesusuzcategui/giselo-package-frontend/astro';

export default defineConfig({
  integrations: [giseloPackageFrontend({ theme: 'latte', icons: true })],
});
```

La integración inyecta en todas las páginas los estilos base (`tokens.css` y `themes.css`, como un `<style>` en el
`<head>`), el módulo del paquete y, con `theme`, un script que aplica el tema antes de pintar. Con `icons: true` se
registran además los iconos por nombre.

Con `script: false` la integración no registra el paquete: cada página importa solo lo que usa, con rutas profundas
(`@jesusuzcategui/giselo-package-frontend/components/atoms/ui-button.js`). Cada archivo registra su custom element y arrastra lo que
necesita; la entrada principal registra los 24. Para un solo icono, mejor `registerIcons({ search: Search })` que
`icons: true`.

```ts
// src/env.d.ts
/// <reference types="@jesusuzcategui/giselo-package-frontend/astro/types" />
```

Astro solo escribe atributos, así que:

- las propiedades con datos van en JSON en el atributo del mismo nombre: `options='[{"value":"ve","label":"Venezuela"}]'`
  (`ui-select`) e `icon='[["path",{"d":"…"}]]'` (`ui-icon`); `code` ya es un atributo en `ui-code-block`.
- los eventos se escuchan desde un `<script>`: Astro no enlaza eventos en las plantillas. `data-ui-toggle="id"` sigue
  abriendo modales y drawers sin JavaScript.
- los slots con nombre funcionan como en HTML (`slot="header"`).
- el contenido de las etiquetas lo escribe Astro en el HTML (sirve para SEO); el shadow DOM interno se genera en el
  navegador.

Ejemplo completo en el repositorio: `astro/example/` (`npm install && npm run dev`).

## Errores frecuentes

| Síntoma | Causa |
|---|---|
| Componentes sin color ni espaciado | Faltan `styles/tokens.css` y `styles/themes.css` |
| `<ui-icon name="…">` no pinta nada | El icono no está registrado (`icons` o `registerIcons`) |
| `ui-select` vacío | Las opciones se asignan por propiedad: `.options = [{ value, label }]` |
| Dos Lit en la app (errores raros de render) | `lit` duplicado: el paquete lo declara como *peer* |
| El modal no abre con `data-ui-toggle` | El `id` no existe o el botón está en otro árbol (documento o shadow root) |
| `npm install` del paquete no compila | El proyecto consumidor necesita un bundler que resuelva `lit` y los CSS |
