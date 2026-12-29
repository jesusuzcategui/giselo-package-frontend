// src/components/organisms/ui-modal.js
import { html, css, nothing } from 'lit';
import { baseStyles } from '../../styles/shared.js';
import { play } from '../../controllers/motion.js';
import { DialogBase, closeButtonStyles } from './dialog-base.js';

export const SIZES = ['default', 'large', 'full'];
const SECTIONS = ['header', 'footer'];

// Ventana modal (como uk-modal), sobre <dialog> nativo: top layer, foco atrapado y página inerte.
//
// <ui-modal id="aviso" size="large">
//   <ui-heading slot="header" level="2">Título</ui-heading>
//   Contenido
//   <div slot="footer"><ui-button data-ui-toggle="aviso">Cerrar</ui-button></div>
// </ui-modal>
//
// Abrir: con cualquier botón o enlace con data-ui-toggle="aviso" (src/controllers/toggle.js),
//        con la API (document.getElementById('aviso').show()) o sin HTML con openModal/confirm/alert.
//
// size:         default (600px) | large (1200px) | full (pantalla completa)
// alert:        rol "alertdialog" (para confirmaciones y avisos que exigen respuesta)
// bg-close / esc-close / close-button: "false" para desactivarlos
// El título (slot="header") da nombre al diálogo; si no hay, usa `label`.
// Un elemento con `autofocus` dentro recibe el foco al abrir (si no, el primero enfocable).
//
// API y eventos: los de DialogBase (show/hide/toggle, ui-before-show, ui-shown, ui-before-hide, ui-hidden)
export class UiModal extends DialogBase {
  static properties = {
    size: { reflect: true },
    alert: { type: Boolean, reflect: true },
  };

  static styles = [
    baseStyles,
    closeButtonStyles,
    css`
      :host {
        --_width: 600px;
        --_gutter: var(--ui-container-padding);

        display: contents; /* el host no ocupa espacio en la página */
      }

      :host([size='large']) {
        --_width: 1200px;
      }

      .panel {
        display: flex;
        flex-direction: column;
        width: min(var(--_width), calc(100vw - 2 * var(--_gutter)));
        max-width: none;
        max-height: calc(100dvh - 2 * var(--_gutter));
        margin: auto;
        padding: 0;
        overflow: hidden;
        border: var(--ui-border-width) solid var(--ui-border);
        border-radius: var(--ui-radius);
        background-color: var(--ui-surface);
        color: var(--ui-text);
      }

      .panel:not([open]) {
        display: none;
      }

      :host([size='full']) .panel {
        width: 100vw;
        height: 100dvh;
        max-height: none;
        border: none;
      }

      .panel::backdrop {
        background-color: var(--ui-overlay, rgb(17 17 27 / 60%));
      }

      /* El propio <dialog> recibe el foco si no hay nada enfocable dentro: el anillo no se oculta */
      .panel:focus-visible {
        outline: var(--ui-focus-ring);
        outline-offset: -2px;
      }

      .header,
      .footer {
        flex: none;
        padding: var(--ui-space-md) var(--ui-space-lg);
      }

      .header {
        display: flex;
        align-items: center;
        gap: var(--ui-space-md);
        border-bottom: var(--ui-border-width) solid var(--ui-border);
      }

      .title {
        flex: 1;
        min-width: 0;
      }

      .body {
        flex: 1;
        min-height: 0;
        padding: var(--ui-space-lg);
        overflow-y: auto; /* si el contenido es largo, se desplaza el cuerpo y no la página */
        overscroll-behavior: contain;
      }

      .footer {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: var(--ui-space-sm);
        border-top: var(--ui-border-width) solid var(--ui-border);
      }

      /* Sin cabecera, el botón de cerrar flota en la esquina: el cuerpo le reserva sitio debajo */
      .floating-close {
        position: absolute;
        top: var(--ui-space-sm);
        right: var(--ui-space-sm);
      }

      .floating-close + .body {
        padding-top: calc(var(--ui-space-sm) + var(--_close-size, 40px));
      }
    `,
  ];

  constructor() {
    super();
    this.size = 'default';
    this.alert = false;
  }

  #has(slot) {
    return this.querySelector(`:scope > [slot="${slot}"]`) !== null;
  }

  // Entra con un fundido y un pequeño desplazamiento (pantalla completa: solo fundido)
  playAnimations(direction) {
    const order = (from, to) => (direction === 'in' ? [from, to] : [to, from]);
    const moves = this.size !== 'full';
    return [
      play(
        this.dialog,
        order({ opacity: 0, transform: moves ? 'translateY(-20px)' : 'none' }, { opacity: 1, transform: 'none' }),
      ),
      play(this.dialog, order({ opacity: 0 }, { opacity: 1 }), { pseudoElement: '::backdrop' }),
    ];
  }

  // Un elemento con autofocus dentro del contenido recibe el foco al abrir
  afterShow() {
    this.querySelector('[autofocus]')?.focus();
  }

  render() {
    const [header, footer] = SECTIONS.map((slot) => this.#has(slot));
    const refresh = () => this.requestUpdate();

    return html`
      <dialog
        class="panel"
        part="panel"
        role=${this.alert ? 'alertdialog' : nothing}
        aria-labelledby=${header ? 'title' : nothing}
        aria-label=${!header && this.label ? this.label : nothing}
        @cancel=${this.handleCancel}
        @click=${this.handleClick}
        @close=${this.handleClose}
      >
        <div class="header" part="header" ?hidden=${!header}>
          <div id="title" class="title"><slot name="header" @slotchange=${refresh}></slot></div>
          ${header ? this.renderCloseButton() : nothing}
        </div>
        ${header || !this.closeButton ? nothing : html`<div class="floating-close">${this.renderCloseButton()}</div>`}
        <div class="body" part="body"><slot></slot></div>
        <div class="footer" part="footer" ?hidden=${!footer}><slot name="footer" @slotchange=${refresh}></slot></div>
      </dialog>
    `;
  }
}

customElements.define('ui-modal', UiModal);
