// src/components/atoms/ui-image.js
import { LitElement, html, css } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { baseStyles } from '../../styles/shared.js';

const RATIO_PATTERN = /^(\d+(?:\.\d+)?)\s*[:/]\s*(\d+(?:\.\d+)?)$/;

// Convierte "16:9" (o "16/9") en el valor CSS "16 / 9". Cualquier otra cosa: proporción original.
export function toAspectRatio(ratio) {
  const match = RATIO_PATTERN.exec(String(ratio ?? '').trim());
  return match ? `${match[1]} / ${match[2]}` : undefined;
}

// Imagen con proporción, recorte, forma y oscurecido opcional para poner texto encima.
//
// <ui-image src="foto.jpg" alt="Montañas" ratio="16:9" overlay="gradient">
//   <ui-heading level="3">Texto sobre la imagen</ui-heading>
//   <span slot="caption">Pie de foto</span>
// </ui-image>
//
// ratio:   cualquier "ancho:alto" (1:1, 4:3, 16:9, 21:9…) · sin ratio = proporción original
// fit:     cover (recorta, por defecto) | contain (cabe entera)
// shape:   none | circle | diamond | hexagon | triangle
// overlay: none | dark | gradient (el contenido se pone encima de la imagen; sin overlay, sin oscurecer)
// loading: lazy (por defecto) | eager
export class UiImage extends LitElement {
  static properties = {
    src: {},
    alt: {},
    ratio: {},
    fit: { reflect: true },
    shape: { reflect: true },
    overlay: { reflect: true },
    loading: {},
    _failed: { state: true },
  };

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .figure {
        margin: 0;
      }

      .frame {
        position: relative;
        overflow: hidden;
        background-color: var(--ui-muted); /* se ve mientras carga o si falla */
      }

      .image {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .failed .image {
        visibility: hidden;
      }

      :host([fit='contain']) .image {
        object-fit: contain;
      }

      /* Formas: recortes con clip-path (no usan border-radius) */
      :host([shape='circle']) .frame {
        clip-path: circle(closest-side);
      }

      :host([shape='diamond']) .frame {
        clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
      }

      :host([shape='hexagon']) .frame {
        clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%);
      }

      :host([shape='triangle']) .frame {
        clip-path: polygon(50% 0, 100% 100%, 0 100%);
      }

      .overlay {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        padding: var(--ui-space-lg);
        /* Sobre la imagen oscurecida el texto es claro en cualquier tema (también en los temas claros) */
        --ui-text: var(--ui-text-on-dark);
        --ui-text-muted: color-mix(in srgb, var(--ui-text-on-dark) 85%, transparent);
        --ui-text-subtle: color-mix(in srgb, var(--ui-text-on-dark) 85%, transparent);
        color: var(--ui-text);
      }

      :host([overlay='dark']) .overlay {
        align-items: center;
        justify-content: center;
        background-color: var(--ui-overlay);
        text-align: center;
      }

      :host([overlay='gradient']) .overlay {
        background-image: linear-gradient(to top, var(--ui-overlay-strong), transparent 70%);
      }

      .caption {
        margin-top: var(--ui-space-sm);
        color: var(--ui-text-subtle);
        font-size: var(--ui-font-size-sm);
      }
    `,
  ];

  constructor() {
    super();
    this.src = '';
    this.alt = ''; // vacío = imagen decorativa; si transmite información, describe su contenido
    this.fit = 'cover';
    this.shape = 'none';
    this.overlay = 'none';
    this.loading = 'lazy';
    this._failed = false;
  }

  willUpdate(changed) {
    if (changed.has('src')) this._failed = false;
  }

  #hasCaption() {
    return this.querySelector(':scope > [slot="caption"]') !== null;
  }

  render() {
    return html`
      <figure class="figure">
        <div
          class="frame ${this._failed ? 'failed' : ''}"
          part="frame"
          style=${styleMap({ aspectRatio: toAspectRatio(this.ratio) })}
        >
          <img
            class="image"
            part="image"
            src=${this.src}
            alt=${this.alt}
            loading=${this.loading}
            decoding="async"
            @error=${() => (this._failed = true)}
          />
          <div class="overlay" part="overlay"><slot></slot></div>
        </div>
        <figcaption class="caption" part="caption" ?hidden=${!this.#hasCaption()}>
          <slot name="caption" @slotchange=${() => this.requestUpdate()}></slot>
        </figcaption>
      </figure>
    `;
  }
}

customElements.define('ui-image', UiImage);
