// src/components/atoms/ui-radio.js
import { LitElement, html, css } from 'lit';
import { baseStyles } from '../../styles/shared.js';

// Opción de un <ui-radio-group>. No funciona sola: el grupo decide cuál está marcada,
// gestiona el teclado (flechas) y envía el valor al formulario.
// <ui-radio value="pro">Pro</ui-radio>
export class UiRadio extends LitElement {
  static properties = {
    value: {},
    checked: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-flex;
        align-items: center;
        gap: var(--ui-space-sm);
        color: var(--ui-text);
        cursor: pointer;
        outline: none;
      }

      .indicator {
        display: grid;
        flex: none;
        place-items: center;
        width: 16px;
        height: 16px;
        border: var(--ui-border-width) solid var(--ui-border-strong);
        border-radius: var(--ui-radius);
        transition: border-color var(--ui-transition);
      }

      .dot {
        width: 8px;
        height: 8px;
        background-color: var(--ui-primary-text);
        transform: scale(0);
        transition: transform var(--ui-transition);
      }

      :host(:hover) .indicator {
        border-color: var(--ui-text-muted);
      }

      :host(:focus-visible) .indicator {
        outline: var(--ui-focus-ring);
        outline-offset: 2px;
      }

      :host([checked]) .indicator {
        border-color: var(--ui-primary-text);
      }

      :host([checked]) .dot {
        transform: scale(1);
      }

      :host([disabled]) {
        color: var(--ui-text-subtle);
        cursor: not-allowed;
        pointer-events: none; /* un radio deshabilitado no recibe el foco con un clic */
      }

      :host([disabled]) .indicator {
        border-color: var(--ui-border);
        background-color: var(--ui-muted);
      }

      :host([disabled]) .dot {
        background-color: var(--ui-text-subtle);
      }
    `,
  ];

  constructor() {
    super();
    this.value = '';
    this.checked = false;
    this.disabled = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'radio');
    if (!this.hasAttribute('tabindex')) this.tabIndex = -1; // el grupo decide cuál recibe el Tab
  }

  // Un radio deshabilitado no recibe el foco por código (el grupo solo enfoca los habilitados)
  focus(options) {
    if (!this.disabled) super.focus(options);
  }

  updated() {
    this.setAttribute('aria-checked', String(this.checked));

    if (this.disabled) {
      this.setAttribute('aria-disabled', 'true');
      this.tabIndex = -1; // deshabilitado: fuera del orden de tabulación (aunque el autor le haya puesto tabindex)
    } else {
      this.removeAttribute('aria-disabled');
    }
  }

  render() {
    return html`
      <span class="indicator" part="indicator" aria-hidden="true"><span class="dot"></span></span>
      <span class="text" part="text"><slot></slot></span>
    `;
  }
}

customElements.define('ui-radio', UiRadio);
