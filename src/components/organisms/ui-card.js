// src/components/organisms/ui-card.js
import { LitElement, html, css } from 'lit';
import { baseStyles } from '../../styles/shared.js';

const SECTIONS = ['media', 'header', 'footer'];

// Tarjeta flat (sin sombra): se separa del fondo con borde y color.
//
// <ui-card variant="primary" size="small" hover>
//   <ui-image slot="media" src="…" ratio="16:9"></ui-image>
//   <ui-heading slot="header" level="3">Título</ui-heading>
//   Contenido del cuerpo
//   <div slot="footer">…acciones…</div>
// </ui-card>
//
// variant: default | primary | secondary
// size:    small | default | large (padding)
// hover:   resalta al pasar el ratón (para tarjetas clicables)
export class UiCard extends LitElement {
  static properties = {
    variant: { reflect: true },
    size: { reflect: true },
    hover: { type: Boolean, reflect: true },
  };

  static styles = [
    baseStyles,
    css`
      :host {
        --_padding: 30px;
        --_padding-y: 15px;

        display: flex;
        flex-direction: column;
        border: var(--ui-border-width) solid var(--ui-border);
        border-radius: var(--ui-radius);
        background-color: var(--ui-surface);
        color: var(--ui-text);
        transition:
          background-color var(--ui-transition),
          border-color var(--ui-transition);
      }

      :host([size='small']) {
        --_padding: 20px;
        --_padding-y: 10px;
      }

      :host([size='large']) {
        --_padding: 40px;
        --_padding-y: 20px;
      }

      /* Variantes de color: redefinen los tokens de texto y borde para todo lo que hay dentro */
      :host(:is([variant='primary'], [variant='secondary'])) {
        /* Sobre el color, el texto atenuado usa el mismo color sólido: con transparencia no llegaba a 4.5:1 en
           todos los temas (lo detectó Lighthouse en Dracula, Gruvbox, Nord y Tokyo Night) */
        --ui-text: var(--_on);
        --ui-text-muted: var(--_on);
        --ui-text-subtle: var(--_on);
        --ui-border: color-mix(in srgb, var(--_on) 20%, transparent);

        border-color: transparent;
        background-color: var(--_color);
      }

      :host([variant='primary']) {
        --_color: var(--ui-primary);
        --_on: var(--ui-on-primary);
        --_hover: var(--ui-primary-hover);
      }

      :host([variant='secondary']) {
        --_color: var(--ui-secondary);
        --_on: var(--ui-on-secondary);
        --_hover: var(--ui-secondary-hover);
      }

      /* Resalta al pasar el ratón y también cuando el foco está dentro (tarjetas con enlaces o botones) */
      :host([hover]:is(:hover, :focus-within)) {
        background-color: var(--ui-muted);
      }

      :host([hover]:is([variant='primary'], [variant='secondary']):is(:hover, :focus-within)) {
        background-color: var(--_hover);
      }

      .media ::slotted(*) {
        display: block;
        width: 100%;
      }

      .header,
      .footer {
        padding: var(--_padding-y) var(--_padding);
      }

      .header {
        border-bottom: var(--ui-border-width) solid var(--ui-border);
      }

      .footer {
        margin-top: auto; /* el footer queda abajo aunque las tarjetas de una fila tengan distinto alto */
        border-top: var(--ui-border-width) solid var(--ui-border);
      }

      .body {
        padding: var(--_padding);
      }
    `,
  ];

  constructor() {
    super();
    this.variant = 'default';
    this.size = 'default';
    this.hover = false;
  }

  // Una sección solo se muestra si tiene contenido
  #has(slot) {
    return this.querySelector(`:scope > [slot="${slot}"]`) !== null;
  }

  render() {
    const [media, header, footer] = SECTIONS.map((slot) => this.#has(slot));
    const refresh = () => this.requestUpdate();

    return html`
      <div class="media" part="media" ?hidden=${!media}><slot name="media" @slotchange=${refresh}></slot></div>
      <div class="header" part="header" ?hidden=${!header}><slot name="header" @slotchange=${refresh}></slot></div>
      <div class="body" part="body"><slot></slot></div>
      <div class="footer" part="footer" ?hidden=${!footer}><slot name="footer" @slotchange=${refresh}></slot></div>
    `;
  }
}

customElements.define('ui-card', UiCard);
