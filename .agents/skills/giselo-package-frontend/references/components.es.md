<!-- Generado por `npm run skill:reference` a partir de src/ y site/catalog.es.js. No editar a mano. -->

# Referencia de componentes

Cada componente es un custom element de Lit: se usa como etiqueta HTML y sus atributos son reactivos.
Los atributos booleanos se activan poniéndolos (`disabled`), y los que son `true` por defecto se apagan con `="false"`.

## Átomos

### `ui-heading`

Título semántico h1–h6 con la escala tipográfica del sistema.

```html
<ui-heading level="2">Título de sección</ui-heading>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `level` | number | `2` | 1–6 |

**Slots:**
- (por defecto): texto del título

### `ui-text`

Párrafo con variantes tipográficas.

```html
<ui-text variant="lead">Introducción al sistema de diseño.</ui-text>
<ui-text variant="muted">Texto atenuado.</ui-text>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `variant` | string | `"default"` | default \| lead \| meta \| small \| muted |

**Slots:**
- (por defecto): texto del párrafo

### `ui-display`

Titular grande y ligero para portadas; los tamaños crecen en los breakpoints m y l.

```html
<ui-display size="xlarge" level="1">Construye rápido</ui-display>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `size` | string | `"medium"` | small \| medium \| large \| xlarge \| 2xlarge |
| `level` | number | `—` | 1–6 (opcional; sin level es un párrafo decorativo) |

**Slots:**
- (por defecto): texto del titular

### `ui-icon`

Icono de Lucide con trazo fino y fijo, que no engorda al agrandarlo.

```html
<ui-icon name="search"></ui-icon>
<ui-icon name="trash-2" label="Eliminar"></ui-icon>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `name` | string | `—` | — |
| `icon` | json | `—` | JSON con el nodo de Lucide: [["path",{"d":"…"}]] |
| `size` | number | `—` | px (por defecto, --ui-icon-size: 20px) |
| `label` | string | `—` | — |
| `.icon` | — | `—` | icono importado de Lucide · Alternativa a name: el icono se pasa como propiedad |

**Notas:**
- Sin label es decorativo (aria-hidden); con label se anuncia como imagen.
- Los iconos por nombre hay que registrarlos: import '@jesusuzcategui/giselo-package-frontend/icons' o registerIcons({ … }).

### `ui-button`

Botón flat que participa en formularios como un <button> nativo (submit / reset).

```html
<ui-button variant="primary">Guardar</ui-button>
<ui-button variant="danger" size="small">Eliminar</ui-button>
<ui-button variant="text" label="Cerrar"><ui-icon name="x"></ui-icon></ui-button>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `variant` | string | `"default"` | default \| primary \| secondary \| danger \| text |
| `size` | string | `"default"` | small \| default \| large |
| `text-case` | string | `"upper"` | upper \| none \| lower \| capitalize |
| `type` | string | `"button"` | button \| submit \| reset |
| `disabled` | boolean | `false` | — |
| `name` | string | `—` | — |
| `value` | string | `—` | — |
| `label` | string | `—` | — |
| `data-ui-toggle` | — | `—` | id de un ui-modal o ui-drawer · Abre y cierra el diálogo con ese id, sin JavaScript |

**Slots:**
- (por defecto): contenido del botón

**Notas:**
- label es obligatorio si el botón solo tiene un icono.

### `ui-input`

Campo de texto asociado a formularios: envía su valor con name, respeta required y se limpia con form.reset().

```html
<ui-input label="Email" name="email" type="email" required help="Te escribiremos aquí"></ui-input>
<ui-input label="Contraseña" name="password" type="password" error="Contraseña incorrecta"></ui-input>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `label` | string | `""` | — |
| `name` | string | `—` | — |
| `type` | string | `"text"` | text \| email \| password \| number \| search \| tel \| url |
| `value` | string | `""` | — |
| `placeholder` | string | `""` | — |
| `autocomplete` | string | `—` | — |
| `required` | boolean | `false` | — |
| `disabled` | boolean | `false` | — |
| `invalid` | boolean | `false` | — |
| `help` | string | `—` | — |
| `error` | string | `—` | — |
| `hide-label` | boolean | `—` | — |

**Slots:**
- help: contenido rico de ayuda (alternativa al atributo help)

**Eventos:**
- change: al cambiar el valor (burbujea)

**Notas:**
- error marca el campo como inválido mientras tenga texto; hide-label oculta el label a la vista y lo mantiene para lectores de pantalla.

### `ui-checkbox`

Casilla flat que funciona en formularios como un checkbox nativo.

```html
<ui-checkbox name="terminos" required>Acepto los términos</ui-checkbox>
<ui-checkbox name="todos" indeterminate>Todos</ui-checkbox>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `checked` | boolean | `false` | — |
| `value` | string | `"on"` | — |
| `name` | string | `—` | — |
| `required` | boolean | `false` | — |
| `disabled` | boolean | `false` | — |
| `help` | string | `—` | — |
| `error` | string | `—` | — |
| `hide-label` | boolean | `—` | — |
| `indeterminate` | boolean | `false` | — |

**Slots:**
- (por defecto): etiqueta
- help: contenido rico de ayuda

**Eventos:**
- change: al marcar o desmarcar (burbujea)

**Notas:**
- indeterminate: estado "a medias"; se quita al interactuar.

### `ui-switch`

Interruptor on/off para ajustes que se activan al instante. Participa en formularios.

```html
<ui-switch name="notificaciones" checked>Notificaciones</ui-switch>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `checked` | boolean | `false` | — |
| `value` | string | `"on"` | — |
| `name` | string | `—` | — |
| `required` | boolean | `false` | — |
| `disabled` | boolean | `false` | — |
| `help` | string | `—` | — |
| `error` | string | `—` | — |
| `hide-label` | boolean | `—` | — |

**Slots:**
- (por defecto): etiqueta
- help: contenido rico de ayuda

**Eventos:**
- change: al cambiar (burbujea)

### `ui-radio`

Opción de un ui-radio-group. No funciona sola: el grupo decide cuál está marcada y gestiona el teclado.

```html
<ui-radio-group name="plan" label="Plan" inline>
  <ui-radio value="free">Gratis</ui-radio>
  <ui-radio value="pro">Pro</ui-radio>
</ui-radio-group>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `value` | string | `""` | — |
| `checked` | boolean | `false` | — |
| `disabled` | boolean | `false` | — |

**Slots:**
- (por defecto): etiqueta

### `ui-image`

Imagen con proporción, recorte, forma y oscurecido opcional para poner contenido encima.

```html
<ui-image src="montanas.jpg" alt="Montañas" ratio="16:9" overlay="gradient">
  <ui-heading level="3">Texto sobre la imagen</ui-heading>
  <span slot="caption">Pie de foto</span>
</ui-image>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `src` | string | `""` | — |
| `alt` | string | `""` | — |
| `ratio` | string | `—` | ancho:alto (1:1, 4:3, 16:9, 21:9…) |
| `fit` | string | `"cover"` | cover \| contain |
| `shape` | string | `"none"` | none \| circle \| diamond \| hexagon \| triangle |
| `overlay` | string | `"none"` | none \| dark \| gradient |
| `loading` | string | `"lazy"` | lazy \| eager |

**Slots:**
- (por defecto): contenido sobre la imagen
- caption: pie de foto

### `ui-skeleton`

Silueta gris animada que imita un contenido mientras carga. Es decorativa (aria-hidden).

```html
<ui-skeleton lines="3"></ui-skeleton>
<ui-skeleton variant="heading"></ui-skeleton>
<ui-skeleton variant="image" ratio="4:3"></ui-skeleton>
<ui-skeleton variant="circle" size="64"></ui-skeleton>
<ui-skeleton variant="button"></ui-skeleton>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `variant` | string | `"text"` | text \| heading \| image \| circle \| button \| input |
| `lines` | number | `1` | 1–50 |
| `ratio` | string | `"16:9"` | ancho:alto (imagen; 16:9 por defecto) |
| `size` | number | `48` | px (circle; 48 por defecto) |

**Notas:**
- Para anunciar la carga, agrupa las piezas en ui-skeleton-group o marca el contenedor con aria-busy.

## Moléculas

### `ui-select`

Selector propio (sin <select> nativo), con búsqueda opcional. Sigue el patrón ARIA combobox + listbox y participa en formularios.

```html
<ui-select label="País" name="pais" searchable></ui-select>
```

```js
select.options = [
  { value: 've', label: 'Venezuela' },
  { value: 'ar', label: 'Argentina' },
];
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `options` | json | `[]` | JSON con las opciones: [{"value":"ve","label":"Venezuela"}] |
| `value` | string | `""` | — |
| `name` | string | `—` | — |
| `label` | string | `""` | — |
| `placeholder` | string | `"Selecciona una opción"` | texto cuando no hay nada elegido |
| `empty-text` | string | `"Sin resultados"` | texto cuando la búsqueda no encuentra nada |
| `searchable` | boolean | `false` | — |
| `required` | boolean | `false` | — |
| `disabled` | boolean | `false` | — |
| `invalid` | boolean | `false` | — |
| `help` | string | `—` | — |
| `error` | string | `—` | — |
| `hide-label` | boolean | `—` | — |
| `.options` | — | `—` | array de { value, label } · Alternativa al atributo JSON |

**Slots:**
- help: contenido rico de ayuda

**Eventos:**
- change: al elegir una opción (burbujea)

**Notas:**
- Teclado: ↑ ↓ moverse · Enter elegir · Escape cerrar · Tab salir.

### `ui-radio-group`

Grupo de radios: solo uno marcado, flechas para moverse (como los radios nativos) y un único valor para el formulario.

```html
<ui-radio-group name="plan" label="Plan" value="free" inline>
  <ui-radio value="free">Gratis</ui-radio>
  <ui-radio value="pro">Pro</ui-radio>
</ui-radio-group>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `name` | string | `—` | — |
| `value` | string | `""` | — |
| `label` | string | `""` | — |
| `required` | boolean | `false` | — |
| `disabled` | boolean | `false` | — |
| `inline` | boolean | `false` | — |
| `help` | string | `—` | — |
| `error` | string | `—` | — |
| `hide-label` | boolean | `—` | — |

**Slots:**
- (por defecto): opciones ui-radio
- help: contenido rico de ayuda

**Eventos:**
- change: al cambiar la opción marcada (burbujea)

### `ui-navbar-item`

Elemento de ui-navbar: un enlace (href), una acción (sin href) o un desplegable cuando contiene hijos con slot="dropdown".

```html
<ui-navbar-item href="#componentes" active>Componentes</ui-navbar-item>
<ui-navbar-item>
  Documentación
  <ui-navbar-item slot="dropdown" href="#temas">Temas</ui-navbar-item>
</ui-navbar-item>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `href` | string | `—` | — |
| `active` | boolean | `false` | — |

**Slots:**
- (por defecto): contenido del enlace
- dropdown: elementos del desplegable

### `ui-skeleton-group`

Composiciones de skeletons listas para usar, anunciadas una sola vez como carga.

```html
<ui-skeleton-group preset="card"></ui-skeleton-group>
<ui-skeleton-group preset="form" count="4"></ui-skeleton-group>
<ui-skeleton-group preset="list" count="3"></ui-skeleton-group>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `preset` | string | `—` | card \| form \| media \| list |
| `count` | number | `3` | número de piezas (1 o más) |
| `label` | string | `"Cargando…"` | texto que se anuncia como carga |

**Slots:**
- (por defecto): piezas propias (sin preset)

### `ui-code-block`

Bloque de código con botón de copiar, para documentación y ejemplos. El código se muestra como texto, nunca se interpreta como HTML.

```js
import { html } from 'lit';

html`<ui-code-block language="html" .code=${'<ui-button>Guardar</ui-button>'}></ui-code-block>`
```

```html
<ui-code-block language="html">&lt;ui-button&gt;Guardar&lt;/ui-button&gt;</ui-code-block>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `code` | string | `""` | — |
| `language` | string | `""` | etiqueta de la cabecera (html, js, bash…) |
| `copy-label` | string | `"Copiar"` | texto del botón antes de copiar |
| `copied-label` | string | `"Copiado"` | texto del botón tras copiar |
| `code-label` | string | `"Código"` | nombre accesible del bloque de código |

**Eventos:**
- ui-copy: tras copiar, con detail.code

**Notas:**
- El código puede venir por la propiedad code o como texto dentro de la etiqueta (no hay slot: no se pinta dos veces).

## Organismos

### `ui-card`

Tarjeta flat (sin sombra): se separa del fondo con borde y color.

```html
<ui-card variant="primary" hover>
  <ui-heading slot="header" level="3">Título</ui-heading>
  Contenido del cuerpo
  <div slot="footer"><ui-button size="small">Acción</ui-button></div>
</ui-card>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `variant` | string | `"default"` | default \| primary \| secondary |
| `size` | string | `"default"` | small \| default \| large |
| `hover` | boolean | `false` | — |

**Slots:**
- media: imagen o vídeo
- header: título
- (por defecto): cuerpo
- footer: acciones

### `ui-carousel`

Carrusel, slideshow o "uno y parte del siguiente", con flechas y puntos.

```html
<ui-carousel per-view="1" per-view-m="2" per-view-l="3" peek label="Destacados">
  <ui-card>…</ui-card>
  <ui-card>…</ui-card>
</ui-carousel>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `label` | string | `""` | — |
| `navigation` | string | `"both"` | both \| arrows \| dots \| none |
| `gap` | string | `"medium"` | small \| medium \| large |
| `peek` | boolean | `false` | — |
| `per-view` | number | `—` | 1–6 · Elementos visibles; también per-view-s, per-view-m, per-view-l y per-view-xl |

**Slots:**
- (por defecto): elementos del carrusel

### `ui-drawer`

Panel lateral sobre <dialog> nativo: queda por encima de todo, atrapa el foco y bloquea el resto de la página.

```html
<ui-button data-ui-toggle="menu-demo">Abrir panel</ui-button>
<ui-drawer id="menu-demo" label="Menú" overlay>
  <nav>…</nav>
</ui-drawer>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `open` | boolean | `false` | — |
| `bg-close` | boolean | `true` | false para no cerrar al hacer clic fuera |
| `esc-close` | boolean | `true` | false para no cerrar con Escape |
| `close-button` | boolean | `true` | false para no mostrar el botón de cerrar |
| `label` | string | `""` | — |
| `mode` | string | `"slide"` | slide \| push \| reveal \| none |
| `flip` | boolean | `false` | — |
| `overlay` | boolean | `false` | — |

**Slots:**
- (por defecto): contenido del panel

**Eventos:**
- ui-before-show (cancelable)
- ui-shown
- ui-before-hide (cancelable, detail.reason)
- ui-hidden (detail.reason)

**Métodos:**
- show(): Promise<boolean>
- hide(reason?): Promise<boolean>
- toggle(): Promise<boolean>

### `ui-modal`

Ventana modal sobre <dialog> nativo: top layer, foco atrapado y página inerte.

```html
<ui-button data-ui-toggle="aviso-demo" variant="primary">Abrir modal</ui-button>
<ui-modal id="aviso-demo" size="large">
  <ui-heading slot="header" level="2">Título</ui-heading>
  Contenido
  <div slot="footer"><ui-button data-ui-toggle="aviso-demo">Cerrar</ui-button></div>
</ui-modal>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `open` | boolean | `false` | — |
| `bg-close` | boolean | `true` | false para no cerrar al hacer clic fuera |
| `esc-close` | boolean | `true` | false para no cerrar con Escape |
| `close-button` | boolean | `true` | false para no mostrar el botón de cerrar |
| `label` | string | `""` | — |
| `size` | string | `"default"` | default (600px) \| large (1200px) \| full |
| `alert` | boolean | `false` | — |

**Slots:**
- header: título
- (por defecto): contenido
- footer: acciones

**Eventos:**
- ui-before-show (cancelable)
- ui-shown
- ui-before-hide (cancelable, detail.reason)
- ui-hidden (detail.reason)

**Métodos:**
- show(): Promise<boolean>
- hide(reason?): Promise<boolean>
- toggle(): Promise<boolean>

**Notas:**
- alert: rol "alertdialog", para confirmaciones que exigen respuesta.

### `ui-navbar`

Barra de navegación con zonas logo / left / center / right y menú móvil.

```html
<ui-navbar label="Principal" sticky>
  <a slot="logo" href="/">Marca</a>
  <ui-navbar-item slot="left" href="/">Inicio</ui-navbar-item>
  <ui-navbar-item slot="right" href="/docs">Docs</ui-navbar-item>
</ui-navbar>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `label` | string | `"Principal"` | — |
| `transparent` | string | `—` | light \| dark |
| `sticky` | boolean | `false` | — |
| `drawer` | string | `—` | id de un ui-drawer que abre el botón de menú en móvil |
| `scrolled` | boolean | `false` | — |

**Slots:**
- logo: marca
- left: enlaces a la izquierda
- center: enlaces centrados
- right: enlaces a la derecha

### `ui-notification`

Notificación (toast). Normalmente se crea con notify(), que devuelve el elemento como control.

```js
import { notify } from '@jesusuzcategui/giselo-package-frontend';

const n = notify({ message: 'Guardado', status: 'success' });
n.closed.then((reason) => console.log('cerrada por', reason)); // timeout | button | escape | api
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `status` | string | `"default"` | default \| primary \| success \| warning \| danger |
| `timeout` | number | `5000` | ms hasta cerrarse sola (0 = no se cierra sola) |
| `closable` | boolean | `true` | — |
| `group` | string | `""` | grupo para cerrarlas juntas con closeAll(group) |
| `paused` | boolean | `false` | — |

**Slots:**
- (por defecto): mensaje (texto, nunca HTML)

**Eventos:**
- ui-shown
- ui-before-hide (cancelable, detail.reason)
- ui-hidden (detail.reason)

**Métodos:**
- close(reason?): Promise
- closed: Promise<reason>

**Notas:**
- El temporizador se pausa con el ratón encima o con el foco dentro.

## Layout

### `ui-container`

Contenedor centrado con ancho máximo y márgenes laterales responsivos.

```html
<ui-container size="small">…</ui-container>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `size` | string | `"default"` | xsmall \| small \| default \| large \| xlarge \| full |
| `flush` | boolean | `false` | — |

**Slots:**
- (por defecto): contenido

### `ui-grid`

Grilla responsiva de 12 columnas: atajo de hijos iguales (columns) o control fino por hijo (span).

```html
<ui-grid columns="1" columns-m="2" columns-l="4" gap="small">
  <div>1</div>
  <div>2</div>
</ui-grid>

<ui-grid>
  <div span="12" span-m="8">Principal</div>
  <div span="12" span-m="4">Lateral</div>
</ui-grid>
```

| Atributo | Tipo | Por defecto | Valores admitidos |
|---|---|---|---|
| `gap` | string | `"medium"` | small \| medium \| large \| collapse |
| `columns` | number | `—` | 1–6 · Hijos iguales por fila; también columns-s, columns-m, columns-l y columns-xl |
| `span` | number | `—` | 1–12 · En cada hijo: columnas que ocupa; también span-s, span-m, span-l y span-xl |

**Slots:**
- (por defecto): celdas
