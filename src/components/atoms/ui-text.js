// src/components/atoms/ui-text.js
import { LitElement, html, css } from 'lit';
import { baseStyles } from '../../styles/shared.js';

// Párrafo con variantes tipográficas (inspiradas en UIKit).
// <ui-text variant="lead">Introducción</ui-text>
// Variantes: default | lead | meta | small | muted
export class UiText extends LitElement {
  static properties = {
    variant: { reflect: true },
  };

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .text {
        margin: 0;
        color: var(--ui-text);
        font-size: var(--ui-font-size);
        line-height: var(--ui-line-height);
      }

      :host([variant='lead']) .text {
        font-size: var(--ui-font-size-xl);
        line-height: var(--ui-heading-line-height);
      }

      :host([variant='meta']) .text {
        color: var(--ui-text-subtle);
        font-size: var(--ui-font-size-sm);
      }

      :host([variant='small']) .text {
        font-size: var(--ui-font-size-sm);
      }

      :host([variant='muted']) .text {
        color: var(--ui-text-muted);
      }
    `,
  ];

  constructor() {
    super();
    this.variant = 'default';
  }

  render() {
    return html`<p class="text" part="text"><slot></slot></p>`;
  }
}

customElements.define('ui-text', UiText);
