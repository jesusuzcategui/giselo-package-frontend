// src/pages/atomic-design-page.js
import { LitElement, html, css, nothing } from 'lit';
import { baseStyles } from '../styles/shared.js';
import '../components/atoms/ui-heading.js';
import '../components/atoms/ui-text.js';
import '../components/atoms/ui-display.js';
import '../components/atoms/ui-icon.js';
import { iconNames } from '../icons/registry.js';
import { THEMES, getTheme, setTheme } from '../services/theme.js';
import '../icons/index.js';
import '../components/atoms/ui-button.js';
import '../components/atoms/ui-input.js';
import '../components/atoms/ui-skeleton.js';
import '../components/molecules/ui-skeleton-group.js';
import '../components/atoms/ui-checkbox.js';
import '../components/atoms/ui-switch.js';
import '../components/atoms/ui-image.js';
import '../components/molecules/ui-select.js';
import '../components/molecules/ui-radio-group.js';
import '../components/organisms/ui-card.js';
import { UiCarousel } from '../components/organisms/ui-carousel.js';
import '../components/organisms/ui-drawer.js';
import '../components/organisms/ui-navbar.js';
import '../components/organisms/ui-modal.js';
import { openModal, confirmModal, alertModal } from '../components/organisms/modal-service.js';
import { validateForm, clearErrorsOnInput, FIELD_SELECTOR } from '../components/form-validation.js';
import { notify, closeAll, POSITIONS } from '../components/organisms/ui-notification.js';
import '../components/layout/ui-container.js';
import '../components/layout/ui-grid.js';

const IMAGES = {
  mountains: '/images/mountains.svg',
  sea: '/images/sea.svg',
  portrait: '/images/portrait.svg',
};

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
  '--ui-border-strong',
  '--ui-text',
  '--ui-text-muted',
  '--ui-text-subtle',
  '--ui-on-color',
];

const COUNTRIES = [
  'Argentina',
  'Bolivia',
  'Chile',
  'Colombia',
  'Costa Rica',
  'Cuba',
  'Ecuador',
  'El Salvador',
  'España',
  'Guatemala',
  'Honduras',
  'México',
  'Nicaragua',
  'Panamá',
  'Paraguay',
  'Perú',
  'Puerto Rico',
  'República Dominicana',
  'Uruguay',
  'Venezuela',
].map((label) => ({ value: label.toLowerCase().replaceAll(' ', '-'), label }));

const ROLES = [
  { value: 'dev', label: 'Desarrollo' },
  { value: 'design', label: 'Diseño' },
  { value: 'qa', label: 'QA' },
];

// Variante de ui-button con la que se lanza cada estado de notificación (el resto, la de por defecto)
const BUTTON_VARIANTS = { primary: 'primary', danger: 'danger' };

// Catálogo del sistema de diseño (/docs/atomic-design)
export class AtomicDesignPage extends LitElement {
  static properties = {
    _submitted: { state: true },
    _drawerLog: { state: true },
    _notificationLog: { state: true },
    _modalLog: { state: true },
    _skeletonLoading: { state: true },
    _rendered: { state: true },
  };

  // Secciones que se pintan en el primer render; el resto llega de una en una en tareas cortas,
  // para no bloquear la página creando cientos de componentes de golpe (mejora LCP y TBT en móvil)
  static INITIAL_SECTIONS = 2;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .intro {
        display: grid;
        gap: var(--ui-space-sm);
        margin-bottom: var(--ui-space-xl);
      }

      .theme-picker {
        max-width: 22rem;
        margin-top: var(--ui-space-md);
      }

      section {
        display: grid;
        gap: var(--ui-space-lg);
        padding: var(--ui-space-xl) 0;
        border-top: var(--ui-border-width) solid var(--ui-border);
      }

      .example {
        display: grid;
        gap: var(--ui-space-sm);
      }

      .preview {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--ui-space-md);
        padding: var(--ui-space-lg);
        border: var(--ui-border-width) solid var(--ui-border);
        border-radius: var(--ui-radius);
        background-color: var(--ui-surface);
      }

      .preview.stack {
        display: grid;
        align-items: start;
      }

      .preview.fields {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
        align-items: start;
      }

      .code {
        margin: 0;
        padding: var(--ui-space-md);
        overflow-x: auto;
        border-radius: var(--ui-radius);
        background-color: var(--ui-muted);
        color: var(--ui-text-muted);
        font-family: var(--ui-font-mono);
        font-size: var(--ui-font-size-sm);
      }

      .swatches {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr));
        gap: var(--ui-space-md);
      }

      .swatch {
        border: var(--ui-border-width) solid var(--ui-border);
      }

      .swatch-color {
        height: 4rem;
      }

      .swatch-name {
        padding: var(--ui-space-sm);
        color: var(--ui-text-muted);
        font-family: var(--ui-font-mono);
        font-size: var(--ui-font-size-sm);
      }

      form {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
        gap: var(--ui-space-lg);
        padding: var(--ui-space-lg);
        border: var(--ui-border-width) solid var(--ui-border);
        background-color: var(--ui-surface);
      }

      .actions,
      .full-row {
        display: flex;
        flex-wrap: wrap;
        gap: var(--ui-space-md) var(--ui-space-xl);
        grid-column: 1 / -1;
      }

      .block {
        padding: var(--ui-space-sm);
        background-color: var(--ui-muted);
        color: var(--ui-text-muted);
        font-family: var(--ui-font-mono);
        font-size: var(--ui-font-size-sm);
        text-align: center;
      }

      .container-demo {
        border: var(--ui-border-width) dashed var(--ui-border);
      }

      .group {
        display: grid;
        align-content: start; /* si el contenedor es más alto (p. ej. junto a una imagen), no reparte el espacio */
        gap: var(--ui-space-sm);
      }

      .icon-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(7.5rem, 1fr));
        gap: var(--ui-space-sm);
        width: 100%;
      }

      .icon-cell {
        display: grid;
        place-items: center;
        gap: var(--ui-space-sm);
        padding: var(--ui-space-md) var(--ui-space-xs);
        border: var(--ui-border-width) solid var(--ui-border);
        color: var(--ui-text);
      }

      .icon-cell code {
        color: var(--ui-text-subtle);
        font-size: 0.75rem;
      }

      /* Enlaces dentro de textos y ayudas (sin tocar los logos ni los items de las navbar de ejemplo) */
      ui-text a,
      [slot='help'] a {
        color: var(--ui-primary-text);
      }

      .icon-row {
        display: inline-flex;
        align-items: center;
        gap: var(--ui-space-sm);
        margin-right: var(--ui-space-lg);
      }

      .tone-primary {
        color: var(--ui-primary-text);
      }

      .tone-success {
        color: var(--ui-success);
      }

      .tone-danger {
        color: var(--ui-danger);
      }

      .skeleton-demo {
        display: grid;
        gap: var(--ui-space-md);
        max-width: 26rem;
      }

      /* Navbar transparente encima de una imagen */
      .hero {
        position: relative;
      }

      .hero ui-navbar {
        position: absolute;
        inset: 0 0 auto;
        z-index: 2;
      }

      /* Degradado oscuro bajo la barra: el texto claro se lee aunque la foto sea clara en esa zona */
      .hero.scrim::before {
        position: absolute;
        inset: 0 0 auto;
        z-index: 1;
        height: calc(var(--ui-navbar-height) * 1.75);
        background-image: linear-gradient(var(--ui-overlay-strong), transparent);
        content: '';
        pointer-events: none;
      }

      /* Alto fluido en vez de una proporción fija: con 21:9 la imagen queda muy baja en móvil,
         y un alto mínimo con proporción fija la ensancharía más allá de la pantalla */
      .hero ui-image::part(frame) {
        height: clamp(240px, 28vw, 340px);
      }

      .menu-links {
        display: grid;
        gap: var(--ui-space-sm);
        margin: var(--ui-space-lg) 0 0;
        padding: 0;
        list-style: none;
      }

      .menu-links a {
        color: var(--ui-text-muted);
        font-size: var(--ui-font-size-sm);
        text-decoration: none;
        text-transform: uppercase;
      }
    `,
  ];

  constructor() {
    super();
    this._submitted = null;
    this._drawerLog = [];
    this._notificationLog = [];
    this._modalLog = [];
    this._skeletonLoading = false;
    this._rendered = AtomicDesignPage.INITIAL_SECTIONS;
  }

  get #sections() {
    return [
      () => this.#renderTokens(),
      () => this.#renderLayout(),
      () => this.#renderText(),
      () => this.#renderDisplay(),
      () => this.#renderIcons(),
      () => this.#renderButtons(),
      () => this.#renderInputs(),
      () => this.#renderToggles(),
      () => this.#renderImages(),
      () => this.#renderSkeletons(),
      () => this.#renderSelect(),
      () => this.#renderCards(),
      () => this.#renderCarousels(),
      () => this.#renderDrawer(),
      () => this.#renderModal(),
      () => this.#renderNavbar(),
      () => this.#renderNotifications(),
      () => this.#renderForm(),
    ];
  }

  // Una sección más por tarea, cuando el navegador está libre
  #nextSectionHandle = 0;

  #renderNextSection = () => {
    if (!this.isConnected || this._rendered >= this.#sections.length) return;
    this._rendered += 1;
    // timeout: aunque el navegador nunca quede libre, la siguiente sección llega como mucho en 200ms
    if (globalThis.requestIdleCallback) this.#nextSectionHandle = requestIdleCallback(this.#renderNextSection, { timeout: 200 });
    else this.#nextSectionHandle = setTimeout(this.#renderNextSection, 1);
  };

  #formWired = false;
  #loadingTimer = 0;

  firstUpdated() {
    this.#renderNextSection();
  }

  connectedCallback() {
    super.connectedCallback();
    // Si se desconectó a medias y vuelve, sigue pintando las secciones que falten
    if (this.hasUpdated) this.#renderNextSection();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    // Nada pendiente debe dispararse sobre un elemento que ya no está en la página
    globalThis.cancelIdleCallback?.(this.#nextSectionHandle);
    clearTimeout(this.#nextSectionHandle);
    clearTimeout(this.#loadingTimer);
  }

  // El formulario de demostración llega en la última sección: se conecta cuando aparece
  updated() {
    const form = this.renderRoot.querySelector('#demo-form');
    if (form && !this.#formWired) {
      clearErrorsOnInput(form);
      this.#formWired = true;
    }
  }

  // Valida con mensajes junto a cada campo; solo si todo es válido muestra los datos
  #onSubmit(event) {
    event.preventDefault();
    if (!validateForm(event.target)) {
      this._submitted = null;
      return;
    }
    this._submitted = Object.fromEntries(new FormData(event.target));
  }

  #onReset(event) {
    this._submitted = null;
    for (const field of event.target.querySelectorAll(FIELD_SELECTOR)) field.error = '';
  }

  #example(title, preview, code, layout = '') {
    return html`
      <div class="example">
        <ui-text variant="meta">${title}</ui-text>
        <div class="preview ${layout}">${preview}</div>
        <pre class="code"><code>${code}</code></pre>
      </div>
    `;
  }

  #renderTokens() {
    return html`
      <section>
        <ui-heading level="2">Tokens</ui-heading>
        <ui-text variant="muted">
          Variables CSS definidas en <code>src/styles/tokens.css</code>. Los componentes solo usan tokens
          <code>--ui-*</code>; nunca la paleta directamente. Sin bordes redondeados: <code>--ui-radius: 0</code>.
        </ui-text>
        <div class="swatches">
          ${COLOR_TOKENS.map(
            (token) => html`
              <div class="swatch">
                <div class="swatch-color" style="background-color: var(${token})"></div>
                <div class="swatch-name">${token}</div>
              </div>
            `,
          )}
        </div>
      </section>
    `;
  }

  #renderText() {
    return html`
      <section>
        <ui-heading level="2">Átomos · Texto</ui-heading>
        ${this.#example(
          'ui-heading · level 1…6',
          html`${[1, 2, 3, 4, 5, 6].map((level) => html`<ui-heading level=${level}>Heading ${level}</ui-heading>`)}`,
          '<ui-heading level="1">Título</ui-heading>',
          'stack',
        )}
        ${this.#example(
          'ui-text · variant',
          html`
            <ui-text variant="lead">Lead: texto introductorio más grande.</ui-text>
            <ui-text>Default: texto normal del sistema.</ui-text>
            <ui-text variant="muted">Muted: texto secundario.</ui-text>
            <ui-text variant="small">Small: texto pequeño.</ui-text>
            <ui-text variant="meta">Meta: fechas, autores, etiquetas.</ui-text>
          `,
          '<ui-text variant="lead | muted | small | meta">Texto</ui-text>',
          'stack',
        )}
      </section>
    `;
  }

  // La cuadrícula de iconos no cambia: se crea una sola vez (son ~40 y la página se re-renderiza a menudo)
  #iconNames = iconNames();
  #iconsGrid = html`
    <div class="icon-grid">
      ${this.#iconNames.map((name) => html`<div class="icon-cell"><ui-icon name=${name}></ui-icon><code>${name}</code></div>`)}
    </div>
  `;

  #renderIcons() {
    const sample = ['house', 'search', 'user', 'settings', 'bell', 'heart'];

    return html`
      <section>
        <ui-heading level="2">Átomos · Icono</ui-heading>
        <ui-text variant="muted">
          Iconos de <a href="https://lucide.dev/icons" rel="external" target="_blank">Lucide</a> con trazo fino y
          fijo (<code>--ui-icon-stroke: 1px</code>, no engorda al agrandarlos) y puntas rectas. Heredan el color del
          texto. Los disponibles por nombre se registran en <code>src/icons/index.js</code>.
        </ui-text>
        ${this.#example(
          'size (el trazo sigue igual de fino)',
          html`${[16, 20, 24, 32, 48].map((size) => html`<ui-icon name="search" size=${size}></ui-icon>`)}`,
          '<ui-icon name="search" size="32"></ui-icon>   <!-- por defecto, --ui-icon-size: 20px -->',
        )}
        ${this.#example(
          'color (hereda el del texto)',
          html`
            ${sample.map((name) => html`<ui-icon name=${name}></ui-icon>`)}
            <span class="icon-row tone-primary">${sample.map((name) => html`<ui-icon name=${name}></ui-icon>`)}</span>
            <span class="tone-success"><ui-icon name="circle-check"></ui-icon></span>
            <span class="tone-danger"><ui-icon name="triangle-alert"></ui-icon></span>
          `,
          '<span style="color: var(--ui-primary-text)"><ui-icon name="heart"></ui-icon></span>',
        )}
        ${this.#example(
          'grosor (token --ui-icon-stroke): 1px por defecto · 1.25px · 1.5px',
          html`
            ${[1, 1.25, 1.5].map(
              (stroke) => html`
                <span class="icon-row" style="--ui-icon-stroke: ${stroke}px">
                  ${sample.map((name) => html`<ui-icon name=${name} size="24"></ui-icon>`)}
                </span>
              `,
            )}
          `,
          ':root { --ui-icon-stroke: 1.25px; }   /* o solo en una zona: style="--ui-icon-stroke: 1.5px" */',
        )}
        ${this.#example(
          'en contexto',
          html`
            <ui-button variant="primary"><ui-icon name="plus" size="16"></ui-icon>Nuevo</ui-button>
            <ui-button><ui-icon name="download" size="16"></ui-icon>Descargar</ui-button>
            <ui-button variant="danger"><ui-icon name="trash-2" size="16"></ui-icon>Eliminar</ui-button>
            <ui-button variant="text" text-case="none">Abrir <ui-icon name="external-link" size="16"></ui-icon></ui-button>
          `,
          '<ui-button variant="primary"><ui-icon name="plus" size="16"></ui-icon>Nuevo</ui-button>',
        )}
        ${this.#example(
          `registrados (${this.#iconNames.length}) · <ui-icon name="…">`,
          this.#iconsGrid,
          `// 1. src/icons/lucide.js: un archivo por icono (en desarrollo no se carga Lucide entero)
export { default as Search } from 'lucide/dist/esm/icons/search.mjs';

// 2. src/icons/index.js: registrarlo para usarlo por nombre
registerIcons({ search: Search });

// o sin registrar, importándolo donde se usa:
html\`<ui-icon .icon=\${Search}></ui-icon>\``,
        )}
      </section>
    `;
  }

  #renderDisplay() {
    const sizes = ['small', 'medium', 'large', 'xlarge', '2xlarge'];

    return html`
      <section>
        <ui-heading level="2">Átomos · Display</ui-heading>
        <ui-text variant="muted">
          Textos grandes con poco peso para portadas y titulares (los <code>uk-heading-*</code> de UIKit). Son
          responsivos: crecen al pasar los breakpoints m (960px) y l (1200px). Con <code>level</code> es un título
          semántico; sin él, un párrafo decorativo.
        </ui-text>
        ${this.#example(
          'size',
          html`${sizes.map((size) => html`<ui-display size=${size}>${size}</ui-display>`)}`,
          '<ui-display size="small | medium | large | xlarge | 2xlarge" level="1">Titular</ui-display>',
          'stack',
        )}
        ${this.#example(
          'sobre una imagen (con ui-image overlay)',
          html`
            <ui-image src=${IMAGES.mountains} alt="" ratio="21:9" overlay="dark">
              <ui-display size="large" level="2">Construye rápido</ui-display>
              <ui-text variant="lead">Componentes flat, sin redondeo.</ui-text>
            </ui-image>
          `,
          '<ui-image src="…" ratio="21:9" overlay="dark">\n  <ui-display size="large" level="2">Construye rápido</ui-display>\n</ui-image>',
          'stack',
        )}
      </section>
    `;
  }

  #renderButtons() {
    return html`
      <section>
        <ui-heading level="2">Átomos · Botones</ui-heading>
        ${this.#example(
          'variant',
          html`
            <ui-button>Default</ui-button>
            <ui-button variant="primary">Primary</ui-button>
            <ui-button variant="secondary">Secondary</ui-button>
            <ui-button variant="danger">Danger</ui-button>
            <ui-button variant="text">Text</ui-button>
          `,
          '<ui-button variant="primary">Guardar</ui-button>',
        )}
        ${this.#example(
          'size',
          html`
            <ui-button variant="primary" size="small">Small</ui-button>
            <ui-button variant="primary">Default</ui-button>
            <ui-button variant="primary" size="large">Large</ui-button>
          `,
          '<ui-button size="small | large">Botón</ui-button>',
        )}
        ${this.#example(
          'text-case (mayúsculas por defecto)',
          html`
            <ui-button>Upper</ui-button>
            <ui-button text-case="none">Sin transformar</ui-button>
            <ui-button text-case="lower">Lower</ui-button>
            <ui-button text-case="capitalize">capitalize cada palabra</ui-button>
          `,
          '<ui-button text-case="none">Guardar</ui-button>',
        )}
        ${this.#example(
          'disabled',
          html`
            <ui-button disabled>Default</ui-button>
            <ui-button variant="primary" disabled>Primary</ui-button>
          `,
          '<ui-button variant="primary" disabled>Guardar</ui-button>',
        )}
      </section>
    `;
  }

  #renderInputs() {
    return html`
      <section>
        <ui-heading level="2">Átomos · Inputs</ui-heading>
        ${this.#example(
          'ui-input',
          html`
            <ui-input label="Nombre" placeholder="Escribe tu nombre"></ui-input>
            <ui-input label="Email" type="email" placeholder="ana@mail.com" required></ui-input>
            <ui-input label="Contraseña" type="password" value="secreto"></ui-input>
            <ui-input placeholder="Sin label (placeholder como nombre accesible)"></ui-input>
            <ui-input label="Inválido" value="valor incorrecto" invalid></ui-input>
            <ui-input label="Deshabilitado" value="No editable" disabled></ui-input>
          `,
          '<ui-input label="Email" name="email" type="email" required></ui-input>',
          'fields',
        )}
        ${this.#example(
          'required (*) · help · error · hide-label (en todos los campos)',
          html`
            <ui-input label="Usuario" required help="Entre 3 y 20 caracteres, sin espacios."></ui-input>
            <ui-input label="Email" type="email" value="ana@" error="Escribe un email válido, por ejemplo ana@mail.com."></ui-input>
            <ui-input label="Teléfono" type="tel">
              <span slot="help">Ayuda con contenido: <a href="/docs">ver formato</a>.</span>
            </ui-input>
            <ui-input label="Buscar" hide-label placeholder="Buscar (label solo para lectores de pantalla)"></ui-input>
          `,
          `<ui-input label="Usuario" required help="Entre 3 y 20 caracteres."></ui-input>
<ui-input label="Email" error="Escribe un email válido."></ui-input>
<ui-input label="Teléfono"><span slot="help">Ayuda con <a href="…">enlace</a></span></ui-input>
<ui-input label="Buscar" hide-label></ui-input>

<!-- Accesibilidad: el * es visual (aria-hidden); "obligatorio" lo anuncia required.
     help y error se enlazan con aria-describedby; el error activa aria-invalid y se anuncia (aria-live). -->`,
          'fields',
        )}
      </section>
    `;
  }

  #renderSelect() {
    return html`
      <section>
        <ui-heading level="2">Moléculas · Selector</ui-heading>
        <ui-text variant="muted">
          Construido desde cero (sin &lt;select&gt; nativo). Teclado: ↑ ↓ moverse · Enter elegir · Escape cerrar ·
          escribir una letra salta a la opción. Con <code>searchable</code> filtra ignorando mayúsculas y tildes.
        </ui-text>
        ${this.#example(
          'ui-select',
          html`
            <ui-select label="Rol" .options=${ROLES}></ui-select>
            <ui-select label="País (con búsqueda)" placeholder="Busca un país" searchable .options=${COUNTRIES}></ui-select>
            <ui-select label="Con valor" value="qa" .options=${ROLES}></ui-select>
            <ui-select label="Deshabilitado" value="dev" disabled .options=${ROLES}></ui-select>
          `,
          `<ui-select label="País" name="pais" searchable></ui-select>
// las opciones se pasan como propiedad:
select.options = [{ value: 've', label: 'Venezuela' }, ...];`,
          'fields',
        )}
      </section>
    `;
  }

  #renderForm() {
    return html`
      <section>
        <ui-heading level="2">Formulario</ui-heading>
        <ui-text variant="muted">
          Los componentes participan en un &lt;form&gt; nativo como cualquier input: envían su valor con
          <code>name</code>, validan <code>required</code> y se limpian con reset. Con <code>novalidate</code> y
          <code>validateForm()</code> los errores aparecen junto a cada campo (y se anuncian), el foco va al primero y
          <code>clearErrorsOnInput()</code> los quita al corregirlos. Envía vacío para verlo.
        </ui-text>
        <form id="demo-form" novalidate @submit=${this.#onSubmit} @reset=${this.#onReset}>
          <ui-input label="Nombre" name="nombre" required help="Como quieres que te llamemos."></ui-input>
          <ui-input label="Email" name="email" type="email" required help="Solo lo usamos para avisarte de cambios."></ui-input>
          <ui-select label="País" name="pais" searchable required .options=${COUNTRIES} help="Escribe para buscar."></ui-select>
          <ui-select label="Rol" name="rol" value="dev" .options=${ROLES}></ui-select>
          <ui-radio-group label="Plan" name="plan" required inline help="Puedes cambiarlo cuando quieras.">
            <ui-radio value="free">Gratis</ui-radio>
            <ui-radio value="pro">Pro</ui-radio>
            <ui-radio value="team">Equipo</ui-radio>
          </ui-radio-group>
          <div class="full-row">
            <ui-switch name="notificaciones" checked>Recibir notificaciones</ui-switch>
            <ui-checkbox name="terminos" value="aceptados" required>Acepto los términos</ui-checkbox>
          </div>
          <div class="actions">
            <ui-button variant="primary" type="submit">Enviar</ui-button>
            <ui-button type="reset">Limpiar</ui-button>
          </div>
        </form>
        ${this._submitted
          ? html`<pre class="code" data-testid="form-output"><code>${JSON.stringify(this._submitted, null, 2)}</code></pre>`
          : nothing}
      </section>
    `;
  }

  render() {
    return html`
      <div class="intro">
        <ui-heading level="1">Atomic design</ui-heading>
        <ui-text variant="lead">Catálogo del sistema de diseño: flat, inspirado en UIKit 3, con 8 temas de color.</ui-text>
        <ui-select
          class="theme-picker"
          label="Tema de color"
          help="Cambia todos los colores de la app. Se recuerda en este navegador."
          .options=${THEMES.map(({ id, label, scheme }) => ({ value: id, label: `${label} · ${scheme === 'light' ? 'claro' : 'oscuro'}` }))}
          value=${getTheme()}
          @change=${(event) => setTheme(event.target.value)}
        ></ui-select>
      </div>
      ${this.#sections.slice(0, this._rendered).map((render) => render())}
    `;
  }

  get #demoDrawer() {
    return this.renderRoot.querySelector('#demo-drawer');
  }

  // Configura el drawer de demostración y lo abre con la API
  #openDrawer(options) {
    const drawer = this.#demoDrawer;
    if (!drawer) return;
    Object.assign(drawer, { mode: 'slide', flip: false, overlay: false, ...options });
    drawer.show();
  }

  #logDrawerEvent(event) {
    const reason = event.detail?.reason ? ` (${event.detail.reason})` : '';
    this._drawerLog = [`${event.type}${reason}`, ...this._drawerLog].slice(0, 8);
  }

  #renderDrawer() {
    const log = (event) => this.#logDrawerEvent(event);
    const demos = [
      ['slide', {}],
      ['push', { mode: 'push' }],
      ['reveal', { mode: 'reveal' }],
      ['none', { mode: 'none' }],
      ['slide + overlay', { overlay: true }],
      ['push + flip + overlay', { mode: 'push', flip: true, overlay: true }],
    ];

    return html`
      <section>
        <ui-heading level="2">Organismos · Drawer</ui-heading>
        <ui-text variant="muted">
          El offcanvas de UIKit, sobre <code>&lt;dialog&gt;</code> nativo: queda por encima de todo, atrapa el foco,
          bloquea el scroll y se cierra con Escape, con el botón o con un clic fuera.
        </ui-text>
        ${this.#example(
          'mode · flip · overlay (abre cada uno)',
          html`${demos.map(
            ([label, options]) => html`<ui-button text-case="none" @click=${() => this.#openDrawer(options)}>${label}</ui-button>`,
          )}`,
          `<ui-drawer id="menu" label="Menú" mode="push" flip overlay>…</ui-drawer>

const drawer = document.getElementById('menu');
drawer.show();   // también hide() y toggle(), devuelven una promesa
drawer.addEventListener('ui-hidden', (e) => console.log(e.detail.reason));`,
        )}
        <div class="example">
          <ui-text variant="meta">Eventos (los más recientes arriba)</ui-text>
          <pre class="code" data-testid="drawer-log"><code>${this._drawerLog.join('\n') || 'Abre un drawer…'}</code></pre>
        </div>
        <ui-drawer
          id="demo-drawer"
          label="Drawer de ejemplo"
          @ui-before-show=${log}
          @ui-shown=${log}
          @ui-before-hide=${log}
          @ui-hidden=${log}
        >
          <div class="group">
            <ui-heading level="3">Drawer</ui-heading>
            <ui-text variant="muted">Cierra con Escape, con la ×, con un clic fuera o con este botón.</ui-text>
            <div><ui-button variant="primary" @click=${() => this.#demoDrawer?.hide()}>Cerrar</ui-button></div>
          </div>
        </ui-drawer>
      </section>
    `;
  }

  // Lanza una notificación con lo configurado en el formulario de la demo
  #notify(status) {
    const form = this.renderRoot.querySelector('#notify-form');
    const value = (name) => form?.querySelector(`[name="${name}"]`)?.value ?? '';
    const notification = notify({
      message: value('message') || `Notificación ${status}`,
      status,
      position: value('position'),
      timeout: Number(value('timeout')),
      group: 'demo',
    });

    const log = (text) => (this._notificationLog = [text, ...this._notificationLog].slice(0, 8));
    log(`notify({ status: '${status}' })`);
    notification.addEventListener('ui-shown', () => log(`ui-shown (${status})`));
    notification.closed.then((reason) => log(`closed → '${reason}' (${status})`));
  }

  #renderNotifications() {
    const positions = POSITIONS.map((position) => ({ value: position, label: position }));
    const timeouts = [
      { value: '5000', label: '5 s (por defecto)' },
      { value: '2000', label: '2 s' },
      { value: '0', label: 'Sin cierre automático' },
    ];

    return html`
      <section>
        <ui-heading level="2">Organismos · Notificaciones</ui-heading>
        <ui-text variant="muted">
          Toasts con API propia: <code>notify()</code> devuelve la notificación, con <code>close()</code> y la promesa
          <code>closed</code>. El tiempo se pausa con el ratón encima o con el foco dentro; Escape la cierra.
        </ui-text>
        <div class="example">
          <ui-text variant="meta">Configura y lanza</ui-text>
          <div class="preview stack">
            <ui-grid id="notify-form" columns="1" columns-m="3" gap="small">
              <ui-input name="message" label="Mensaje" placeholder="Notificación de ejemplo"></ui-input>
              <ui-select name="position" label="Posición" value="top-center" .options=${positions}></ui-select>
              <ui-select name="timeout" label="Duración" value="5000" .options=${timeouts}></ui-select>
            </ui-grid>
            <div class="actions">
              ${['default', 'primary', 'success', 'warning', 'danger'].map(
                (status) => html`<ui-button variant=${BUTTON_VARIANTS[status] ?? 'default'} text-case="none" @click=${() => this.#notify(status)}>${status}</ui-button>`,
              )}
              <ui-button variant="text" @click=${() => closeAll('demo')}>Cerrar todas</ui-button>
            </div>
          </div>
          <pre class="code"><code>import { notify, closeAll } from './components/organisms/ui-notification.js';

const n = notify({ message: 'Guardado', status: 'success', position: 'top-right', timeout: 5000, group: 'forms' });
n.closed.then((reason) => console.log('desapareció:', reason)); // 'timeout' | 'button' | 'escape' | 'api'
n.close();            // cerrarla con la API
closeAll('forms');    // cerrar las de un grupo (sin grupo: todas)</code></pre>
        </div>
        <div class="example">
          <ui-text variant="meta">Eventos (los más recientes arriba)</ui-text>
          <pre class="code" data-testid="notification-log"><code>${this._notificationLog.join('\n') || 'Lanza una notificación…'}</code></pre>
        </div>
      </section>
    `;
  }

  #logModal(text) {
    this._modalLog = [text, ...this._modalLog].slice(0, 8);
  }

  #onModalEvent = (event) => {
    const reason = event.detail?.reason ? ` (${event.detail.reason})` : '';
    this.#logModal(`#${event.target.id} → ${event.type}${reason}`);
  };

  async #launchConfirm() {
    const ok = await confirmModal({
      title: 'Eliminar proyecto',
      message: 'Esta acción no se puede deshacer. ¿Quieres eliminarlo?',
      confirmText: 'Eliminar',
      danger: true,
    });
    this.#logModal(`confirmModal() → ${ok}`);
  }

  async #launchAlert() {
    await alertModal({ title: 'Cambios guardados', message: 'Todo quedó guardado correctamente.' });
    this.#logModal('alertModal() → cerrado');
  }

  async #launchCustom() {
    const value = await openModal({
      title: '¿Qué plan prefieres?',
      message: 'Puedes cambiarlo más adelante.',
      size: 'large',
      buttons: [
        { label: 'Gratis', value: 'free' },
        { label: 'Pro', value: 'pro', variant: 'primary' },
      ],
    });
    this.#logModal(`openModal() → ${JSON.stringify(value)}`);
  }

  #renderModal() {
    const log = this.#onModalEvent;
    const paragraphs = (count) =>
      Array.from(
        { length: count },
        (_, i) =>
          html`<ui-text variant=${i ? 'muted' : 'default'}>
            Párrafo ${i + 1}. El cuerpo del modal se desplaza por dentro cuando el contenido es largo, sin mover la
            página de fondo.
          </ui-text>`,
      );

    return html`
      <section>
        <ui-heading level="2">Organismos · Modal</ui-heading>
        <ui-text variant="muted">
          Como uk-modal, sobre <code>&lt;dialog&gt;</code> nativo (comparte base con el drawer): foco atrapado, página
          inerte y bloqueada, Escape, clic fuera y botón ×. Se abre con <strong>cualquier botón</strong> que lleve
          <code>data-ui-toggle="id"</code>, o <strong>desde JavaScript</strong>.
        </ui-text>
        ${this.#example(
          'tamaños · con un botón normal (data-ui-toggle)',
          html`
            <ui-button data-ui-toggle="modal-default">Normal · 600px</ui-button>
            <ui-button data-ui-toggle="modal-large">Grande · 1200px</ui-button>
            <ui-button data-ui-toggle="modal-full">Pantalla completa</ui-button>
          `,
          `<ui-button data-ui-toggle="aviso">Abrir</ui-button>

<ui-modal id="aviso" size="default | large | full">
  <ui-heading slot="header" level="2">Título</ui-heading>
  Contenido
  <div slot="footer"><ui-button data-ui-toggle="aviso">Cerrar</ui-button></div>
</ui-modal>`,
        )}
        ${this.#example(
          'desde JavaScript (sin HTML): devuelven una promesa con la respuesta',
          html`
            <ui-button variant="danger" text-case="none" @click=${() => this.#launchConfirm()}>confirmModal()</ui-button>
            <ui-button text-case="none" @click=${() => this.#launchAlert()}>alertModal()</ui-button>
            <ui-button variant="primary" text-case="none" @click=${() => this.#launchCustom()}>openModal()</ui-button>
          `,
          `import { openModal, confirmModal, alertModal } from './components/organisms/modal-service.js';

const ok = await confirmModal({ title: 'Eliminar', message: '¿Seguro?', danger: true });   // true | false
await alertModal({ title: 'Guardado', message: 'Listo.' });
const plan = await openModal({ title: 'Plan', size: 'large',
  buttons: [{ label: 'Pro', value: 'pro', variant: 'primary' }] });                         // 'pro' | null

document.getElementById('aviso').show();   // o la API del propio modal: show() · hide() · toggle()`,
        )}
        <div class="example">
          <ui-text variant="meta">Eventos y respuestas (los más recientes arriba)</ui-text>
          <pre class="code" data-testid="modal-log"><code>${this._modalLog.join('\n') || 'Abre un modal…'}</code></pre>
        </div>

        <ui-modal id="modal-default" @ui-shown=${log} @ui-hidden=${log}>
          <ui-heading slot="header" level="2">Modal normal</ui-heading>
          <div class="group">
            <ui-text>Ancho de 600px. Cierra con Escape, con la ×, con un clic fuera o con los botones.</ui-text>
            <ui-input label="Nombre" help="Los campos funcionan dentro del modal; el foco no sale de él."></ui-input>
          </div>
          <div slot="footer">
            <ui-button data-ui-toggle="modal-default">Cancelar</ui-button>
            <ui-button variant="primary" data-ui-toggle="modal-default">Guardar</ui-button>
          </div>
        </ui-modal>
        <ui-modal id="modal-large" size="large" @ui-shown=${log} @ui-hidden=${log}>
          <ui-heading slot="header" level="2">Modal grande</ui-heading>
          <ui-grid columns="1" columns-m="2">
            <ui-image src=${IMAGES.mountains} alt="Montañas" ratio="16:9"></ui-image>
            <div class="group">${paragraphs(3)}</div>
          </ui-grid>
          <div slot="footer"><ui-button variant="primary" data-ui-toggle="modal-large">Entendido</ui-button></div>
        </ui-modal>
        <ui-modal id="modal-full" size="full" @ui-shown=${log} @ui-hidden=${log}>
          <ui-heading slot="header" level="2">Modal a pantalla completa</ui-heading>
          <ui-container size="small">
            <div class="group">
              <ui-display size="small">Pantalla completa</ui-display>
              ${paragraphs(12)}
            </div>
          </ui-container>
        </ui-modal>
      </section>
    `;
  }

  #renderNavbar() {
    const docsDropdown = html`
      <ui-navbar-item slot="left">
        Docs
        <ui-navbar-item slot="dropdown" href="/docs">Índice</ui-navbar-item>
        <ui-navbar-item slot="dropdown" href="/docs/atomic-design" active>Atomic design</ui-navbar-item>
      </ui-navbar-item>
    `;

    return html`
      <section>
        <ui-heading level="2">Organismos · Navbar</ui-heading>
        <ui-text variant="muted">
          Como la navbar de UIKit: zonas logo / left / center / right, desplegables (ratón, clic o teclado; se cierran
          con Escape o al hacer clic fuera) y variantes transparentes. Con <code>drawer="id"</code>, en móvil
          (&lt; 960px) las zonas se recogen en un botón que abre ese <code>ui-drawer</code>: estrecha la ventana para
          verlo. La barra de esta app es un <code>ui-navbar sticky</code>.
        </ui-text>
        ${this.#example(
          'logo · left con desplegable · right · active',
          html`
            <ui-navbar label="Ejemplo" drawer="demo-menu">
              <a slot="logo" href="/docs/atomic-design">Marca</a>
              <ui-navbar-item slot="left" href="/" active>Inicio</ui-navbar-item>
              ${docsDropdown}
              <ui-navbar-item slot="right" href="/docs">Contacto</ui-navbar-item>
            </ui-navbar>
          `,
          `<ui-navbar label="Principal" drawer="menu" sticky>
  <a slot="logo" href="/">Marca</a>
  <ui-navbar-item slot="left" href="/" active>Inicio</ui-navbar-item>
  <ui-navbar-item slot="left">
    Docs
    <ui-navbar-item slot="dropdown" href="/docs">Índice</ui-navbar-item>
  </ui-navbar-item>
  <ui-navbar-item slot="right" href="/contacto">Contacto</ui-navbar-item>
</ui-navbar>`,
          'stack',
        )}
        ${this.#example(
          'center',
          html`
            <ui-navbar label="Ejemplo centrado" drawer="demo-menu">
              <ui-navbar-item slot="center" href="/">Inicio</ui-navbar-item>
              <ui-navbar-item slot="center" href="/docs">Docs</ui-navbar-item>
              <ui-navbar-item slot="center" href="/docs/atomic-design">Atomic design</ui-navbar-item>
            </ui-navbar>
          `,
          '<ui-navbar-item slot="center" href="/">Inicio</ui-navbar-item>',
          'stack',
        )}
        ${this.#example(
          'transparent="light" (fondos oscuros) · transparent="dark" (fondos claros)',
          html`
            <div class="hero scrim">
              <ui-navbar label="Transparente clara" transparent="light" drawer="demo-menu">
                <a slot="logo" href="/docs/atomic-design">Marca</a>
                <ui-navbar-item slot="left" href="/" active>Inicio</ui-navbar-item>
                ${docsDropdown}
              </ui-navbar>
              <ui-image src=${IMAGES.mountains} alt=""></ui-image>
            </div>
            <div class="hero">
              <ui-navbar label="Transparente oscura" transparent="dark" drawer="demo-menu">
                <a slot="logo" href="/docs/atomic-design">Marca</a>
                <ui-navbar-item slot="right" href="/" active>Inicio</ui-navbar-item>
                <ui-navbar-item slot="right" href="/docs">Docs</ui-navbar-item>
              </ui-navbar>
              <ui-image src=${IMAGES.sea} alt=""></ui-image>
            </div>
          `,
          `<ui-navbar transparent="light | dark" sticky>…</ui-navbar>  <!-- con sticky, al hacer scroll se vuelve opaca -->

/* Sobre fotos con zonas claras, un degradado bajo la barra asegura que el texto se lea: */
.hero::before { background-image: linear-gradient(var(--ui-overlay-strong), transparent); }`,
          'stack',
        )}
        <ui-drawer id="demo-menu" label="Menú de ejemplo" flip overlay>
          <ui-heading level="3">Menú</ui-heading>
          <ul class="menu-links">
            <li><a href="/">Inicio</a></li>
            <li><a href="/docs">Docs</a></li>
            <li><a href="/docs/atomic-design">Atomic design</a></li>
          </ul>
        </ui-drawer>
      </section>
    `;
  }

  #renderCarousels() {
    const slides = [
      { src: IMAGES.mountains, alt: 'Montañas', title: 'Montañas' },
      { src: IMAGES.sea, alt: 'Mar al atardecer', title: 'Mar' },
      { src: IMAGES.portrait, alt: 'Retrato', title: 'Retrato' },
      { src: IMAGES.mountains, alt: 'Montañas de noche', title: 'Noche' },
    ];
    const cards = Array.from(
      { length: 6 },
      (_, i) => html`
        <ui-card>
          <ui-image slot="media" src=${slides[i % slides.length].src} alt="" ratio="16:9"></ui-image>
          <ui-heading slot="header" level="3">Tarjeta ${i + 1}</ui-heading>
          <ui-text variant="muted">Elemento ${i + 1} de 6.</ui-text>
        </ui-card>
      `,
    );
    const images = (ratio) =>
      slides.map(
        (slide) => html`
          <ui-image src=${slide.src} alt=${slide.alt} ratio=${ratio} overlay="gradient">
            <ui-heading level="3">${slide.title}</ui-heading>
          </ui-image>
        `,
      );

    return html`
      <section>
        <ui-heading level="2">Organismos · Carrusel</ui-heading>
        <ui-text variant="muted">
          Hecho con CSS (scroll-snap + <code>::scroll-button</code> y <code>::scroll-marker</code>). En navegadores sin
          carrusel nativo (Firefox, Safari) un respaldo mínimo en JS dibuja las mismas flechas y puntos. Siempre se
          puede deslizar con el dedo, el trackpad o el teclado, y arrastrar con el ratón.
          <strong data-testid="carousel-mode">
            En este navegador: ${UiCarousel.native ? 'CSS nativo, sin JavaScript' : 'respaldo en JavaScript'}.
          </strong>
        </ui-text>
        ${this.#example(
          'Carrusel · varios a la vez (1 → s:2 → l:3)',
          html`<ui-carousel per-view="1" per-view-s="2" per-view-l="3" label="Tarjetas">${cards}</ui-carousel>`,
          '<ui-carousel per-view="1" per-view-s="2" per-view-l="3" label="Destacados">\n  <ui-card>…</ui-card> …\n</ui-carousel>',
          'stack',
        )}
        ${this.#example(
          'Slideshow · uno solo',
          html`<ui-carousel per-view="1" gap="small" label="Galería">${images('21:9')}</ui-carousel>`,
          '<ui-carousel per-view="1" label="Galería">…</ui-carousel>',
          'stack',
        )}
        ${this.#example(
          'peek · uno y parte del siguiente · navigation="dots"',
          html`<ui-carousel per-view="1" per-view-m="2" peek gap="small" navigation="dots" label="Noticias">
            ${images('4:3')}
          </ui-carousel>`,
          '<ui-carousel per-view="1" per-view-m="2" peek navigation="dots">…</ui-carousel>',
          'stack',
        )}
      </section>
    `;
  }

  #renderLayout() {
    const blocks = (count, label) => Array.from({ length: count }, () => html`<div class="block">${label}</div>`);

    return html`
      <section>
        <ui-heading level="2">Layout · Container y grid</ui-heading>
        ${this.#example(
          'ui-container · size (el borde punteado es el contenedor)',
          html`
            <ui-container class="container-demo" size="xsmall"><div class="block">xsmall · 750px</div></ui-container>
            <ui-container class="container-demo" size="small"><div class="block">small · 900px</div></ui-container>
            <ui-container class="container-demo" size="full"><div class="block">full · 100% con márgenes</div></ui-container>
            <ui-container class="container-demo" size="full" flush><div class="block">full + flush · de borde a borde</div></ui-container>
          `,
          '<ui-container size="xsmall | small | default | large | xlarge | full" flush>…</ui-container>',
          'stack',
        )}
        ${this.#example(
          'ui-grid · columns (hijos iguales, como uk-child-width)',
          html`
            <ui-grid columns="2" gap="small">${blocks(2, '1/2')}</ui-grid>
            <ui-grid columns="3" gap="small">${blocks(3, '1/3')}</ui-grid>
            <ui-grid columns="4" gap="small">${blocks(4, '1/4')}</ui-grid>
            <ui-grid columns="6" gap="small">${blocks(6, '1/6')}</ui-grid>
          `,
          '<ui-grid columns="3">…</ui-grid>',
          'stack',
        )}
        ${this.#example(
          'ui-grid · span (de 12 columnas)',
          html`
            <ui-grid gap="small">
              <div class="block" span="8">span 8</div>
              <div class="block" span="4">span 4</div>
              <div class="block" span="3">3</div>
              <div class="block" span="6">6</div>
              <div class="block" span="3">3</div>
              <div class="block">sin span = fila completa</div>
            </ui-grid>
          `,
          '<ui-grid>\n  <div span="8">…</div>\n  <div span="4">…</div>\n</ui-grid>',
          'stack',
        )}
        ${this.#example(
          'responsivo · breakpoints s 640 · m 960 · l 1200 · xl 1600 (cambia el ancho de la ventana)',
          html`
            <ui-grid gap="small" columns="1" columns-s="2" columns-l="4">${blocks(4, '1 → 2 → 4')}</ui-grid>
            <ui-grid gap="small">
              <div class="block" span="12" span-m="8">12 → m:8</div>
              <div class="block" span="12" span-m="4">12 → m:4</div>
            </ui-grid>
          `,
          '<ui-grid columns="1" columns-s="2" columns-l="4">…</ui-grid>\n<div span="12" span-m="8">…</div>',
          'stack',
        )}
        ${this.#example(
          'gap: small · medium (por defecto) · large · collapse',
          html`
            <ui-grid columns="3" gap="collapse">${blocks(3, 'collapse')}</ui-grid>
            <ui-grid columns="3" gap="large">${blocks(3, 'large')}</ui-grid>
          `,
          '<ui-grid columns="3" gap="large">…</ui-grid>',
          'stack',
        )}
      </section>
    `;
  }

  #renderToggles() {
    return html`
      <section>
        <ui-heading level="2">Átomos · Checkbox, switch y radio</ui-heading>
        ${this.#example(
          'ui-checkbox',
          html`
            <ui-checkbox>Sin marcar</ui-checkbox>
            <ui-checkbox checked>Marcado</ui-checkbox>
            <ui-checkbox indeterminate>Indeterminado</ui-checkbox>
            <ui-checkbox disabled>Deshabilitado</ui-checkbox>
            <ui-checkbox checked disabled>Marcado y deshabilitado</ui-checkbox>
          `,
          '<ui-checkbox name="terminos" required>Acepto los términos</ui-checkbox>',
        )}
        ${this.#example(
          'ui-switch',
          html`
            <ui-switch>Apagado</ui-switch>
            <ui-switch checked>Encendido</ui-switch>
            <ui-switch disabled>Deshabilitado</ui-switch>
            <ui-switch checked disabled>Encendido y deshabilitado</ui-switch>
          `,
          '<ui-switch name="notificaciones" checked>Notificaciones</ui-switch>',
        )}
        ${this.#example(
          'ui-radio-group + ui-radio (flechas para moverse)',
          html`
            <ui-radio-group label="Vertical" value="b">
              <ui-radio value="a">Opción A</ui-radio>
              <ui-radio value="b">Opción B</ui-radio>
              <ui-radio value="c" disabled>Opción C (deshabilitada)</ui-radio>
            </ui-radio-group>
            <ui-radio-group label="En línea (inline)" inline>
              <ui-radio value="s">S</ui-radio>
              <ui-radio value="m">M</ui-radio>
              <ui-radio value="l">L</ui-radio>
            </ui-radio-group>
          `,
          '<ui-radio-group name="plan" label="Plan" inline>\n  <ui-radio value="free">Gratis</ui-radio>\n  <ui-radio value="pro">Pro</ui-radio>\n</ui-radio-group>',
        )}
      </section>
    `;
  }

  #renderImages() {
    return html`
      <section>
        <ui-heading level="2">Átomos · Imagen</ui-heading>
        ${this.#example(
          'ratio (cualquier ancho:alto)',
          html`
            <ui-grid columns="2" columns-m="4" gap="small">
              ${['1:1', '4:3', '16:9', '21:9'].map(
                (ratio) => html`
                  <ui-image src=${IMAGES.mountains} alt="Montañas" ratio=${ratio}>
                    <span slot="caption">${ratio}</span>
                  </ui-image>
                `,
              )}
            </ui-grid>
          `,
          '<ui-image src="foto.jpg" alt="Descripción" ratio="16:9"></ui-image>',
          'stack',
        )}
        ${this.#example(
          'shape (recortes con clip-path)',
          html`
            <ui-grid columns="2" columns-m="4" gap="small">
              ${['circle', 'diamond', 'hexagon', 'triangle'].map(
                (shape) => html`
                  <ui-image src=${IMAGES.portrait} alt="Retrato" ratio="1:1" shape=${shape}>
                    <span slot="caption">${shape}</span>
                  </ui-image>
                `,
              )}
            </ui-grid>
          `,
          '<ui-image src="avatar.jpg" alt="Ana" ratio="1:1" shape="circle"></ui-image>',
          'stack',
        )}
        ${this.#example(
          'overlay (texto legible sobre la imagen) · fit="contain"',
          html`
            <ui-grid columns="1" columns-m="3" gap="small">
              <ui-image src=${IMAGES.sea} alt="Mar al atardecer" ratio="4:3" overlay="dark">
                <ui-heading level="3">overlay="dark"</ui-heading>
              </ui-image>
              <ui-image src=${IMAGES.sea} alt="Mar al atardecer" ratio="4:3" overlay="gradient">
                <ui-heading level="3">overlay="gradient"</ui-heading>
                <ui-text variant="small">Ideal para títulos sobre fotos.</ui-text>
              </ui-image>
              <ui-image src=${IMAGES.sea} alt="Mar al atardecer" ratio="1:1" fit="contain">
                <span slot="caption">fit="contain": la imagen cabe entera</span>
              </ui-image>
            </ui-grid>
          `,
          '<ui-image src="foto.jpg" alt="…" ratio="4:3" overlay="gradient">\n  <ui-heading level="3">Título</ui-heading>\n</ui-image>',
          'stack',
        )}
      </section>
    `;
  }

  // Muestra el skeleton durante 1.5 s y luego el contenido real en el mismo hueco
  #simulateLoading() {
    this._skeletonLoading = true;
    clearTimeout(this.#loadingTimer);
    this.#loadingTimer = setTimeout(() => (this._skeletonLoading = false), 1500);
  }

  #renderSkeletons() {
    return html`
      <section>
        <ui-heading level="2">Átomos y moléculas · Skeleton</ui-heading>
        <ui-text variant="muted">
          Siluetas que imitan el contenido mientras carga. Las piezas son decorativas (ocultas a lectores de pantalla);
          <code>ui-skeleton-group</code> anuncia la carga una sola vez (<code>role="status"</code>,
          <code>aria-busy</code> y un "Cargando…" oculto). Con "reducir movimiento" no parpadean.
        </ui-text>
        ${this.#example(
          'ui-skeleton · variant',
          html`
            <ui-grid columns="1" columns-m="3" gap="large">
              <div class="group">
                <ui-text variant="meta">text · lines="3"</ui-text>
                <ui-skeleton lines="3"></ui-skeleton>
                <ui-text variant="meta">heading</ui-text>
                <ui-skeleton variant="heading"></ui-skeleton>
              </div>
              <div class="group">
                <ui-text variant="meta">image · ratio="16:9"</ui-text>
                <ui-skeleton variant="image" ratio="16:9"></ui-skeleton>
              </div>
              <div class="group">
                <ui-text variant="meta">circle · button · input</ui-text>
                <div>
                  <ui-skeleton variant="circle" size="64"></ui-skeleton>
                  <ui-skeleton variant="circle" size="40"></ui-skeleton>
                  <ui-skeleton variant="button"></ui-skeleton>
                </div>
                <ui-skeleton variant="input"></ui-skeleton>
              </div>
            </ui-grid>
          `,
          `<ui-skeleton lines="3"></ui-skeleton>
<ui-skeleton variant="heading | image | circle | button | input"></ui-skeleton>
<ui-skeleton variant="image" ratio="4:3"></ui-skeleton>
<ui-skeleton variant="circle" size="64"></ui-skeleton>`,
          'stack',
        )}
        ${this.#example(
          'ui-skeleton-group · preset="card | form | media | list"',
          html`
            <ui-grid columns="1" columns-m="2" columns-l="4" gap="large">
              <div class="group"><ui-text variant="meta">card</ui-text><ui-skeleton-group preset="card"></ui-skeleton-group></div>
              <div class="group"><ui-text variant="meta">form · count="3"</ui-text><ui-skeleton-group preset="form" count="3"></ui-skeleton-group></div>
              <div class="group"><ui-text variant="meta">media · count="3"</ui-text><ui-skeleton-group preset="media" count="3"></ui-skeleton-group></div>
              <div class="group"><ui-text variant="meta">list · count="5"</ui-text><ui-skeleton-group preset="list" count="5"></ui-skeleton-group></div>
            </ui-grid>
          `,
          `<ui-skeleton-group preset="form" count="4" label="Cargando tu perfil…"></ui-skeleton-group>

<!-- Sin preset: tus propias piezas, con el mismo anuncio accesible -->
<ui-skeleton-group label="Cargando pedidos…">
  <ui-skeleton variant="heading"></ui-skeleton>
  <ui-skeleton lines="2"></ui-skeleton>
</ui-skeleton-group>`,
          'stack',
        )}
        ${this.#example(
          'en uso: el skeleton ocupa el hueco del contenido mientras carga',
          html`
            <div class="skeleton-demo">
              <div><ui-button variant="primary" ?disabled=${this._skeletonLoading} @click=${() => this.#simulateLoading()}>Simular carga</ui-button></div>
              ${this._skeletonLoading
                ? html`<ui-skeleton-group preset="card" label="Cargando el artículo…"></ui-skeleton-group>`
                : html`
                    <ui-card>
                      <ui-image slot="media" src=${IMAGES.mountains} alt="Montañas" ratio="16:9"></ui-image>
                      <ui-heading slot="header" level="3">Artículo cargado</ui-heading>
                      <ui-text variant="muted">El skeleton tenía la misma forma y medidas: al llegar el contenido no salta.</ui-text>
                      <div slot="footer"><ui-button>Leer más</ui-button></div>
                    </ui-card>
                  `}
            </div>
          `,
          `\${loading
  ? html\`<ui-skeleton-group preset="card" label="Cargando el artículo…"></ui-skeleton-group>\`
  : html\`<ui-card>…</ui-card>\`}

// Con @lit/task: pending: () => html\`<ui-skeleton-group preset="card"></ui-skeleton-group>\``,
          'stack',
        )}
      </section>
    `;
  }

  #renderCards() {
    return html`
      <section>
        <ui-heading level="2">Organismos · Card</ui-heading>
        ${this.#example(
          'variant · size · hover · slots media / header / footer',
          html`
            <ui-grid columns="1" columns-m="3">
              <ui-card>
                <ui-image slot="media" src=${IMAGES.mountains} alt="Montañas" ratio="16:9"></ui-image>
                <ui-heading slot="header" level="3">Default</ui-heading>
                <ui-text variant="muted">Con imagen, cabecera, cuerpo y pie.</ui-text>
                <div slot="footer"><ui-button variant="text">Leer más</ui-button></div>
              </ui-card>
              <ui-card variant="primary">
                <ui-heading slot="header" level="3">Primary</ui-heading>
                <ui-text variant="muted">El texto se adapta al fondo de color.</ui-text>
              </ui-card>
              <ui-card variant="secondary" size="small" hover>
                <ui-heading level="3">Secondary · small · hover</ui-heading>
                <ui-text variant="muted">Solo cuerpo. Pasa el ratón por encima.</ui-text>
              </ui-card>
            </ui-grid>
          `,
          '<ui-card variant="primary" size="small" hover>\n  <ui-image slot="media" src="…" ratio="16:9"></ui-image>\n  <ui-heading slot="header" level="3">Título</ui-heading>\n  Contenido\n  <div slot="footer">…</div>\n</ui-card>',
          'stack',
        )}
      </section>
    `;
  }
}

customElements.define('atomic-design-page', AtomicDesignPage);
