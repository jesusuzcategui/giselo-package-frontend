// src/components/molecules/ui-skeleton-group.js
import { LitElement, html, css } from 'lit';
import { baseStyles } from '../../styles/shared.js';
import '../atoms/ui-skeleton.js';

export const PRESETS = ['card', 'form', 'media', 'list'];

// Composiciones de skeleton listas para usar, y anuncio accesible de la carga:
// el grupo es role="status" con un texto oculto ("Cargando…"), así el lector de pantalla
// lo anuncia una vez en lugar de leer cada pieza (que son decorativas).
// Sin aria-busy: en una región "ocupada" el texto no se anuncia hasta que deje de estarlo, y el grupo se quita
// al cargar. Si el grupo se queda en el sitio, marca con aria-busy el contenedor que lo rodea.
//
// <ui-skeleton-group preset="card"></ui-skeleton-group>            → como ui-card: imagen, título, texto y botón
// <ui-skeleton-group preset="form" count="4"></ui-skeleton-group>  → 4 campos + botón
// <ui-skeleton-group preset="media" count="3"></ui-skeleton-group> → avatar + 2 líneas, ×3
// <ui-skeleton-group preset="list" count="5"></ui-skeleton-group>  → 5 filas
// <ui-skeleton-group label="Cargando pedidos…">…piezas propias…</ui-skeleton-group>  (sin preset: slot)
export class UiSkeletonGroup extends LitElement {
  static properties = {
    preset: { reflect: true },
    count: { type: Number },
    label: {},
  };

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .group {
        display: grid;
        gap: var(--ui-space-md);
      }

      ui-skeleton {
        margin: 0;
      }

      /* Misma anatomía y medidas que ui-card (media · header · body · footer) */
      .card {
        border: var(--ui-border-width) solid var(--ui-border);
        border-radius: var(--ui-radius);
      }

      .card-header,
      .card-footer {
        padding: 15px 30px;
      }

      .card-header {
        border-bottom: var(--ui-border-width) solid var(--ui-border);
      }

      .card-body {
        padding: 30px;
      }

      .card-footer {
        border-top: var(--ui-border-width) solid var(--ui-border);
      }

      .form {
        display: grid;
        gap: var(--ui-space-lg);
      }

      .media {
        display: flex;
        align-items: center;
        gap: var(--ui-space-md);
      }

      .media-text {
        display: grid;
        flex: 1;
        gap: var(--ui-space-sm);
      }

      .row {
        padding: var(--ui-space-sm) 0;
        border-bottom: var(--ui-border-width) solid var(--ui-border);
      }

      .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: -1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }

      /* Anchos de las líneas, en la hoja de estilos y no con style="…": compatible con una CSP sin unsafe-inline */
      .w-40 { width: 40%; }
      .w-60 { width: 60%; }
      .w-70 { width: 70%; }
      .w-80 { width: 80%; }
      .w-85 { width: 85%; }
      .w-90 { width: 90%; }
    `,
  ];

  constructor() {
    super();
    this.count = 3;
    this.label = 'Cargando…';
  }

  get #count() {
    return Math.max(1, Math.trunc(this.count) || 1);
  }

  willUpdate(changed) {
    // Un preset mal escrito no debe dejar un grupo vacío sin avisar
    if (changed.has('preset') && this.preset && !PRESETS.includes(this.preset)) {
      console.warn(`<ui-skeleton-group>: el preset "${this.preset}" no existe (${PRESETS.join(', ')}); se usa el slot por defecto`);
    }
  }

  #times(render) {
    return Array.from({ length: this.#count }, (_, index) => render(index));
  }

  #renderPreset() {
    switch (this.preset) {
      case 'card':
        return html`
          <div class="card">
            <ui-skeleton variant="image" ratio="16:9"></ui-skeleton>
            <div class="card-header"><ui-skeleton variant="heading"></ui-skeleton></div>
            <div class="card-body"><ui-skeleton lines="2"></ui-skeleton></div>
            <div class="card-footer"><ui-skeleton variant="button"></ui-skeleton></div>
          </div>
        `;
      case 'form':
        return html`
          <div class="form">
            ${this.#times(() => html`<ui-skeleton variant="input"></ui-skeleton>`)}
            <ui-skeleton variant="button"></ui-skeleton>
          </div>
        `;
      case 'media':
        return this.#times(
          () => html`
            <div class="media">
              <ui-skeleton variant="circle" size="48"></ui-skeleton>
              <div class="media-text">
                <ui-skeleton class="w-40"></ui-skeleton>
                <ui-skeleton class="w-85"></ui-skeleton>
              </div>
            </div>
          `,
        );
      case 'list':
        // Anchos distintos por fila para que parezca contenido real
        return this.#times((index) => html`<div class="row"><ui-skeleton class="w-${[90, 70, 80, 60][index % 4]}"></ui-skeleton></div>`);
      default:
        return html`<slot></slot>`;
    }
  }

  render() {
    return html`
      <div class="group" part="group" role="status" aria-live="polite">
        <span class="visually-hidden">${this.label}</span>
        ${this.#renderPreset()}
      </div>
    `;
  }
}

customElements.define('ui-skeleton-group', UiSkeletonGroup);
