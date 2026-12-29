// src/components/atoms/ui-heading.js
import { LitElement, css } from 'lit';
import { html } from 'lit/static-html.js';
import { baseStyles } from '../../styles/shared.js';
import { TAGS, tagFor } from './heading-tags.js';

const DEFAULT_LEVEL = 2;

// Título semántico h1…h6 con la escala tipográfica del sistema.
// <ui-heading level="1">Título</ui-heading>
export class UiHeading extends LitElement {
  static properties = {
    level: { type: Number, reflect: true },
  };

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .heading {
        margin: 0;
        color: var(--ui-text);
        font-weight: var(--ui-heading-weight);
        line-height: var(--ui-heading-line-height);
      }

      h1 { font-size: var(--ui-h1); }
      h2 { font-size: var(--ui-h2); }
      h3 { font-size: var(--ui-h3); }
      h4 { font-size: var(--ui-h4); }
      h5 { font-size: var(--ui-h5); }
      h6 { font-size: var(--ui-h6); }
    `,
  ];

  constructor() {
    super();
    this.level = DEFAULT_LEVEL;
  }

  // Cualquier valor fuera de 1…6 (o no numérico) vuelve al nivel por defecto
  get #tag() {
    return tagFor(this.level, TAGS[DEFAULT_LEVEL - 1]);
  }

  render() {
    const tag = this.#tag;
    return html`<${tag} class="heading" part="heading"><slot></slot></${tag}>`;
  }
}

customElements.define('ui-heading', UiHeading);
