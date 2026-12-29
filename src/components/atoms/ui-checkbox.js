// src/components/atoms/ui-checkbox.js
import { html, css } from 'lit';
import { ToggleControl } from './toggle-control.js';

// Checkbox flat (cuadrado, sin redondeo). Funciona en formularios como un checkbox nativo.
// <ui-checkbox name="terminos" required>Acepto los términos</ui-checkbox>
// indeterminate: estado "a medias" (p. ej. "seleccionar todo" con algunos marcados)
export class UiCheckbox extends ToggleControl {
  static properties = {
    indeterminate: { type: Boolean, reflect: true },
  };

  static styles = [
    ToggleControl.styles,
    css`
      .indicator {
        display: grid;
        place-items: center;
        width: 16px;
        height: 16px;
        color: var(--ui-background); /* el check contrasta con el relleno en cualquier tema */
      }

      .check,
      .dash {
        display: none;
      }

      .check {
        width: 10px;
        height: 8px;
      }

      .dash {
        width: 8px;
        height: 2px;
        background-color: currentColor;
      }

      .native:checked + .indicator .check {
        display: block;
      }

      .native:indeterminate + .indicator {
        border-color: var(--ui-primary-text);
        background-color: var(--ui-primary-text);
      }

      .native:indeterminate + .indicator .check {
        display: none;
      }

      .native:indeterminate + .indicator .dash {
        display: block;
      }

      /* Deshabilitado: también "a medias" (esta regla es más específica que la de :indeterminate) */
      :host(:is([disabled], [data-form-disabled])) .native:indeterminate + .indicator {
        border-color: var(--ui-border);
        background-color: var(--ui-muted);
      }

      :host(:is([disabled], [data-form-disabled])) .indicator {
        color: var(--ui-text-subtle);
      }
    `,
  ];

  constructor() {
    super();
    this.indeterminate = false;
    // Al marcar o desmarcar, deja de estar "a medias" (como el checkbox nativo)
    this.addEventListener('change', () => (this.indeterminate = false));
  }

  updated(changed) {
    super.updated(changed);
    if (this.nativeInput) this.nativeInput.indeterminate = this.indeterminate; // solo existe como propiedad, no como atributo
  }

  renderIndicator() {
    return html`
      <span class="indicator" part="indicator" aria-hidden="true">
        <svg class="check" viewBox="0 0 10 8" fill="none">
          <polyline points="1 4 3.8 6.8 9 1" stroke="currentColor" stroke-width="1.8" />
        </svg>
        <span class="dash"></span>
      </span>
    `;
  }
}

customElements.define('ui-checkbox', UiCheckbox);
