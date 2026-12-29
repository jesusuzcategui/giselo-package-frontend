// Página de presentación y documentación del paquete (GitHub Pages).
// Se pinta en el DOM ligero (sin shadow root) para que los ids de las secciones funcionen como anclas
// y el CSS de site.css pueda maquetar la página. Los componentes ui-* siguen con su propio shadow root.
import { LitElement, html, nothing } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import '../src/index.js';
import '../src/icons/index.js';
import { THEMES, getTheme, setTheme } from '../src/services/theme.js';
import { notify } from '../src/components/organisms/ui-notification.js';
import { CATALOG, COMPONENT_COUNT, INSPIRATION_URL, REPO, REPO_URL, SITE_URL } from './catalog.js';
import { apiRows } from './api.js';

const asset = (path) => `${import.meta.env.BASE_URL}${path}`;

const INSTALL = `npm install git+ssh://git@github.com/${REPO}.git#main`;
const INSTALL_PUBLIC = `npm install github:${REPO}`;
const PEERS = 'npm install lit @lit/context';
const IMPORTS = `import 'giselo-package-frontend';                     // registra los ${COMPONENT_COUNT} componentes
import 'giselo-package-frontend/styles/tokens.css';   // tokens de diseño
import 'giselo-package-frontend/styles/themes.css';   // los 8 temas
import 'giselo-package-frontend/icons';               // iconos por nombre (opcional)`;
const USAGE = '<ui-button variant="primary">Guardar</ui-button>';
const THEME_JS = `import { setTheme, getTheme, THEMES } from 'giselo-package-frontend';

setTheme('nord');          // aplica el tema, lo guarda en localStorage y avisa (ui-theme-change)
getTheme();               // 'nord'
THEMES.map((theme) => theme.id); // los 8 ids`;
const THEME_HTML = '<!-- sin JavaScript, antes de pintar -->\n<html data-theme="latte">';

const COLOR_TOKENS = [
  '--ui-primary',
  '--ui-primary-text',
  '--ui-secondary',
  '--ui-success',
  '--ui-warning',
  '--ui-danger',
  '--ui-background',
  '--ui-surface',
  '--ui-muted',
  '--ui-border',
  '--ui-text',
  '--ui-text-muted',
];

const COUNTRIES = [
  { value: 've', label: 'Venezuela' },
  { value: 'ar', label: 'Argentina' },
  { value: 'mx', label: 'México' },
  { value: 'es', label: 'España' },
];

const DOCS = [
  {
    title: 'Formularios y validación',
    text: 'Los campos (ui-input, ui-select, ui-checkbox, ui-switch, ui-radio-group) participan en el formulario como sus equivalentes nativos. validateForm muestra el mensaje junto a cada campo en vez del globo del navegador.',
    language: 'js',
    code: `import { validateForm, clearErrorsOnInput } from 'giselo-package-frontend';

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
    code: `import 'giselo-package-frontend/icons'; // conjunto por defecto

// o solo los que hacen falta
import { registerIcons } from 'giselo-package-frontend';
import { Search } from 'giselo-package-frontend/icons/lucide';

registerIcons({ search: Search });`,
  },
  {
    title: 'Modales y notificaciones sin HTML',
    text: 'openModal, confirmModal y alertModal crean el modal al vuelo, devuelven una promesa con la respuesta y lo eliminan del DOM. notify lanza un toast y devuelve el elemento para controlarlo.',
    language: 'js',
    code: `import { confirmModal, notify } from 'giselo-package-frontend';

if (await confirmModal({ title: 'Eliminar', message: '¿Seguro?', danger: true })) {
  const aviso = notify({ message: 'Eliminado', status: 'success' });
  aviso.closed.then((reason) => console.log('cerrada por', reason));
}`,
  },
  {
    title: 'ApiService',
    text: 'Utilidad HTTP opcional (axios) con errores tipados. Por defecto llama a /api en el mismo origen; VITE_API_URL apunta a otro backend.',
    language: 'js',
    code: `import { ApiService, ApiError } from 'giselo-package-frontend';

const api = new ApiService({ baseURL: 'https://api.ejemplo.com' });

try {
  const usuario = await api.get('/usuarios/1');
} catch (error) {
  if (error instanceof ApiError) console.log(error.status, error.message);
}`,
  },
  {
    title: 'Bloques de código',
    text: 'ui-code-block muestra código como texto (nunca lo interpreta) con un botón de copiar. Esta misma página lo usa para todos los ejemplos.',
    language: 'js',
    code: `import { html } from 'lit';

html\`<ui-code-block language="html" .code=\${'<ui-button>Guardar</ui-button>'}></ui-code-block>\``,
  },
];

// Ejemplos que no pueden salir del texto del catálogo (necesitan propiedades, eventos o imágenes reales)
const RENDERERS = {
  'ui-image': () => html`
    <ui-image src=${asset('images/mountains.svg')} alt="Montañas" ratio="16:9" overlay="gradient">
      <ui-heading level="3">Montañas</ui-heading>
      <span slot="caption">Pie de foto</span>
    </ui-image>
  `,
  'ui-select': () => html`<ui-select label="País" name="pais" searchable .options=${COUNTRIES}></ui-select>`,
  'ui-carousel': () => html`
    <ui-carousel per-view="1" per-view-m="2" per-view-l="3" label="Destacados">
      ${[1, 2, 3, 4].map(
        (n) => html`
          <ui-card>
            <ui-heading slot="header" level="3">${n}</ui-heading>
            <ui-text>Elemento ${n} del carrusel.</ui-text>
          </ui-card>
        `,
      )}
    </ui-carousel>
  `,
  'ui-code-block': () => html`<ui-code-block language="html" .code=${USAGE}></ui-code-block>`,
  'ui-notification': () => html`
    <ui-button variant="primary" @click=${() => notify({ message: 'Guardado', status: 'success' })}>Lanzar notificación</ui-button>
  `,
};

export class SiteApp extends LitElement {
  static properties = {
    _theme: { state: true },
  };

  constructor() {
    super();
    this._theme = getTheme();
  }

  // DOM ligero: los ids de las secciones son anclas del documento y el CSS de la página los maqueta
  createRenderRoot() {
    return this;
  }

  // El ancla inicial (p. ej. #ui-button) no existe hasta que se pinta la página: se desplaza al terminar
  firstUpdated() {
    const id = location.hash.slice(1);
    if (id) this.querySelector(`#${CSS.escape(id)}`)?.scrollIntoView?.();
  }

  #onThemeChange(event) {
    setTheme(event.target.value);
    this._theme = getTheme();
  }

  // Al elegir un enlace del menú móvil, se cierra el drawer
  #onMenuClick(event) {
    if (event.composedPath().some((node) => node.tagName === 'A')) {
      this.querySelector('#site-menu')?.hide();
    }
  }

  #hero() {
    return html`
      <section class="hero" id="inicio">
        <ui-display size="xlarge" level="1">Giselo Package Frontend</ui-display>
        <ui-text variant="lead">
          Sistema de diseño de Web Components hecho con Lit: ${COMPONENT_COUNT} componentes, 8 temas de color y utilidades
          de formularios, iconos y animación, listos para instalar en cualquier proyecto.
        </ui-text>
        <ul class="badges" role="list">
          <li>Lit 3</li>
          <li>${COMPONENT_COUNT} componentes</li>
          <li>8 temas</li>
          <li>WCAG 2.1 AA</li>
          <li>Sin framework</li>
        </ul>
        <div class="actions">
          <ui-button variant="primary" @click=${() => this.querySelector('#componentes')?.scrollIntoView({ behavior: 'smooth' })}>
            Ver componentes
          </ui-button>
          <a class="link-button" href=${REPO_URL} target="_blank" rel="noopener noreferrer">
            <ui-icon name="external-link"></ui-icon> Repositorio
          </a>
        </div>
        <ui-code-block language="bash" .code=${INSTALL}></ui-code-block>
        <ui-text variant="small">
          El repositorio es privado: hace falta acceso. Cuando sea público bastará <code>${INSTALL_PUBLIC}</code>.
        </ui-text>
        <p class="credit">
          Inspirado en <a href=${INSPIRATION_URL} target="_blank" rel="noopener noreferrer">UIKit 3</a> (getuikit.com): los
          componentes son una implementación propia en Web Components, no una copia.
        </p>
      </section>
    `;
  }

  #install() {
    return html`
      <section class="section" id="instalacion">
        <ui-heading level="2">Instalación</ui-heading>
        <ui-text variant="lead">Desde una carpeta local, desde el repositorio git o, cuando sea público, por su nombre.</ui-text>

        <div class="doc">
          <ui-heading level="3">1. Instalar el paquete</ui-heading>
          <ui-code-block language="bash" .code=${INSTALL}></ui-code-block>
          <ui-code-block language="bash" .code=${`# desde una carpeta local (enlace simbólico: los cambios se ven al instante)\nnpm install ../giselo-package-frontend`}></ui-code-block>
        </div>

        <div class="doc">
          <ui-heading level="3">2. Instalar Lit</ui-heading>
          <ui-text>
            <code>lit</code> y <code>@lit/context</code> son dependencias <em>peer</em>: se instalan en el proyecto que consume
            el paquete, para que haya una sola instancia de Lit en la app.
          </ui-text>
          <ui-code-block language="bash" .code=${PEERS}></ui-code-block>
        </div>

        <div class="doc">
          <ui-heading level="3">3. Importar y usar</ui-heading>
          <ui-code-block language="js" .code=${IMPORTS}></ui-code-block>
          <ui-code-block language="html" .code=${USAGE}></ui-code-block>
          <ui-text variant="small">
            El paquete se distribuye como código fuente ESM: el proyecto que lo consume necesita un bundler (Vite) que
            resuelva <code>lit</code> y los CSS. La tipografía Geist es opcional:
            <code>npm install @fontsource-variable/geist</code>.
          </ui-text>
        </div>
      </section>
    `;
  }

  #component(entry) {
    const rows = apiRows(entry);
    const codes = entry.codes ?? [{ language: 'html', code: entry.code }];
    const example = RENDERERS[entry.tag]?.() ?? unsafeHTML(entry.code ?? '');

    return html`
      <article class="component" id=${entry.tag}>
        <ui-heading level="4"><code>${entry.tag}</code></ui-heading>
        <ui-text>${entry.description}</ui-text>

        <div class="example">${example}</div>
        ${codes.map((block) => html`<ui-code-block language=${block.language} .code=${block.code}></ui-code-block>`)}

        ${rows.length
          ? html`
              <div class="table-wrap">
                <table class="api">
                  <caption>
                    API de <code>${entry.tag}</code>
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Atributo</th>
                      <th scope="col">Tipo</th>
                      <th scope="col">Por defecto</th>
                      <th scope="col">Valores admitidos</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${rows.map(
                      (row) => html`
                        <tr>
                          <th scope="row"><code>${row.name}</code></th>
                          <td>${row.type}</td>
                          <td><code>${row.default}</code></td>
                          <td>${row.values || '—'}</td>
                        </tr>
                      `,
                    )}
                  </tbody>
                </table>
              </div>
            `
          : nothing}

        <dl class="meta">
          ${this.#meta('Slots', entry.slots)} ${this.#meta('Eventos', entry.events)} ${this.#meta('Métodos', entry.methods)}
        </dl>

        ${entry.notes?.length
          ? html`<ul class="notes">
              ${entry.notes.map((note) => html`<li>${note}</li>`)}
            </ul>`
          : nothing}
      </article>
    `;
  }

  #meta(title, items) {
    if (!items?.length) return nothing;
    return html`
      <div>
        <dt>${title}</dt>
        <dd>
          <ul>
            ${items.map((item) => html`<li>${item}</li>`)}
          </ul>
        </dd>
      </div>
    `;
  }

  #components() {
    return html`
      <section class="section" id="componentes">
        <ui-heading level="2">Componentes</ui-heading>
        <ui-text variant="lead">
          ${COMPONENT_COUNT} componentes organizados con atomic design. Cada uno muestra un ejemplo en vivo, su código y su
          API, generada a partir de la clase del componente.
        </ui-text>

        <nav class="group-nav" aria-label="Grupos de componentes">
          <ul role="list">
            ${CATALOG.map((group) => html`<li><a href="#${group.id}">${group.title}</a></li>`)}
          </ul>
        </nav>

        ${CATALOG.map(
          (group) => html`
            <section class="group" id=${group.id}>
              <ui-heading level="3">${group.title}</ui-heading>
              ${group.components.map((entry) => this.#component(entry))}
            </section>
          `,
        )}
      </section>
    `;
  }

  #themes() {
    return html`
      <section class="section" id="temas">
        <ui-heading level="2">Temas</ui-heading>
        <ui-text variant="lead">
          Ocho temas de color; todos cumplen el contraste WCAG 2.1 AA. Esta página usa <code>latte</code> (claro) por
          defecto; el del paquete, si no se indica otro, es <code>mocha</code> (oscuro).
        </ui-text>

        <div class="theme-picker">
          <ui-select
            label="Tema de la página"
            .options=${THEMES.map((theme) => ({ value: theme.id, label: theme.label }))}
            .value=${this._theme}
            @change=${this.#onThemeChange}
          ></ui-select>
        </div>

        <ul class="swatches" role="list">
          ${COLOR_TOKENS.map(
            (token) => html`
              <li><span class="swatch" style="background-color: var(${token})"></span><code>${token}</code></li>
            `,
          )}
        </ul>

        <div class="doc">
          <ui-heading level="3">Cambiar de tema</ui-heading>
          <ui-code-block language="js" .code=${THEME_JS}></ui-code-block>
          <ui-code-block language="html" .code=${THEME_HTML}></ui-code-block>
        </div>
      </section>
    `;
  }

  #docs() {
    return html`
      <section class="section" id="documentacion">
        <ui-heading level="2">Documentación</ui-heading>
        <ui-text variant="lead">Guías cortas de las utilidades que acompañan a los componentes.</ui-text>
        ${DOCS.map(
          (doc) => html`
            <div class="doc">
              <ui-heading level="3">${doc.title}</ui-heading>
              <ui-text>${doc.text}</ui-text>
              <ui-code-block language=${doc.language} .code=${doc.code}></ui-code-block>
            </div>
          `,
        )}
      </section>
    `;
  }

  #footer() {
    return html`
      <footer class="footer">
        <ui-container>
          <p>
            Repositorio: <a href=${REPO_URL} target="_blank" rel="noopener noreferrer">github.com/${REPO}</a> · Página:
            <a href=${SITE_URL}>${SITE_URL}</a>
          </p>
          <p>
            Inspirado en <a href=${INSPIRATION_URL} target="_blank" rel="noopener noreferrer">UIKit 3</a> (getuikit.com).
            Implementación propia de Web Components con Lit; no es una copia ni un fork de UIKit.
          </p>
          <p>Los iconos son de <a href="https://lucide.dev" target="_blank" rel="noopener noreferrer">Lucide</a> (ISC).</p>
        </ui-container>
      </footer>
    `;
  }

  render() {
    return html`
      <a class="skip" href="#componentes">Saltar a los componentes</a>

      <ui-navbar label="Principal" drawer="site-menu" sticky>
        <a slot="logo" class="logo" href="#inicio">Giselo Package Frontend</a>
        <ui-navbar-item slot="left" href="#componentes">Componentes</ui-navbar-item>
        <ui-navbar-item slot="left" href="#temas">Temas</ui-navbar-item>
        <ui-navbar-item slot="left" href="#documentacion">Documentación</ui-navbar-item>
        <a slot="right" class="nav-link" href=${REPO_URL} target="_blank" rel="noopener noreferrer">Repositorio</a>
      </ui-navbar>

      <ui-drawer id="site-menu" label="Menú" overlay @click=${this.#onMenuClick}>
        <nav aria-label="Menú">
          <ul class="menu">
            <li><a href="#inicio">Inicio</a></li>
            <li><a href="#instalacion">Instalación</a></li>
            <li><a href="#componentes">Componentes</a></li>
            <li><a href="#temas">Temas</a></li>
            <li><a href="#documentacion">Documentación</a></li>
            <li><a href=${REPO_URL} target="_blank" rel="noopener noreferrer">Repositorio</a></li>
          </ul>
        </nav>
      </ui-drawer>

      <main>
        <ui-container>${this.#hero()} ${this.#install()} ${this.#components()} ${this.#themes()} ${this.#docs()}</ui-container>
      </main>

      ${this.#footer()}
    `;
  }
}

customElements.define('site-app', SiteApp);
