// src/components/organisms/ui-drawer.js
import { html, css, nothing } from 'lit';
import { baseStyles } from '../../styles/shared.js';
import { play } from '../../controllers/motion.js';
import { DialogBase, closeButtonStyles } from './dialog-base.js';

export { trueUnlessFalse } from './dialog-base.js';

// Panel lateral (el "offcanvas" de UIKit), construido sobre <dialog> nativo:
// queda por encima de todo (top layer), atrapa el foco y bloquea el resto de la página.
//
// <ui-drawer id="menu" label="Menú" mode="push" overlay>…contenido…</ui-drawer>
// document.getElementById('menu').show();
//
// mode:         slide (por defecto) | push | reveal | none
// flip:         aparece por la derecha
// overlay:      oscurece la página
// bg-close:     "false" para no cerrar al hacer clic fuera
// esc-close:    "false" para no cerrar con Escape
// close-button: "false" para no mostrar el botón de cerrar
// Ancho: --ui-drawer-width (270px; 350px desde 640px)
//
// API:     show() · hide() · toggle() → Promise<boolean> (false si un evento lo canceló) · propiedad `open`
// Eventos: ui-before-show (cancelable) · ui-shown · ui-before-hide (cancelable, detail.reason) · ui-hidden (detail.reason)
//          reason: 'api' | 'escape' | 'backdrop' | 'button'
export class UiDrawer extends DialogBase {
  static properties = {
    mode: { reflect: true },
    flip: { type: Boolean, reflect: true },
    overlay: { type: Boolean, reflect: true },
  };

  static styles = [
    baseStyles,
    closeButtonStyles,
    css`
      :host {
        /* Ancho por defecto; --ui-drawer-width (del tema o del autor) lo pisa */
        --_width: var(--ui-drawer-width, 270px);

        display: contents; /* el host no ocupa espacio en la página */
      }

      @media (min-width: 640px) {
        :host {
          --_width: var(--ui-drawer-width, 350px);
        }
      }

      .panel {
        position: fixed;
        inset: 0 auto 0 0;
        width: var(--_width);
        max-width: 100vw;
        height: 100dvh;
        max-height: none;
        margin: 0;
        padding: 0;
        overflow-y: auto;
        overscroll-behavior: contain;
        border: none;
        border-right: var(--ui-border-width) solid var(--ui-border);
        border-radius: var(--ui-radius);
        background-color: var(--ui-surface);
        color: var(--ui-text);
      }

      :host([flip]) .panel {
        inset: 0 0 0 auto;
        border-right: none;
        border-left: var(--ui-border-width) solid var(--ui-border);
      }

      .panel::backdrop {
        background-color: transparent;
      }

      :host([overlay]) .panel::backdrop {
        background-color: var(--ui-overlay, rgb(17 17 27 / 60%));
      }

      /* El propio <dialog> recibe el foco si no hay nada enfocable dentro: el anillo no se oculta */
      .panel:focus-visible {
        outline: var(--ui-focus-ring);
        outline-offset: -2px;
      }

      .body {
        padding: var(--ui-space-xl) var(--ui-space-lg);
      }

      .close {
        position: absolute;
        top: var(--ui-space-sm);
        right: var(--ui-space-sm);
      }
    `,
  ];

  constructor() {
    super();
    this.mode = 'slide';
    this.flip = false;
    this.overlay = false;
  }

  // Animaciones de cada modo. `direction` es 'in' (abrir) u 'out' (cerrar).
  playAnimations(direction) {
    if (this.mode === 'none') return [];

    const dialog = this.dialog;
    const side = this.flip ? 1 : -1; // -1: entra por la izquierda
    const width = dialog.getBoundingClientRect().width;
    const order = (from, to) => (direction === 'in' ? [from, to] : [to, from]);
    const animations = [];

    if (this.mode === 'reveal') {
      // El panel se "descubre" a la vez que la página se aparta
      const hidden = this.flip ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
      animations.push(play(dialog, order({ clipPath: hidden }, { clipPath: 'inset(0)' })));
    } else {
      animations.push(play(dialog, order({ transform: `translateX(${side * 100}%)` }, { transform: 'none' })));
    }

    if (this.mode === 'push' || this.mode === 'reveal') {
      // La página se aparta con un margen, no con transform: un <body> transformado pasa a ser el
      // bloque contenedor de todos los position: fixed de la página (y los rompería mientras está abierto)
      animations.push(
        play(document.body, order({ marginInlineStart: '0px' }, { marginInlineStart: `${-side * width}px` }), {
          id: 'ui-drawer-page',
        }),
      );
    }

    if (this.overlay) {
      animations.push(play(dialog, order({ opacity: 0 }, { opacity: 1 }), { pseudoElement: '::backdrop' }));
    }

    return animations;
  }

  render() {
    return html`
      <dialog
        class="panel"
        part="panel"
        aria-label=${this.label || nothing}
        @cancel=${this.handleCancel}
        @click=${this.handleClick}
        @close=${this.handleClose}
      >
        ${this.renderCloseButton()}
        <div class="body" part="body"><slot></slot></div>
      </dialog>
    `;
  }
}

customElements.define('ui-drawer', UiDrawer);
