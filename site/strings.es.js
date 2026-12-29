// Textos de la página en español.
export const STRINGS = {
  lang: 'es',
  other: { lang: 'en', href: './', label: 'English' },
  ids: { home: 'inicio', install: 'instalacion', components: 'componentes', themes: 'temas', docs: 'documentacion' },
  skip: 'Saltar a los componentes',
  nav: {
    components: 'Componentes',
    themes: 'Temas',
    docs: 'Documentación',
    repository: 'Repositorio',
    menu: 'Menú',
    home: 'Inicio',
    install: 'Instalación',
  },
  hero: {
    title: 'Giselo Package Frontend',
    lead: (count) =>
      `Sistema de diseño de Web Components hecho con Lit: ${count} componentes, 8 temas de color y utilidades de formularios, iconos y animación, listos para instalar en cualquier proyecto.`,
    badges: (count) => ['Lit 3', `${count} componentes`, '8 temas', 'WCAG 2.1 AA', 'Sin framework'],
    cta: 'Ver componentes',
    repo: 'Repositorio',
    repoNoteBefore: 'Vive en GitHub Packages: necesita un token con read:packages. Sin token, instálalo desde git con',
    repoNoteAfter: '.',
    creditLead: 'Inspirado en',
    creditTail: '(getuikit.com): los componentes son una implementación propia en Web Components, no una copia.',
  },
  install: {
    title: 'Instalación',
    lead: 'Desde GitHub Packages (con token), desde git o desde una carpeta local.',
    step1: '1. Configurar el registro y el token',
    registryNote:
      'GitHub Packages pide un token con `read:packages` en el `.npmrc` del proyecto, también para paquetes públicos.',
    step2: '2. Instalar el paquete',
    alternativesComment: '# sin registro ni token (el repositorio es público): por HTTPS o por SSH',
    localComment: '# desde una carpeta local (enlace simbólico: los cambios se ven al instante)',
    step3: '3. Instalar Lit',
    peersNote:
      '`lit` y `@lit/context` son dependencias peer: se instalan en el proyecto que consume el paquete, para que haya una sola instancia de Lit en la app.',
    step4: '4. Importar y usar',
    imports: (count) => `import '@jesusuzcategui/giselo-package-frontend';                     // registra los ${count} componentes
import '@jesusuzcategui/giselo-package-frontend/styles/tokens.css';   // tokens de diseño
import '@jesusuzcategui/giselo-package-frontend/styles/themes.css';   // los 8 temas
import '@jesusuzcategui/giselo-package-frontend/icons';               // iconos por nombre (opcional)`,
    usage: '<ui-button variant="primary">Guardar</ui-button>',
    bundlerNote:
      'El paquete se distribuye como código fuente ESM: el proyecto que lo consume necesita un bundler (Vite) que resuelva `lit` y los CSS. La tipografía Geist es opcional: `npm install @fontsource-variable/geist`.',
  },
  components: {
    title: 'Componentes',
    lead: (count) =>
      `${count} componentes organizados con atomic design. Cada uno muestra un ejemplo en vivo, su código y su API, generada a partir de la clase del componente.`,
    groupsLabel: 'Grupos de componentes',
    apiCaption: (tag) => `API de ${tag}`,
    th: ['Atributo', 'Tipo', 'Por defecto', 'Valores admitidos'],
    slots: 'Slots',
    events: 'Eventos',
    methods: 'Métodos',
    notes: 'Notas',
  },
  themes: {
    title: 'Temas',
    lead: 'Ocho temas de color; todos cumplen el contraste WCAG 2.1 AA. Esta página usa `latte` (claro) por defecto; el del paquete, si no se indica otro, es `mocha` (oscuro).',
    pickerLabel: 'Tema de la página',
    changeTitle: 'Cambiar de tema',
    js: `import { setTheme, getTheme, THEMES } from '@jesusuzcategui/giselo-package-frontend';

setTheme('nord');          // aplica el tema, lo guarda en localStorage y avisa (ui-theme-change)
getTheme();               // 'nord'
THEMES.map((theme) => theme.id); // los 8 ids`,
    html: '<!-- sin JavaScript, antes de pintar -->\n<html data-theme="latte">',
  },
  docs: {
    title: 'Documentación',
    lead: 'Guías cortas de las utilidades que acompañan a los componentes.',
    blocks: [
      {
        title: 'Formularios y validación',
        text: 'Los campos (ui-input, ui-select, ui-checkbox, ui-switch, ui-radio-group) participan en el formulario como sus equivalentes nativos. validateForm muestra el mensaje junto a cada campo en vez del globo del navegador.',
        language: 'js',
        code: `import { validateForm, clearErrorsOnInput } from '@jesusuzcategui/giselo-package-frontend';

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (validateForm(form)) enviar();
});

clearErrorsOnInput(form); // quita el error de un campo en cuanto se corrige`,
      },
      {
        title: 'Iconos',
        text: 'Los iconos son de Lucide y se importan uno a uno. Por nombre hay que registrarlos: el conjunto por defecto (41 iconos) o solo los que use la app.',
        language: 'js',
        code: `import '@jesusuzcategui/giselo-package-frontend/icons'; // conjunto por defecto

// o solo los que hacen falta
import { registerIcons } from '@jesusuzcategui/giselo-package-frontend';
import { Search } from '@jesusuzcategui/giselo-package-frontend/icons/lucide';

registerIcons({ search: Search });`,
      },
      {
        title: 'Modales y notificaciones sin HTML',
        text: 'openModal, confirmModal y alertModal crean el modal al vuelo, devuelven una promesa con la respuesta y lo eliminan del DOM. notify lanza un toast y devuelve el elemento para controlarlo.',
        language: 'js',
        code: `import { confirmModal, notify } from '@jesusuzcategui/giselo-package-frontend';

if (await confirmModal({ title: 'Eliminar', message: '¿Seguro?', danger: true })) {
  const aviso = notify({ message: 'Eliminado', status: 'success' });
  aviso.closed.then((reason) => console.log('cerrada por', reason));
}`,
      },
      {
        title: 'ApiService',
        text: 'Utilidad HTTP opcional (axios) con errores tipados. Por defecto llama a /api en el mismo origen; VITE_API_URL apunta a otro backend.',
        language: 'js',
        code: `import { ApiService, ApiError } from '@jesusuzcategui/giselo-package-frontend';

const api = new ApiService({ baseURL: 'https://api.ejemplo.com' });

try {
  const usuario = await api.get('/usuarios/1');
} catch (error) {
  if (error instanceof ApiError) console.log(error.status, error.message);
}`,
      },
      {
        title: 'Astro',
        text: 'Una integración inyecta en todas las páginas los estilos base y el tema (con script: true, también el módulo del paquete), y los tipos generados dan atributos a las etiquetas ui-*. Como Astro solo escribe atributos, las propiedades con datos van en JSON (options, icon) y los eventos se escuchan desde un <script>.',
        language: 'js',
        code: `// astro.config.mjs
import giseloPackageFrontend from '@jesusuzcategui/giselo-package-frontend/astro';

export default defineConfig({
  integrations: [giseloPackageFrontend({ theme: 'latte', icons: true })],
});`,
      },
      {
        title: 'Astro: importar solo lo que usas',
        text: 'Con script: false la integración no registra nada: cada página importa los componentes que necesita con rutas profundas. Cada archivo registra su custom element y arrastra lo que necesita; la entrada principal registra los 24.',
        language: 'js',
        code: `// src/layouts/Base.astro
<script>
  import '@jesusuzcategui/giselo-package-frontend/components/atoms/ui-button.js';
  import '@jesusuzcategui/giselo-package-frontend/components/organisms/ui-modal.js';
</script>`,
      },
      {
        title: 'Bloques de código',
        text: 'ui-code-block muestra código como texto (nunca lo interpreta) con un botón de copiar. Esta misma página lo usa para todos los ejemplos.',
        language: 'js',
        code: `import { html } from 'lit';

html\`<ui-code-block language="html" .code=\${'<ui-button>Guardar</ui-button>'}></ui-code-block>\``,
      },
    ],
  },
  footer: {
    author: 'Autor',
    repository: 'Repositorio',
    page: 'Página',
    creditLead: 'Inspirado en',
    creditTail: '(getuikit.com). Implementación propia de Web Components con Lit; no es una copia ni un fork de UIKit.',
    icons: 'Los iconos son de Lucide (ISC).',
    license: 'Licencia',
  },
  code: { copy: 'Copiar', copied: 'Copiado', label: 'Código' },
  example: {
    carouselLabel: 'Destacados',
    selectLabel: 'País',
    selectPlaceholder: 'Selecciona una opción',
    selectEmpty: 'Sin resultados',
    notifyButton: 'Lanzar notificación',
    notifyMessage: 'Guardado',
    carouselItem: (n) => `Elemento ${n} del carrusel`,
    imageTitle: 'Montañas',
    imageAlt: 'Montañas',
    imageCaption: 'Pie de foto',
  },
};
