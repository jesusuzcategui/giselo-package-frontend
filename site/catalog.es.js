// Catálogo de componentes en español.
// La tabla de atributos se genera en vivo a partir de cada clase (ver api.js); aquí solo va lo que el
// código no dice: descripción, ejemplo, valores admitidos, slots, eventos y métodos.

export const CATALOG = [
  {
    id: 'atomos',
    title: 'Átomos',
    components: [
      {
        tag: 'ui-heading',
        description: 'Título semántico h1–h6 con la escala tipográfica del sistema.',
        code: '<ui-heading level="2">Título de sección</ui-heading>',
        values: { level: '1–6' },
        slots: ['(por defecto): texto del título'],
      },
      {
        tag: 'ui-text',
        description: 'Párrafo con variantes tipográficas.',
        code: '<ui-text variant="lead">Introducción al sistema de diseño.</ui-text>\n<ui-text variant="muted">Texto atenuado.</ui-text>',
        values: { variant: 'default | lead | meta | small | muted' },
        slots: ['(por defecto): texto del párrafo'],
      },
      {
        tag: 'ui-display',
        description: 'Titular grande y ligero para portadas; los tamaños crecen en los breakpoints m y l.',
        code: '<ui-display size="xlarge" level="1">Construye rápido</ui-display>',
        values: { size: 'small | medium | large | xlarge | 2xlarge', level: '1–6 (opcional; sin level es un párrafo decorativo)' },
        slots: ['(por defecto): texto del titular'],
      },
      {
        tag: 'ui-icon',
        description: 'Icono de Lucide con trazo fino y fijo, que no engorda al agrandarlo.',
        code: '<ui-icon name="search"></ui-icon>\n<ui-icon name="trash-2" label="Eliminar"></ui-icon>',
        values: {
          size: 'px (por defecto, --ui-icon-size: 20px)',
          icon: 'JSON con el nodo de Lucide: [["path",{"d":"…"}]]',
        },
        attributes: [
          { name: '.icon', type: 'propiedad', values: 'icono importado de Lucide', description: 'Alternativa a name: el icono se pasa como propiedad' },
        ],
        notes: [
          'Sin label es decorativo (aria-hidden); con label se anuncia como imagen.',
          "Los iconos por nombre hay que registrarlos: import '@jesusuzcategui/giselo-package-frontend/icons' o registerIcons({ … }).",
        ],
      },
      {
        tag: 'ui-button',
        description: 'Botón flat que participa en formularios como un <button> nativo (submit / reset).',
        code: '<ui-button variant="primary">Guardar</ui-button>\n<ui-button variant="danger" size="small">Eliminar</ui-button>\n<ui-button variant="text" label="Cerrar"><ui-icon name="x"></ui-icon></ui-button>',
        values: {
          variant: 'default | primary | secondary | danger | text',
          size: 'small | default | large',
          'text-case': 'upper | none | lower | capitalize',
          type: 'button | submit | reset',
        },
        attributes: [
          { name: 'data-ui-toggle', type: 'atributo HTML', values: 'id de un ui-modal o ui-drawer', description: 'Abre y cierra el diálogo con ese id, sin JavaScript' },
        ],
        slots: ['(por defecto): contenido del botón'],
        notes: ['label es obligatorio si el botón solo tiene un icono.'],
      },
      {
        tag: 'ui-input',
        description: 'Campo de texto asociado a formularios: envía su valor con name, respeta required y se limpia con form.reset().',
        code: '<ui-input label="Email" name="email" type="email" required help="Te escribiremos aquí"></ui-input>\n<ui-input label="Contraseña" name="password" type="password" error="Contraseña incorrecta"></ui-input>',
        values: { type: 'text | email | password | number | search | tel | url' },
        slots: ['help: contenido rico de ayuda (alternativa al atributo help)'],
        events: ['change: al cambiar el valor (burbujea)'],
        notes: ['error marca el campo como inválido mientras tenga texto; hide-label oculta el label a la vista y lo mantiene para lectores de pantalla.'],
      },
      {
        tag: 'ui-checkbox',
        description: 'Casilla flat que funciona en formularios como un checkbox nativo.',
        code: '<ui-checkbox name="terminos" required>Acepto los términos</ui-checkbox>\n<ui-checkbox name="todos" indeterminate>Todos</ui-checkbox>',
        slots: ['(por defecto): etiqueta', 'help: contenido rico de ayuda'],
        events: ['change: al marcar o desmarcar (burbujea)'],
        notes: ['indeterminate: estado "a medias"; se quita al interactuar.'],
      },
      {
        tag: 'ui-switch',
        description: 'Interruptor on/off para ajustes que se activan al instante. Participa en formularios.',
        code: '<ui-switch name="notificaciones" checked>Notificaciones</ui-switch>',
        slots: ['(por defecto): etiqueta', 'help: contenido rico de ayuda'],
        events: ['change: al cambiar (burbujea)'],
      },
      {
        tag: 'ui-radio',
        description: 'Opción de un ui-radio-group. No funciona sola: el grupo decide cuál está marcada y gestiona el teclado.',
        code: '<ui-radio-group name="plan" label="Plan" inline>\n  <ui-radio value="free">Gratis</ui-radio>\n  <ui-radio value="pro">Pro</ui-radio>\n</ui-radio-group>',
        slots: ['(por defecto): etiqueta'],
      },
      {
        tag: 'ui-image',
        description: 'Imagen con proporción, recorte, forma y oscurecido opcional para poner contenido encima.',
        code: '<ui-image src="montanas.jpg" alt="Montañas" ratio="16:9" overlay="gradient">\n  <ui-heading level="3">Texto sobre la imagen</ui-heading>\n  <span slot="caption">Pie de foto</span>\n</ui-image>',
        values: {
          ratio: 'ancho:alto (1:1, 4:3, 16:9, 21:9…)',
          fit: 'cover | contain',
          shape: 'none | circle | diamond | hexagon | triangle',
          overlay: 'none | dark | gradient',
          loading: 'lazy | eager',
        },
        slots: ['(por defecto): contenido sobre la imagen', 'caption: pie de foto'],
      },
      {
        tag: 'ui-skeleton',
        description: 'Silueta gris animada que imita un contenido mientras carga. Es decorativa (aria-hidden).',
        code: '<ui-skeleton lines="3"></ui-skeleton>\n<ui-skeleton variant="heading"></ui-skeleton>\n<ui-skeleton variant="image" ratio="4:3"></ui-skeleton>\n<ui-skeleton variant="circle" size="64"></ui-skeleton>\n<ui-skeleton variant="button"></ui-skeleton>',
        values: {
          variant: 'text | heading | image | circle | button | input',
          lines: '1–50',
          ratio: 'ancho:alto (imagen; 16:9 por defecto)',
          size: 'px (circle; 48 por defecto)',
        },
        notes: ['Para anunciar la carga, agrupa las piezas en ui-skeleton-group o marca el contenedor con aria-busy.'],
      },
    ],
  },
  {
    id: 'moleculas',
    title: 'Moléculas',
    components: [
      {
        tag: 'ui-select',
        description: 'Selector propio (sin <select> nativo), con búsqueda opcional. Sigue el patrón ARIA combobox + listbox y participa en formularios.',
        codes: [
          { language: 'html', code: '<ui-select label="País" name="pais" searchable></ui-select>' },
          { language: 'js', code: "select.options = [\n  { value: 've', label: 'Venezuela' },\n  { value: 'ar', label: 'Argentina' },\n];" },
        ],
        values: {
          placeholder: 'texto cuando no hay nada elegido',
          'empty-text': 'texto cuando la búsqueda no encuentra nada',
          options: 'JSON con las opciones: [{"value":"ve","label":"Venezuela"}]',
        },
        attributes: [
          { name: '.options', type: 'propiedad', values: 'array de { value, label }', description: 'Alternativa al atributo JSON' },
        ],
        slots: ['help: contenido rico de ayuda'],
        events: ['change: al elegir una opción (burbujea)'],
        notes: ['Teclado: ↑ ↓ moverse · Enter elegir · Escape cerrar · Tab salir.'],
      },
      {
        tag: 'ui-radio-group',
        description: 'Grupo de radios: solo uno marcado, flechas para moverse (como los radios nativos) y un único valor para el formulario.',
        code: '<ui-radio-group name="plan" label="Plan" value="free" inline>\n  <ui-radio value="free">Gratis</ui-radio>\n  <ui-radio value="pro">Pro</ui-radio>\n</ui-radio-group>',
        slots: ['(por defecto): opciones ui-radio', 'help: contenido rico de ayuda'],
        events: ['change: al cambiar la opción marcada (burbujea)'],
      },
      {
        tag: 'ui-navbar-item',
        description: 'Elemento de ui-navbar: un enlace (href), una acción (sin href) o un desplegable cuando contiene hijos con slot="dropdown".',
        code: '<ui-navbar-item href="#componentes" active>Componentes</ui-navbar-item>\n<ui-navbar-item>\n  Documentación\n  <ui-navbar-item slot="dropdown" href="#temas">Temas</ui-navbar-item>\n</ui-navbar-item>',
        slots: ['(por defecto): contenido del enlace', 'dropdown: elementos del desplegable'],
      },
      {
        tag: 'ui-skeleton-group',
        description: 'Composiciones de skeletons listas para usar, anunciadas una sola vez como carga.',
        code: '<ui-skeleton-group preset="card"></ui-skeleton-group>\n<ui-skeleton-group preset="form" count="4"></ui-skeleton-group>\n<ui-skeleton-group preset="list" count="3"></ui-skeleton-group>',
        values: { preset: 'card | form | media | list', count: 'número de piezas (1 o más)', label: 'texto que se anuncia como carga' },
        slots: ['(por defecto): piezas propias (sin preset)'],
      },
      {
        tag: 'ui-code-block',
        description: 'Bloque de código con botón de copiar, para documentación y ejemplos. El código se muestra como texto, nunca se interpreta como HTML.',
        codes: [
          { language: 'js', code: "import { html } from 'lit';\n\nhtml`<ui-code-block language=\"html\" .code=\${'<ui-button>Guardar</ui-button>'}></ui-code-block>`" },
          { language: 'html', code: '<ui-code-block language="html">&lt;ui-button&gt;Guardar&lt;/ui-button&gt;</ui-code-block>' },
        ],
        values: {
          language: 'etiqueta de la cabecera (html, js, bash…)',
          'copy-label': 'texto del botón antes de copiar',
          'copied-label': 'texto del botón tras copiar',
          'code-label': 'nombre accesible del bloque de código',
        },
        events: ['ui-copy: tras copiar, con detail.code'],
        notes: ['El código puede venir por la propiedad code o como texto dentro de la etiqueta (no hay slot: no se pinta dos veces).'],
      },
    ],
  },
  {
    id: 'organismos',
    title: 'Organismos',
    components: [
      {
        tag: 'ui-card',
        description: 'Tarjeta flat (sin sombra): se separa del fondo con borde y color.',
        code: '<ui-card variant="primary" hover>\n  <ui-heading slot="header" level="3">Título</ui-heading>\n  Contenido del cuerpo\n  <div slot="footer"><ui-button size="small">Acción</ui-button></div>\n</ui-card>',
        values: { variant: 'default | primary | secondary', size: 'small | default | large' },
        slots: ['media: imagen o vídeo', 'header: título', '(por defecto): cuerpo', 'footer: acciones'],
      },
      {
        tag: 'ui-carousel',
        description: 'Carrusel, slideshow o "uno y parte del siguiente", con flechas y puntos.',
        code: '<ui-carousel per-view="1" per-view-m="2" per-view-l="3" peek label="Destacados">\n  <ui-card>…</ui-card>\n  <ui-card>…</ui-card>\n</ui-carousel>',
        values: { navigation: 'both | arrows | dots | none', gap: 'small | medium | large' },
        attributes: [
          { name: 'per-view', type: 'number', values: '1–6', description: 'Elementos visibles; también per-view-s, per-view-m, per-view-l y per-view-xl' },
        ],
        slots: ['(por defecto): elementos del carrusel'],
      },
      {
        tag: 'ui-drawer',
        description: 'Panel lateral sobre <dialog> nativo: queda por encima de todo, atrapa el foco y bloquea el resto de la página.',
        code: '<ui-button data-ui-toggle="menu-demo">Abrir panel</ui-button>\n<ui-drawer id="menu-demo" label="Menú" overlay>\n  <nav>…</nav>\n</ui-drawer>',
        values: { mode: 'slide | push | reveal | none', 'bg-close': 'false para no cerrar al hacer clic fuera', 'esc-close': 'false para no cerrar con Escape', 'close-button': 'false para no mostrar el botón de cerrar' },
        methods: ['show(): Promise<boolean>', 'hide(reason?): Promise<boolean>', 'toggle(): Promise<boolean>'],
        events: ['ui-before-show (cancelable)', 'ui-shown', 'ui-before-hide (cancelable, detail.reason)', 'ui-hidden (detail.reason)'],
        slots: ['(por defecto): contenido del panel'],
      },
      {
        tag: 'ui-modal',
        description: 'Ventana modal sobre <dialog> nativo: top layer, foco atrapado y página inerte.',
        code: '<ui-button data-ui-toggle="aviso-demo" variant="primary">Abrir modal</ui-button>\n<ui-modal id="aviso-demo" size="large">\n  <ui-heading slot="header" level="2">Título</ui-heading>\n  Contenido\n  <div slot="footer"><ui-button data-ui-toggle="aviso-demo">Cerrar</ui-button></div>\n</ui-modal>',
        values: { size: 'default (600px) | large (1200px) | full', 'bg-close': 'false para no cerrar al hacer clic fuera', 'esc-close': 'false para no cerrar con Escape', 'close-button': 'false para no mostrar el botón de cerrar' },
        methods: ['show(): Promise<boolean>', 'hide(reason?): Promise<boolean>', 'toggle(): Promise<boolean>'],
        events: ['ui-before-show (cancelable)', 'ui-shown', 'ui-before-hide (cancelable, detail.reason)', 'ui-hidden (detail.reason)'],
        slots: ['header: título', '(por defecto): contenido', 'footer: acciones'],
        notes: ['alert: rol "alertdialog", para confirmaciones que exigen respuesta.'],
      },
      {
        tag: 'ui-navbar',
        description: 'Barra de navegación con zonas logo / left / center / right y menú móvil.',
        code: '<ui-navbar label="Principal" sticky>\n  <a slot="logo" href="/">Marca</a>\n  <ui-navbar-item slot="left" href="/">Inicio</ui-navbar-item>\n  <ui-navbar-item slot="right" href="/docs">Docs</ui-navbar-item>\n</ui-navbar>',
        values: { transparent: 'light | dark', drawer: 'id de un ui-drawer que abre el botón de menú en móvil' },
        slots: ['logo: marca', 'left: enlaces a la izquierda', 'center: enlaces centrados', 'right: enlaces a la derecha'],
      },
      {
        tag: 'ui-notification',
        description: 'Notificación (toast). Normalmente se crea con notify(), que devuelve el elemento como control.',
        codes: [
          { language: 'js', code: "import { notify } from '@jesusuzcategui/giselo-package-frontend';\n\nconst n = notify({ message: 'Guardado', status: 'success' });\nn.closed.then((reason) => console.log('cerrada por', reason)); // timeout | button | escape | api" },
        ],
        values: { status: 'default | primary | success | warning | danger', timeout: 'ms hasta cerrarse sola (0 = no se cierra sola)', group: 'grupo para cerrarlas juntas con closeAll(group)' },
        methods: ['close(reason?): Promise', 'closed: Promise<reason>'],
        events: ['ui-shown', 'ui-before-hide (cancelable, detail.reason)', 'ui-hidden (detail.reason)'],
        slots: ['(por defecto): mensaje (texto, nunca HTML)'],
        notes: ['El temporizador se pausa con el ratón encima o con el foco dentro.'],
      },
    ],
  },
  {
    id: 'layout',
    title: 'Layout',
    components: [
      {
        tag: 'ui-container',
        description: 'Contenedor centrado con ancho máximo y márgenes laterales responsivos.',
        code: '<ui-container size="small">…</ui-container>',
        values: { size: 'xsmall | small | default | large | xlarge | full' },
        slots: ['(por defecto): contenido'],
      },
      {
        tag: 'ui-grid',
        description: 'Grilla responsiva de 12 columnas: atajo de hijos iguales (columns) o control fino por hijo (span).',
        code: '<ui-grid columns="1" columns-m="2" columns-l="4" gap="small">\n  <div>1</div>\n  <div>2</div>\n</ui-grid>\n\n<ui-grid>\n  <div span="12" span-m="8">Principal</div>\n  <div span="12" span-m="4">Lateral</div>\n</ui-grid>',
        values: { gap: 'small | medium | large | collapse' },
        attributes: [
          { name: 'columns', type: 'number', values: '1–6', description: 'Hijos iguales por fila; también columns-s, columns-m, columns-l y columns-xl' },
          { name: 'span', type: 'number', values: '1–12', description: 'En cada hijo: columnas que ocupa; también span-s, span-m, span-l y span-xl' },
        ],
        slots: ['(por defecto): celdas'],
      },
    ],
  },
];
