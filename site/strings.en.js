// Textos de la página en inglés (idioma por defecto).
export const STRINGS = {
  lang: 'en',
  other: { lang: 'es', href: './es.html', label: 'Español' },
  ids: { home: 'home', install: 'install', components: 'components', themes: 'themes', docs: 'documentation' },
  skip: 'Skip to the components',
  nav: {
    components: 'Components',
    themes: 'Themes',
    docs: 'Documentation',
    repository: 'Repository',
    menu: 'Menu',
    home: 'Home',
    install: 'Installation',
  },
  hero: {
    title: 'Giselo Package Frontend',
    lead: (count) =>
      `A design system of Web Components built with Lit: ${count} components, 8 color themes and form, icon and motion utilities, ready to install in any project.`,
    badges: (count) => ['Lit 3', `${count} components`, '8 themes', 'WCAG 2.1 AA', 'No framework'],
    cta: 'Browse components',
    repo: 'Repository',
    repoNoteBefore: 'It lives on GitHub Packages: it needs a token with read:packages. With no token, install it from git with',
    repoNoteAfter: '.',
    creditLead: 'Inspired by',
    creditTail: '(getuikit.com): the components are an original implementation in Web Components, not a copy.',
  },
  install: {
    title: 'Installation',
    lead: 'From GitHub Packages (with a token), from git or from a local folder.',
    step1: '1. Set the registry and the token',
    registryNote: 'GitHub Packages needs a token with `read:packages` in the project `.npmrc`, even for public packages.',
    step2: '2. Install the package',
    alternativesComment: '# with no registry and no token (the repository is public): over HTTPS or SSH',
    localComment: '# from a local folder (symlink: changes show up immediately)',
    step3: '3. Install Lit',
    peersNote:
      '`lit` and `@lit/context` are peer dependencies: they are installed in the project that consumes the package, so the app has a single Lit instance.',
    step4: '4. Import and use',
    imports: (count) => `import '@jesusuzcategui/giselo-package-frontend';                     // registers the ${count} components
import '@jesusuzcategui/giselo-package-frontend/styles/tokens.css';   // design tokens
import '@jesusuzcategui/giselo-package-frontend/styles/themes.css';   // the 8 themes
import '@jesusuzcategui/giselo-package-frontend/icons';               // icons by name (optional)`,
    usage: '<ui-button variant="primary">Save</ui-button>',
    bundlerNote:
      'The package ships as ESM source code: the consuming project needs a bundler (Vite) that resolves `lit` and the CSS files. The Geist typeface is optional: `npm install @fontsource-variable/geist`.',
  },
  components: {
    title: 'Components',
    lead: (count) =>
      `${count} components organized with atomic design. Each one shows a live example, its code and its API, generated from the component class.`,
    groupsLabel: 'Component groups',
    apiCaption: (tag) => `API of ${tag}`,
    th: ['Attribute', 'Type', 'Default', 'Allowed values'],
    slots: 'Slots',
    events: 'Events',
    methods: 'Methods',
    notes: 'Notes',
  },
  themes: {
    title: 'Themes',
    lead: 'Eight color themes; all of them meet WCAG 2.1 AA contrast. This page uses `latte` (light) by default; the package default, when none is set, is `mocha` (dark).',
    pickerLabel: 'Page theme',
    changeTitle: 'Change the theme',
    js: `import { setTheme, getTheme, THEMES } from '@jesusuzcategui/giselo-package-frontend';

setTheme('nord');          // applies the theme, saves it in localStorage and notifies (ui-theme-change)
getTheme();               // 'nord'
THEMES.map((theme) => theme.id); // the 8 ids`,
    html: '<!-- no JavaScript, before painting -->\n<html data-theme="latte">',
  },
  docs: {
    title: 'Documentation',
    lead: 'Short guides to the utilities that come with the components.',
    blocks: [
      {
        title: 'Forms and validation',
        text: 'The fields (ui-input, ui-select, ui-checkbox, ui-switch, ui-radio-group) take part in the form like their native counterparts. validateForm shows the message next to each field instead of the browser bubble.',
        language: 'js',
        code: `import { validateForm, clearErrorsOnInput } from '@jesusuzcategui/giselo-package-frontend';

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (validateForm(form)) send();
});

clearErrorsOnInput(form); // clears the error of a field as soon as it is fixed`,
      },
      {
        title: 'Icons',
        text: 'Icons come from Lucide and are imported one by one. To use them by name they must be registered: the default set (41 icons) or only the ones the app uses.',
        language: 'js',
        code: `import '@jesusuzcategui/giselo-package-frontend/icons'; // default set

// or only the ones you need
import { registerIcons } from '@jesusuzcategui/giselo-package-frontend';
import { Search } from '@jesusuzcategui/giselo-package-frontend/icons/lucide';

registerIcons({ search: Search });`,
      },
      {
        title: 'Modals and notifications without HTML',
        text: 'openModal, confirmModal and alertModal create the modal on the fly, return a promise with the answer and remove it from the DOM. notify launches a toast and returns the element so you can control it.',
        language: 'js',
        code: `import { confirmModal, notify } from '@jesusuzcategui/giselo-package-frontend';

if (await confirmModal({ title: 'Delete', message: 'Are you sure?', danger: true })) {
  const notice = notify({ message: 'Deleted', status: 'success' });
  notice.closed.then((reason) => console.log('closed by', reason));
}`,
      },
      {
        title: 'ApiService',
        text: 'Optional HTTP utility (axios) with typed errors. By default it calls /api on the same origin; VITE_API_URL points to another backend.',
        language: 'js',
        code: `import { ApiService, ApiError } from '@jesusuzcategui/giselo-package-frontend';

const api = new ApiService({ baseURL: 'https://api.example.com' });

try {
  const user = await api.get('/users/1');
} catch (error) {
  if (error instanceof ApiError) console.log(error.status, error.message);
}`,
      },
      {
        title: 'Astro',
        text: 'An integration injects the base styles and the theme into every page (with script: true, the package module too), and generated types give attributes to the ui-* tags. Since Astro only writes attributes, properties that carry data go as JSON (options, icon) and events are listened to from a <script>.',
        language: 'js',
        code: `// astro.config.mjs
import giseloPackageFrontend from '@jesusuzcategui/giselo-package-frontend/astro';

export default defineConfig({
  integrations: [giseloPackageFrontend({ theme: 'latte', icons: true })],
});`,
      },
      {
        title: 'Astro: import only what you use',
        text: 'With script: false the integration registers nothing: each page imports the components it needs with deep paths. Each file registers its own custom element and pulls in what it needs; the package entry registers all 24.',
        language: 'js',
        code: `// src/layouts/Base.astro
<script>
  import '@jesusuzcategui/giselo-package-frontend/components/atoms/ui-button.js';
  import '@jesusuzcategui/giselo-package-frontend/components/organisms/ui-modal.js';
</script>`,
      },
      {
        title: 'Code blocks',
        text: 'ui-code-block shows code as text (it never interprets it) with a copy button. This very page uses it for every example.',
        language: 'js',
        code: `import { html } from 'lit';

html\`<ui-code-block language="html" .code=\${'<ui-button>Save</ui-button>'}></ui-code-block>\``,
      },
    ],
  },
  footer: {
    author: 'Author',
    repository: 'Repository',
    page: 'Page',
    creditLead: 'Inspired by',
    creditTail: '(getuikit.com). An original implementation of Web Components with Lit; not a copy or a fork of UIKit.',
    icons: 'Icons are from Lucide (ISC).',
    license: 'License',
  },
  code: { copy: 'Copy', copied: 'Copied', label: 'Code' },
  example: {
    carouselLabel: 'Featured',
    selectLabel: 'Country',
    selectPlaceholder: 'Select an option',
    selectEmpty: 'No results',
    notifyButton: 'Show notification',
    notifyMessage: 'Saved',
    carouselItem: (n) => `Carousel item ${n}`,
    imageTitle: 'Mountains',
    imageAlt: 'Mountains',
    imageCaption: 'Caption',
  },
};
