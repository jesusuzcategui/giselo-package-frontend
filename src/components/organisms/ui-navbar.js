// src/components/organisms/ui-navbar.js
import { LitElement, html, css, nothing } from 'lit';
import { baseStyles } from '../../styles/shared.js';
import { Menu } from '../../icons/lucide.js';
import '../molecules/ui-navbar-item.js';
import '../atoms/ui-icon.js';

const MOBILE_QUERY = '(max-width: 959px)'; // por debajo del breakpoint m

// Barra de navegación (como uk-navbar), con zonas logo / left / center / right.
//
// <ui-navbar label="Principal" drawer="menu" transparent="light" sticky>
//   <a slot="logo" href="/">Marca</a>
//   <ui-navbar-item slot="left" href="/" active>Inicio</ui-navbar-item>
//   <ui-navbar-item slot="right" href="/docs">Docs</ui-navbar-item>
// </ui-navbar>
//
// transparent: light (texto claro, sobre fondos oscuros) | dark (texto oscuro, sobre fondos claros)
// sticky:      se queda fija arriba; al hacer scroll recibe el atributo `scrolled` y se vuelve opaca
// drawer:      id de un <ui-drawer>. En móvil (< 960px) oculta las zonas y muestra un botón de menú que lo abre
export class UiNavbar extends LitElement {
  static properties = {
    label: {},
    transparent: { reflect: true },
    sticky: { type: Boolean, reflect: true },
    drawer: { reflect: true },
    scrolled: { type: Boolean, reflect: true },
    _mobile: { state: true },
    _drawerOpen: { state: true },
  };

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      :host([sticky]) {
        position: sticky;
        top: 0;
        z-index: 980;
      }

      .bar {
        position: relative;
        display: flex;
        align-items: center;
        min-height: var(--ui-navbar-height);
        padding-inline: var(--ui-container-padding);
        border-bottom: var(--ui-border-width) solid var(--ui-border);
        background-color: var(--ui-surface);
        transition:
          background-color var(--ui-transition),
          border-color var(--ui-transition);
      }

      /* Transparente: sin fondo ni borde mientras no se haya hecho scroll */
      :host([transparent]:not([scrolled])) .bar {
        border-bottom-color: transparent;
        background-color: transparent;
      }

      :host([transparent='light']:not([scrolled])) {
        --ui-navbar-item-color: color-mix(in srgb, var(--ui-text-on-dark) 75%, transparent);
        --ui-navbar-item-hover: var(--ui-text-on-dark);
        --ui-navbar-item-active: var(--ui-text-on-dark);
        --_logo-color: var(--ui-text-on-dark);
      }

      :host([transparent='dark']:not([scrolled])) {
        --ui-navbar-item-color: color-mix(in srgb, var(--ui-text-on-light) 70%, transparent);
        --ui-navbar-item-hover: var(--ui-text-on-light);
        --ui-navbar-item-active: var(--ui-text-on-light);
        --_logo-color: var(--ui-text-on-light);
      }

      .logo {
        display: flex;
        align-items: center;
        margin-right: var(--ui-space-lg);
        color: var(--_logo-color, var(--ui-text));
        font-size: var(--ui-font-size-lg);
      }

      .logo ::slotted(a) {
        color: inherit;
        text-decoration: none;
      }

      .nav,
      .left,
      .center,
      .right {
        display: flex;
        align-items: center;
      }

      .nav {
        flex: 1;
      }

      .right {
        margin-left: auto;
      }

      /* El centro queda centrado respecto a toda la barra, no al hueco libre */
      .center {
        position: absolute;
        left: 50%;
        translate: -50% 0;
      }

      .toggle {
        display: grid;
        place-items: center;
        width: 40px;
        height: 40px;
        margin-left: auto;
        padding: 0;
        border: none;
        border-radius: var(--ui-radius);
        background: none;
        color: var(--ui-navbar-item-hover, var(--ui-text));
        cursor: pointer;
      }

      .toggle:focus-visible {
        outline: var(--ui-focus-ring);
        outline-offset: -2px;
      }
    `,
  ];

  #media = globalThis.matchMedia?.(MOBILE_QUERY);
  #scrollFrame = 0;
  #listeningRoot = null; // árbol en el que se escuchan los eventos del drawer

  constructor() {
    super();
    this.label = 'Principal';
    this.sticky = false;
    this.scrolled = false;
    this._mobile = false;
    this._drawerOpen = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this._mobile = this.#media?.matches ?? false;
    this.#media?.addEventListener('change', this.#onMediaChange);
    globalThis.addEventListener('scroll', this.#onScroll, { passive: true });
    // El drawer avisa cuando se abre o se cierra (sus eventos atraviesan el Shadow DOM)
    this.#listeningRoot = this.getRootNode();
    this.#listeningRoot.addEventListener('ui-shown', this.#onDrawerEvent);
    this.#listeningRoot.addEventListener('ui-hidden', this.#onDrawerEvent);
    this.#onScroll();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#media?.removeEventListener('change', this.#onMediaChange);
    globalThis.removeEventListener('scroll', this.#onScroll);
    // Del mismo árbol en el que se añadieron (ya desconectado, getRootNode() es el propio elemento)
    this.#listeningRoot?.removeEventListener('ui-shown', this.#onDrawerEvent);
    this.#listeningRoot?.removeEventListener('ui-hidden', this.#onDrawerEvent);
    this.#listeningRoot = null;
    cancelAnimationFrame(this.#scrollFrame);
    this.#scrollFrame = 0; // si no, al reconectar el scroll no volvería a programarse
  }

  // Busca el drawer en el mismo árbol (documento o Shadow DOM) que la barra
  get #drawerElement() {
    if (!this.drawer) return null;
    const root = this.getRootNode();
    return root.getElementById?.(this.drawer) ?? document.getElementById(this.drawer);
  }

  #onMediaChange = (event) => {
    this._mobile = event.matches;
  };

  // Solo con sticky: marca `scrolled` cuando la página ya no está arriba del todo
  #onScroll = () => {
    if (!this.sticky || this.#scrollFrame) return;
    this.#scrollFrame = requestAnimationFrame(() => {
      this.#scrollFrame = 0;
      this.scrolled = globalThis.scrollY > 0;
    });
  };

  #onDrawerEvent = (event) => {
    if (event.target === this.#drawerElement) this._drawerOpen = event.type === 'ui-shown';
  };

  #toggleDrawer() {
    this.#drawerElement?.toggle();
  }

  render() {
    const collapsed = this._mobile && this.drawer;

    return html`
      <div class="bar" part="bar">
        <div class="logo" part="logo"><slot name="logo"></slot></div>
        <nav class="nav" aria-label=${this.label} ?hidden=${collapsed}>
          <div class="left" part="left"><slot name="left"></slot></div>
          <div class="center" part="center"><slot name="center"></slot></div>
          <div class="right" part="right"><slot name="right"></slot></div>
        </nav>
        ${collapsed
          ? html`
              <button
                class="toggle"
                part="toggle"
                aria-label=${this._drawerOpen ? 'Cerrar menú' : 'Abrir menú'}
                aria-controls=${this.drawer}
                aria-expanded=${this._drawerOpen ? 'true' : 'false'}
                @click=${this.#toggleDrawer}
              >
                <ui-icon .icon=${Menu} size="24"></ui-icon>
              </button>
            `
          : nothing}
      </div>
    `;
  }
}

customElements.define('ui-navbar', UiNavbar);
