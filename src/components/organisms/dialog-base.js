// src/components/organisms/dialog-base.js
// Base común de ui-drawer y ui-modal, sobre <dialog> nativo con showModal():
// top layer (por encima de todo), foco atrapado, resto de la página inerte, Escape y clic fuera.
//
// API:     show() · hide(reason?) · toggle() → Promise<boolean> (false si un evento lo canceló o no se pudo abrir) · propiedad `open`
// Eventos: ui-before-show (cancelable) · ui-shown · ui-before-hide (cancelable, detail.reason) · ui-hidden (detail.reason)
//          reason: 'api' | 'escape' | 'backdrop' | 'button' | 'native' | 'disconnect' (o el que se pase a hide;
//          con un <form method="dialog">, el valor que devuelve el diálogo)
//
// Las subclases renderizan un <dialog> con los manejadores handleCancel/handleClick/handleClose
// y definen sus animaciones en playAnimations('in' | 'out').
import { LitElement, html, css, nothing } from 'lit';
import { X } from '../../icons/lucide.js';
import { finished, lockScroll, unlockScroll, deepActiveElement } from '../../controllers/motion.js';
import { installToggleTriggers } from '../../controllers/toggle.js';
import '../atoms/ui-icon.js';

// Los botones con data-ui-toggle="id" abren y cierran modales y drawers
installToggleTriggers();

// Atributo booleano que es `true` por defecto: se desactiva con valor "false" (como en UIKit)
export const trueUnlessFalse = {
  fromAttribute: (value) => value !== 'false',
  toAttribute: (value) => (value ? null : 'false'),
};

export const closeButtonStyles = css`
  :host {
    --_close-size: 40px;
  }

  .close {
    display: grid;
    place-items: center;
    width: var(--_close-size);
    height: var(--_close-size);
    padding: 0;
    border: none;
    border-radius: var(--ui-radius);
    background: none;
    color: var(--ui-text-muted);
    cursor: pointer;
  }

  .close:hover {
    color: var(--ui-text);
  }

  .close:focus-visible {
    outline: var(--ui-focus-ring);
    outline-offset: -2px;
  }
`;

// Mientras haya algún modal/drawer abierto, <html data-ui-modal-open>. Lo usa ui-carousel para un
// rodeo de un bug de Chromium: sus ::scroll-marker reciben el foco aunque estén fuera del modal (inertes).
export const MODAL_OPEN_ATTRIBUTE = 'data-ui-modal-open';
let openDialogs = 0;

function trackOpenDialogs(delta) {
  openDialogs = Math.max(openDialogs + delta, 0);
  document.documentElement.toggleAttribute(MODAL_OPEN_ATTRIBUTE, openDialogs > 0);
}

export class DialogBase extends LitElement {
  static properties = {
    open: { type: Boolean, reflect: true },
    bgClose: { attribute: 'bg-close', converter: trueUnlessFalse },
    escClose: { attribute: 'esc-close', converter: trueUnlessFalse },
    closeButton: { attribute: 'close-button', converter: trueUnlessFalse },
    label: {},
  };

  #isOpen = false;
  #queue = Promise.resolve(); // show/hide se ejecutan en orden, nunca a la vez
  #animations = [];
  #opener = null;
  #closingReason = null; // motivo del hide() en curso
  #closedByUs = false; // el próximo evento `close` del <dialog> es de un close() que hemos pedido nosotros

  constructor() {
    super();
    this.open = false;
    this.bgClose = true;
    this.escClose = true;
    this.closeButton = true;
    this.label = '';
  }

  get dialog() {
    return this.renderRoot.querySelector('dialog');
  }

  show() {
    return this.#enqueue(() => this.#show());
  }

  hide(reason = 'api') {
    return this.#enqueue(() => this.#hide(reason));
  }

  toggle() {
    return this.#enqueue(() => (this.#isOpen ? this.#hide('api') : this.#show()));
  }

  // El atributo/propiedad `open` también abre y cierra
  updated(changed) {
    if (!changed.has('open') || this.open === this.#isOpen) return;
    if (this.open) this.show();
    else this.hide();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    // Quitarlo del DOM mientras está abierto lo cierra: se limpia y se avisa a quien lo abrió
    if (this.#cleanup()) this.#emit('ui-hidden', { reason: 'disconnect' });
  }

  // ---------- Para las subclases ----------

  // Animaciones de entrada ('in') o salida ('out'): array de Animation (o null)
  playAnimations() {
    return [];
  }

  // Tras abrirse (p. ej. para enfocar un elemento concreto)
  afterShow() {}

  // ¿El clic fue en el fondo? Por defecto: llegó al <dialog> fuera de su rectángulo
  isBackdropClick(event) {
    if (event.target !== this.dialog) return false;
    const { left, right, top, bottom } = this.dialog.getBoundingClientRect();
    return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
  }

  renderCloseButton() {
    if (!this.closeButton) return nothing;
    return html`
      <button class="close" part="close" aria-label="Cerrar" @click=${() => this.hide('button')}>
        <ui-icon .icon=${X}></ui-icon>
      </button>
    `;
  }

  handleCancel = (event) => {
    event.preventDefault(); // Escape: cerramos nosotros, con animación
    if (this.escClose) this.hide('escape');
  };

  handleClick = (event) => {
    if (this.bgClose && this.isBackdropClick(event)) this.hide('backdrop');
  };

  // El <dialog> se ha cerrado. Si el close() lo pedimos nosotros, ya está gestionado; si lo ha cerrado
  // otro (p. ej. un <form method="dialog">), se sincroniza el estado.
  handleClose = () => {
    if (this.#closedByUs) {
      this.#closedByUs = false;
      return;
    }
    if (!this.#isOpen) return;

    // El motivo: el del hide() en curso o, si no, el valor que devuelve el diálogo
    const reason = this.#closingReason ?? (this.dialog?.returnValue || 'native');
    if (this.#cleanup()) this.#emit('ui-hidden', { reason });
  };

  // ---------- Internos ----------

  #enqueue(task) {
    // Un fallo inesperado no debe dejar la promesa rechazada (show/hide siempre resuelven true o false)
    const run = this.#queue.then(task).catch((error) => {
      console.error(error);
      return false;
    });
    this.#queue = run;
    return run;
  }

  #emit(type, detail = {}, cancelable = false) {
    return this.dispatchEvent(new CustomEvent(type, { detail, cancelable, bubbles: true, composed: true }));
  }

  async #show() {
    if (this.#isOpen) return true;
    if (!this.#emit('ui-before-show', {}, true)) {
      this.open = false;
      return false;
    }

    this.#opener = deepActiveElement();
    await this.updateComplete;
    // Entre el evento y aquí pueden pasar cosas: que lo quiten del DOM o que ya esté abierto
    if (!this.isConnected || this.#isOpen) return false;

    const dialog = this.dialog;
    try {
      dialog.returnValue = ''; // el de un cierre anterior no debe parecer el motivo de este
      dialog.showModal();
    } catch {
      this.#opener = null;
      return false; // p. ej. el <dialog> ya estaba abierto de otra forma
    }

    // El estado se fija cuando el navegador ya ha abierto el diálogo
    this.#isOpen = true;
    this.open = true;
    lockScroll();
    trackOpenDialogs(1);
    this.afterShow();
    this.#animations = this.playAnimations('in');
    await finished(...this.#animations);
    if (!this.#isOpen) return false; // se cerró mientras animaba (cierre ajeno o desconexión)

    this.#emit('ui-shown');
    return true;
  }

  async #hide(reason) {
    if (!this.#isOpen) return true;
    if (!this.#emit('ui-before-hide', { reason }, true)) {
      this.open = true;
      return false;
    }

    // Mientras dura la salida, un cierre ajeno se atribuye a este hide()
    this.#closingReason = reason;
    try {
      this.#animations.forEach((animation) => animation?.cancel());
      this.#animations = this.playAnimations('out');
      await finished(...this.#animations);
    } finally {
      this.#closingReason = null;
    }

    // Si mientras animaba lo cerró otro o lo quitaron del DOM, ya se limpió y se emitió ui-hidden
    if (this.#cleanup()) this.#emit('ui-hidden', { reason });
    return true;
  }

  // Cierra el <dialog>, quita animaciones y bloqueo y devuelve el foco a quien lo abrió.
  // Es idempotente: si no estaba abierto, no libera un bloqueo de scroll que no es suyo.
  // Devuelve si ha limpiado algo.
  #cleanup() {
    if (!this.#isOpen) return false;
    this.#isOpen = false;
    this.open = false;

    const dialog = this.dialog;
    if (dialog?.open) {
      this.#closedByUs = true; // su evento `close` llega después: no es un cierre ajeno
      dialog.close();
    }

    for (const animation of this.#animations) animation?.cancel();
    this.#animations = [];
    unlockScroll();
    trackOpenDialogs(-1);
    this.#opener?.focus?.();
    this.#opener = null;
    return true;
  }
}
