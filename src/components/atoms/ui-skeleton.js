// src/components/atoms/ui-skeleton.js
import { LitElement, html, css } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { Image } from '../../icons/lucide.js';
import { baseStyles } from '../../styles/shared.js';
import { toAspectRatio } from './ui-image.js';
import './ui-icon.js';

export const VARIANTS = ['text', 'heading', 'image', 'circle', 'button', 'input'];

export const MAX_LINES = 50; // tope de líneas: un valor enorme (lines="1000000") no debe congelar la página
const DEFAULT_SIZE = 48; // px del círculo

// Silueta gris animada que imita un contenido mientras carga. Es decorativa (aria-hidden):
// para anunciar la carga, agrupa las piezas en <ui-skeleton-group> o marca el contenedor con aria-busy.
//
// <ui-skeleton></ui-skeleton>                       → una línea de texto (ancho con style="width: 60%")
// <ui-skeleton lines="3"></ui-skeleton>             → párrafo (la última línea, más corta)
// <ui-skeleton variant="heading"></ui-skeleton>     → título
// <ui-skeleton variant="image" ratio="4:3"></ui-skeleton>  → imagen (16:9 por defecto), con icono tenue
// <ui-skeleton variant="circle" size="64"></ui-skeleton>   → avatar (48px por defecto)
// <ui-skeleton variant="button"></ui-skeleton>      → botón (alto de ui-button)
// <ui-skeleton variant="input"></ui-skeleton>       → campo con su label (medidas de ui-input)
export class UiSkeleton extends LitElement {
  static properties = {
    variant: { reflect: true },
    lines: { type: Number },
    ratio: {},
    size: { type: Number },
  };

  static styles = [
    baseStyles,
    css`
      :host {
        --_bar: 1rem; /* alto de la barra de texto, centrado en su línea */

        display: block;
        margin: var(--ui-space-sm) 0;
        animation: pulse 1.5s ease-in-out infinite;
      }

      :host([variant='circle']),
      :host([variant='button']) {
        display: inline-block;
        vertical-align: middle;
      }

      .bone {
        display: block;
        border-radius: var(--ui-radius);
        background-color: var(--ui-border);
      }

      /* Cada línea ocupa lo mismo que una línea de texto real (tamaño × interlineado = 24px) con la barra
         centrada: un párrafo de skeleton mide igual que el texto que reemplaza y no hay salto al cargar */
      .line {
        box-sizing: border-box;
        height: calc(var(--ui-font-size) * var(--ui-line-height));
        padding-block: calc((var(--ui-font-size) * var(--ui-line-height) - var(--_bar)) / 2);
        background-clip: content-box;
      }

      /* Alto de un título h3 real (tamaño × interlineado de títulos) */
      .heading {
        width: 55%;
        height: calc(var(--ui-h3) * var(--ui-heading-line-height));
      }

      .image {
        display: grid;
        place-items: center;
        width: 100%;
        color: var(--ui-surface); /* icono tenue sobre la silueta */
      }

      /* Círculo recortado con clip-path (como ui-image), sin border-radius */
      .circle {
        clip-path: circle(closest-side);
      }

      .button {
        width: 8rem;
        height: var(--ui-control-height);
      }

      .label {
        width: 30%;
        height: 0.75rem;
        margin-bottom: var(--ui-space-xs);
      }

      .field {
        height: var(--ui-control-height);
      }

      @keyframes pulse {
        50% {
          opacity: 0.4;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        :host {
          animation: none;
        }
      }
    `,
  ];

  constructor() {
    super();
    this.variant = 'text';
    this.lines = 1;
    this.ratio = '16:9';
    this.size = DEFAULT_SIZE;
  }

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute('aria-hidden', 'true'); // decorativo: los lectores de pantalla lo ignoran
  }

  #renderText() {
    // Entre 1 y MAX_LINES: 0, negativo o no numérico → 1; enorme o Infinity → el tope
    const count = Math.min(Math.max(Math.trunc(this.lines) || 1, 1), MAX_LINES);
    // En un párrafo, la última línea es más corta, como en un texto real
    return Array.from({ length: count }, (_, index) => {
      const width = count > 1 && index === count - 1 ? '60%' : '100%';
      return html`<span class="bone line" part="bone" style=${styleMap({ width })}></span>`;
    });
  }

  render() {
    switch (this.variant) {
      case 'heading':
        return html`<span class="bone heading" part="bone"></span>`;
      case 'image':
        return html`
          <span class="bone image" part="bone" style=${styleMap({ aspectRatio: toAspectRatio(this.ratio) ?? '16 / 9' })}>
            <ui-icon .icon=${Image} size="32"></ui-icon>
          </span>
        `;
      case 'circle': {
        // Un tamaño no finito o negativo (size="abc", size="-5") daría un CSS inválido: vuelve al de por defecto
        const size = Number.isFinite(this.size) && this.size >= 0 ? this.size : DEFAULT_SIZE;
        return html`<span class="bone circle" part="bone" style=${styleMap({ width: `${size}px`, height: `${size}px` })}></span>`;
      }
      case 'button':
        return html`<span class="bone button" part="bone"></span>`;
      case 'input':
        return html`<span class="bone label" part="bone"></span><span class="bone field" part="bone"></span>`;
      default:
        return this.#renderText();
    }
  }
}

customElements.define('ui-skeleton', UiSkeleton);
