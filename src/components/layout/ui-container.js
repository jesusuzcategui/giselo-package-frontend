// src/components/layout/ui-container.js
import { LitElement, html, css } from 'lit';

// Centra el contenido con un ancho máximo y márgenes laterales responsivos (como uk-container).
// <ui-container size="small">…</ui-container>
// size:  xsmall (750) | small (900) | default (1200) | large (1400) | xlarge (1600) | full (100%)
// flush: quita el padding lateral (de borde a borde)
export class UiContainer extends LitElement {
  static properties = {
    size: { reflect: true },
    flush: { type: Boolean, reflect: true },
  };

  static styles = css`
    :host {
      --_max-width: 1200px;

      display: block;
      box-sizing: border-box;
      width: 100%; /* ocupa su ancho máximo también dentro de un grid o flex */
      max-width: calc(var(--_max-width) + 2 * var(--ui-container-padding)); /* el máximo es para el contenido */
      margin-inline: auto;
      padding-inline: var(--ui-container-padding);
    }

    :host([size='xsmall']) {
      --_max-width: 750px;
    }

    :host([size='small']) {
      --_max-width: 900px;
    }

    :host([size='large']) {
      --_max-width: 1400px;
    }

    :host([size='xlarge']) {
      --_max-width: 1600px;
    }

    :host([flush]) {
      max-width: var(--_max-width);
      padding-inline: 0;
    }

    /* Va al final para ganar también a [flush] */
    :host([size='full']) {
      max-width: none;
    }

    :host([hidden]) {
      display: none;
    }
  `;

  constructor() {
    super();
    this.size = 'default';
    this.flush = false;
  }

  render() {
    return html`<slot></slot>`;
  }
}

// Protegido: si el módulo se evalúa dos veces (HMR, dos chunks), definirlo otra vez lanzaría
if (!customElements.get('ui-container')) customElements.define('ui-container', UiContainer);
