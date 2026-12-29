// src/components/atoms/ui-display.js
import { LitElement, css } from 'lit';
import { html, literal } from 'lit/static-html.js';
import { baseStyles } from '../../styles/shared.js';
import { tagFor } from './heading-tags.js';

export const SIZES = ['small', 'medium', 'large', 'xlarge', '2xlarge'];

// Texto grande y llamativo con poco peso, para portadas y titulares (los uk-heading-* de UIKit).
// Los tamaños son responsivos (tokens --ui-display-*): crecen en los breakpoints m y l.
//
// <ui-display size="xlarge" level="1">Construye rápido</ui-display>
// size:  small | medium (por defecto) | large | xlarge | 2xlarge
// level: 1–6 para que sea un título (h1…h6); sin level es un párrafo decorativo
export class UiDisplay extends LitElement {
  static properties = {
    size: { reflect: true },
    level: { type: Number, reflect: true },
  };

  static styles = [
    baseStyles,
    css`
      :host {
        --_size: var(--ui-display-medium);

        display: block;
      }

      :host([size='small']) {
        --_size: var(--ui-display-small);
      }

      :host([size='large']) {
        --_size: var(--ui-display-large);
      }

      :host([size='xlarge']) {
        --_size: var(--ui-display-xlarge);
      }

      :host([size='2xlarge']) {
        --_size: var(--ui-display-2xlarge);
      }

      .display {
        margin: 0;
        color: var(--ui-text);
        font-size: var(--_size);
        font-weight: var(--ui-display-weight);
        line-height: var(--ui-display-line-height);
        letter-spacing: var(--ui-display-letter-spacing);
        overflow-wrap: break-word;
      }
    `,
  ];

  constructor() {
    super();
    this.size = 'medium';
  }

  // Con un level válido es un título semántico; si no, un párrafo
  get #tag() {
    return tagFor(this.level, literal`p`);
  }

  render() {
    const tag = this.#tag;
    return html`<${tag} class="display" part="display"><slot></slot></${tag}>`;
  }
}

customElements.define('ui-display', UiDisplay);
