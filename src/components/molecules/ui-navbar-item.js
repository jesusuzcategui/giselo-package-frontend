// src/components/molecules/ui-navbar-item.js
import { LitElement, html, css, nothing } from 'lit';
import { ChevronDown } from '../../icons/lucide.js';
import { baseStyles } from '../../styles/shared.js';
import '../atoms/ui-icon.js';

const CLOSE_DELAY = 150; // ms de margen al sacar el ratón, para poder llegar al desplegable

// Elemento de <ui-navbar>: un enlace (href), una acción (sin href) o un desplegable
// cuando contiene otros elementos con slot="dropdown".
//
// <ui-navbar-item href="/" active>Inicio</ui-navbar-item>
// <ui-navbar-item>
//   Docs
//   <ui-navbar-item slot="dropdown" href="/docs">Índice</ui-navbar-item>
//   <ui-navbar-item slot="dropdown" href="/docs/atomic-design">Atomic design</ui-navbar-item>
// </ui-navbar-item>
//
// El desplegable se abre al pasar el ratón o con clic/teclado; se cierra con Escape,
// al hacer clic fuera o al salir el foco.
export class UiNavbarItem extends LitElement {
  static properties = {
    href: {},
    active: { type: Boolean, reflect: true },
    _open: { state: true },
  };

  static styles = [
    baseStyles,
    css`
      :host {
        position: relative;
        display: block;
      }

      .link {
        display: flex;
        align-items: center;
        gap: var(--ui-space-xs);
        min-height: var(--ui-navbar-height);
        padding: 0 var(--ui-space-md);
        border: none;
        border-radius: var(--ui-radius);
        background: none;
        color: var(--ui-navbar-item-color, var(--ui-text-muted));
        font: inherit;
        font-size: var(--ui-font-size-sm);
        text-decoration: none;
        text-transform: uppercase;
        white-space: nowrap;
        cursor: pointer;
        transition: color var(--ui-transition);
      }

      .link:hover,
      .open .link {
        color: var(--ui-navbar-item-hover, var(--ui-text));
      }

      :host([active]) .link {
        color: var(--ui-navbar-item-active, var(--ui-primary-text));
      }

      .link:focus-visible {
        outline: var(--ui-focus-ring);
        outline-offset: -2px;
      }

      .caret {
        transition: rotate var(--ui-transition);
      }

      .open .caret {
        rotate: 180deg;
      }

      .dropdown {
        position: absolute;
        top: 100%;
        left: 0;
        z-index: 1000;
        min-width: 200px;
        padding: var(--ui-space-sm) 0;
        border: var(--ui-border-width) solid var(--ui-border);
        border-radius: var(--ui-radius);
        background-color: var(--ui-surface);
      }

      /* Elementos dentro de un desplegable: en lista, sin mayúsculas y con los colores normales
         (aunque la barra sea transparente) */
      :host([slot='dropdown']) .link {
        min-height: auto;
        padding: var(--ui-space-sm) var(--ui-space-md);
        color: var(--ui-text-muted);
        text-transform: none;
        white-space: nowrap;
      }

      :host([slot='dropdown']) .link:hover {
        background-color: var(--ui-muted);
        color: var(--ui-text);
      }

      :host([slot='dropdown'][active]) .link {
        color: var(--ui-primary-text);
      }
    `,
  ];

  #closeTimer;
  #openedByHover = false;

  constructor() {
    super();
    this.active = false;
    this._open = false;
  }

  get #children() {
    return [...this.querySelectorAll(':scope > [slot="dropdown"]')];
  }

  get #hasDropdown() {
    return this.#children.length > 0;
  }

  get #trigger() {
    return this.renderRoot.querySelector('.link');
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#setOpen(false);
  }

  show() {
    this.#setOpen(true);
  }

  hide() {
    this.#setOpen(false);
  }

  #setOpen(open, { byHover = false } = {}) {
    clearTimeout(this.#closeTimer);
    if (open === this._open) return;
    this._open = open;
    this.#openedByHover = open && byHover;

    // Mientras está abierto, un clic en cualquier otro sitio (o perder el foco de la ventana) lo cierra
    if (open) {
      document.addEventListener('click', this.#onDocumentClick, true);
      globalThis.addEventListener('blur', this.#onWindowBlur);
    } else {
      document.removeEventListener('click', this.#onDocumentClick, true);
      globalThis.removeEventListener('blur', this.#onWindowBlur);
    }
  }

  #onDocumentClick = (event) => {
    if (!event.composedPath().includes(this)) this.#setOpen(false);
  };

  #onWindowBlur = () => this.#setOpen(false);

  #onPointerEnter(event) {
    if (event.pointerType === 'mouse' && this.#hasDropdown) this.#setOpen(true, { byHover: true });
  }

  #onPointerLeave(event) {
    if (event.pointerType !== 'mouse' || !this._open) return;
    this.#closeTimer = setTimeout(() => this.#setOpen(false), CLOSE_DELAY);
  }

  // Con ratón, si lo abrió el hover, el clic lo deja abierto (si alternara, lo cerraría) y lo fija;
  // el siguiente clic ya lo cierra. Con teclado o táctil, el clic alterna.
  #onTriggerClick(event) {
    if (event.pointerType !== 'mouse') return this.#setOpen(!this._open);
    if (!this._open) return this.#setOpen(true);
    if (this.#openedByHover) this.#openedByHover = false;
    else this.#setOpen(false);
  }

  #onKeydown(event) {
    if (event.key !== 'Escape' || !this._open) return;
    event.stopPropagation();
    this.#setOpen(false);
    this.#trigger?.focus();
  }

  // Si el foco se va a otro sitio de la página, se cierra (sin destino lo resuelve el clic en el documento)
  #onFocusOut(event) {
    const next = event.relatedTarget;
    if (next && !this.contains(next) && !this.renderRoot.contains(next)) this.#setOpen(false);
  }

  #renderTrigger() {
    if (this.#hasDropdown) {
      return html`
        <button
          class="link"
          part="link"
          type="button"
          aria-haspopup="true"
          aria-expanded=${this._open ? 'true' : 'false'}
          @click=${this.#onTriggerClick}
        >
          <slot></slot><ui-icon class="caret" .icon=${ChevronDown} size="14"></ui-icon>
        </button>
      `;
    }

    if (this.href) {
      return html`
        <a class="link" part="link" href=${this.href} aria-current=${this.active ? 'page' : nothing}><slot></slot></a>
      `;
    }

    return html`<button class="link" part="link" type="button"><slot></slot></button>`;
  }

  render() {
    return html`
      <div
        class=${this._open ? 'item open' : 'item'}
        @pointerenter=${this.#onPointerEnter}
        @pointerleave=${this.#onPointerLeave}
        @keydown=${this.#onKeydown}
        @focusout=${this.#onFocusOut}
      >
        ${this.#renderTrigger()}
        <div class="dropdown" part="dropdown" ?hidden=${!this._open}>
          <slot name="dropdown" @slotchange=${() => this.requestUpdate()}></slot>
        </div>
      </div>
    `;
  }
}

customElements.define('ui-navbar-item', UiNavbarItem);
