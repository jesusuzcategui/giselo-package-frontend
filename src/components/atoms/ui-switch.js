// src/components/atoms/ui-switch.js
import { html, css } from 'lit';
import { ToggleControl } from './toggle-control.js';

// Interruptor on/off flat (pista y botón cuadrados). Para ajustes que se activan al instante.
// <ui-switch name="notificaciones" checked>Notificaciones</ui-switch>
export class UiSwitch extends ToggleControl {
  static styles = [
    ToggleControl.styles,
    css`
      :host {
        /* Medidas de la pista y del botón: el recorrido se calcula con ellas (sin números mágicos) */
        --_track: 36px;
        --_thumb: 12px;
        --_offset: 3px;

        --_indent: calc(var(--_track) + var(--ui-space-sm));
      }

      .indicator {
        position: relative;
        width: var(--_track);
        height: 20px;
        background-color: var(--ui-muted);
      }

      .thumb {
        position: absolute;
        top: var(--_offset);
        left: var(--_offset);
        width: var(--_thumb);
        height: var(--_thumb);
        background-color: var(--ui-text-muted);
        transition:
          transform var(--ui-transition),
          background-color var(--ui-transition);
      }

      .native:checked + .indicator .thumb {
        background-color: var(--ui-background);
        /* Hasta el otro extremo: pista − sus bordes − botón − las dos separaciones */
        transform: translateX(calc(var(--_track) - 2 * var(--ui-border-width) - var(--_thumb) - 2 * var(--_offset)));
      }

      /* Deshabilitado: también marcado (esta regla es más específica que la de :checked) */
      :host(:is([disabled], [data-form-disabled])) .thumb,
      :host(:is([disabled], [data-form-disabled])) .native:checked + .indicator .thumb {
        background-color: var(--ui-text-subtle);
      }

      @media (prefers-reduced-motion: reduce) {
        .thumb {
          transition: none;
        }
      }
    `,
  ];

  // Los lectores de pantalla lo anuncian como "interruptor, activado/desactivado"
  inputRole() {
    return 'switch';
  }

  renderIndicator() {
    return html`
      <span class="indicator" part="indicator" aria-hidden="true">
        <span class="thumb"></span>
      </span>
    `;
  }
}

customElements.define('ui-switch', UiSwitch);
