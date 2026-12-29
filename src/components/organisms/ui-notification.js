// src/components/organisms/ui-notification.js
import { LitElement, html, css, nothing } from 'lit';
import { baseStyles } from '../../styles/shared.js';
import { X } from '../../icons/lucide.js';
import { play, finished } from '../../controllers/motion.js';
import '../atoms/ui-icon.js';

export const POSITIONS = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'];
export const STATUSES = ['default', 'primary', 'success', 'warning', 'danger'];
export const DEFAULTS = { status: 'default', position: 'top-center', timeout: 5000, group: '', closable: true };

const trueUnlessFalse = {
  fromAttribute: (value) => value !== 'false',
  toAttribute: (value) => (value ? null : 'false'),
};

// Una notificación (toast). Normalmente se crea con notify(); también puede usarse directamente.
//
// API:     close(reason?) → Promise · closed: Promise<reason> (se resuelve al desaparecer)
// Eventos: ui-shown · ui-before-hide (cancelable, detail.reason) · ui-hidden (detail.reason)
//          reason: 'timeout' | 'button' | 'escape' | 'api'
// timeout: ms hasta cerrarse sola (0 = no se cierra sola). Se pausa con el ratón encima o con el foco dentro.
export class UiNotification extends LitElement {
  static properties = {
    status: { reflect: true },
    timeout: { type: Number },
    closable: { converter: trueUnlessFalse },
    group: { reflect: true },
    paused: { type: Boolean, reflect: true },
  };

  static styles = [
    baseStyles,
    css`
      :host {
        --_color: var(--ui-text-subtle);

        display: block;
        margin-bottom: var(--ui-space-sm);
        pointer-events: auto;
      }

      :host([status='primary']) {
        --_color: var(--ui-primary-text);
      }

      :host([status='success']) {
        --_color: var(--ui-success);
      }

      :host([status='warning']) {
        --_color: var(--ui-warning);
      }

      :host([status='danger']) {
        --_color: var(--ui-danger);
      }

      .toast {
        position: relative;
        display: flex;
        align-items: flex-start;
        gap: var(--ui-space-sm);
        overflow: hidden;
        padding: var(--ui-space-md);
        border: var(--ui-border-width) solid var(--ui-border);
        border-left: 3px solid var(--_color);
        border-radius: var(--ui-radius);
        background-color: var(--ui-surface);
        color: var(--ui-text);
      }

      .message {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
      }

      :host(:not([status='default'])) .message {
        color: var(--_color);
      }

      .close {
        display: grid;
        flex: none;
        place-items: center;
        width: 24px;
        height: 24px;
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
        outline-offset: 2px;
      }

      /* Tiempo restante (solo visual: el temporizador real es JS) */
      .progress {
        position: absolute;
        bottom: 0;
        left: 0;
        width: 100%;
        height: 2px;
        background-color: var(--_color);
        transform-origin: left;
        animation: countdown var(--_duration) linear forwards;
      }

      :host([paused]) .progress {
        animation-play-state: paused;
      }

      @keyframes countdown {
        to {
          transform: scaleX(0);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .progress {
          visibility: hidden;
        }
      }
    `,
  ];

  #timer = null;
  #remaining = 0;
  #startedAt = 0;
  #closing = null;
  #countdown = true; // el cierre automático sigue activo (se apaga al cerrar o si se cancela un timeout)
  #hovered = false;
  #focused = false;
  #resolveClosed;

  // Se resuelve con el motivo cuando la notificación ya desapareció
  closed = new Promise((resolve) => {
    this.#resolveClosed = resolve;
  });

  constructor() {
    super();
    Object.assign(this, { status: DEFAULTS.status, timeout: DEFAULTS.timeout, closable: true, group: '', paused: false });

    // Se pausa con el ratón encima o con el foco dentro, y sigue pausada hasta que no quede ninguno de los dos
    this.addEventListener('pointerenter', () => this.#setHovered(true));
    this.addEventListener('pointerleave', () => this.#setHovered(false));
    this.addEventListener('focusin', () => this.#setFocused(true));
    this.addEventListener('focusout', (event) => {
      if (!this.contains(event.relatedTarget) && !this.renderRoot.contains(event.relatedTarget)) this.#setFocused(false);
    });
    this.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') this.close('escape');
    });
  }

  connectedCallback() {
    super.connectedCallback();
    this.#remaining = this.timeout;
    // La entrada no se espera: un fallo al aparecer no debe quedar como promesa rechazada
    this.#appear().catch((error) => console.error(error));
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this.#timer);
    this.#timer = null;
  }

  close(reason = 'api') {
    if (this.#closing) return this.#closing;
    if (!this.#emit('ui-before-hide', { reason }, true)) {
      // Si cancelan el cierre automático, no se reintenta (el temporizador ya se consumió)
      if (reason === 'timeout') this.#countdown = false;
      return Promise.resolve(false);
    }

    this.#countdown = false;
    clearTimeout(this.#timer);
    this.#timer = null;
    this.#closing = this.#disappear(reason);
    return this.#closing;
  }

  async #appear() {
    await this.updateComplete;
    const fromBelow = this.parentElement?.getAttribute?.('position')?.startsWith('bottom');
    await finished(
      play(this, [
        { opacity: 0, transform: `translateY(${fromBelow ? 12 : -12}px)` },
        { opacity: 1, transform: 'none' },
      ]),
    );
    this.#emit('ui-shown');
    this.#startTimer();
  }

  async #disappear(reason) {
    // Se desvanece y colapsa su alto (y su separación), para que las demás se recoloquen sin saltos
    const { height } = this.getBoundingClientRect();
    const { marginTop, marginBottom } = getComputedStyle(this);
    this.style.overflow = 'hidden';
    await finished(
      play(this, [
        { opacity: 1, height: `${height}px`, marginTop, marginBottom },
        { opacity: 0, height: '0px', marginTop: '0px', marginBottom: '0px' },
      ]),
    );

    // Se avisa antes de quitarla: un elemento ya desconectado no propaga eventos hasta document
    this.#emit('ui-hidden', { reason });
    this.remove();
    this.#resolveClosed(reason);
    return true;
  }

  #startTimer() {
    if (this.#timer !== null) return; // ya hay uno en marcha (no se pisa)
    if (!this.#countdown || !(this.timeout > 0) || this.paused || this.#closing) return;
    this.#startedAt = Date.now();
    this.#timer = setTimeout(() => {
      this.#timer = null;
      this.close('timeout');
    }, this.#remaining);
  }

  #setHovered(hovered) {
    this.#hovered = hovered;
    this.#syncPause();
  }

  #setFocused(focused) {
    this.#focused = focused;
    this.#syncPause();
  }

  // Pausada mientras el ratón esté encima o el foco dentro; se reanuda cuando no queda ninguno
  #syncPause() {
    if (this.#hovered || this.#focused) this.#pause();
    else this.#resume();
  }

  #pause() {
    if (this.paused) return;
    this.paused = true;
    if (this.#timer === null) return;
    clearTimeout(this.#timer);
    this.#timer = null;
    this.#remaining = Math.max(this.#remaining - (Date.now() - this.#startedAt), 0);
  }

  #resume() {
    if (!this.paused) return;
    this.paused = false;
    this.#startTimer();
  }

  #emit(type, detail = {}, cancelable = false) {
    return this.dispatchEvent(new CustomEvent(type, { detail, cancelable, bubbles: true, composed: true }));
  }

  render() {
    const urgent = this.status === 'warning' || this.status === 'danger';

    return html`
      <div class="toast" part="toast" role=${urgent ? 'alert' : 'status'}>
        <div class="message" part="message"><slot></slot></div>
        ${this.closable
          ? html`<button class="close" part="close" aria-label="Cerrar notificación" @click=${() => this.close('button')}>
              <ui-icon .icon=${X} size="16"></ui-icon>
            </button>`
          : nothing}
        ${this.timeout > 0
          ? html`<div class="progress" part="progress" style="--_duration: ${this.timeout}ms" aria-hidden="true"></div>`
          : nothing}
      </div>
    `;
  }
}

// Contenedor de las notificaciones de una posición. Usa popover="manual" para quedar
// en el top layer (por encima de todo, incluso de un drawer abierto).
export class UiNotificationStack extends LitElement {
  static properties = {
    position: { reflect: true },
  };

  static styles = css`
    :host {
      position: fixed;
      inset: auto;
      z-index: 1040;
      width: min(350px, calc(100vw - 20px));
      margin: 0;
      padding: 0;
      overflow: visible;
      border: none;
      background: transparent;
      color: inherit;
      pointer-events: none; /* solo las notificaciones reciben clics */
    }

    :host([position^='top']) {
      top: 10px;
    }

    :host([position^='bottom']) {
      bottom: 10px;
    }

    :host([position$='left']) {
      left: 10px;
    }

    :host([position$='right']) {
      right: 10px;
    }

    :host([position$='center']) {
      left: 50%;
      translate: -50% 0;
    }

    /* Abajo, la separación va por encima de cada notificación: la más nueva queda pegada al borde */
    :host([position^='bottom']) ::slotted(*) {
      margin-top: var(--ui-space-sm);
      margin-bottom: 0;
    }
  `;

  constructor() {
    super();
    this.position = DEFAULTS.position;
  }

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute('popover', 'manual');
  }

  // Las de arriba entran por arriba; las de abajo, por abajo (la más nueva junto al borde)
  add(notification) {
    if (this.position?.startsWith('top')) this.prepend(notification);
    else this.append(notification);
    this.#bringToFront();
  }

  // Vuelve a abrir el popover para que quede encima de lo último que se abrió (p. ej. un drawer)
  #bringToFront() {
    if (!this.showPopover) return; // sin popover: queda con z-index alto
    try {
      if (this.matches(':popover-open')) this.hidePopover();
      this.showPopover();
    } catch {
      // navegador sin :popover-open: se queda como está
    }
  }

  render() {
    return html`<slot @slotchange=${this.#onSlotChange}></slot>`;
  }

  #onSlotChange() {
    if (this.children.length === 0) this.remove();
  }
}

customElements.define('ui-notification', UiNotification);
customElements.define('ui-notification-stack', UiNotificationStack);

function stackFor(position) {
  const existing = document.querySelector(`ui-notification-stack[position="${position}"]`);
  if (existing) return existing;

  const stack = document.createElement('ui-notification-stack');
  stack.position = position;
  stack.setAttribute('position', position);
  document.body.append(stack);
  return stack;
}

// Lanza una notificación y devuelve el elemento, que sirve de control:
//   const n = notify({ message: 'Guardado', status: 'success' });
//   n.close();                       // cerrarla
//   n.closed.then((reason) => …);    // saber cuándo y por qué desapareció
//   n.addEventListener('ui-hidden', …)
// notify('Texto') es un atajo para notify({ message: 'Texto' }).
export function notify(options) {
  const config = { ...DEFAULTS, ...(typeof options === 'string' ? { message: options } : options) };
  const position = POSITIONS.includes(config.position) ? config.position : DEFAULTS.position;
  const status = STATUSES.includes(config.status) ? config.status : DEFAULTS.status;

  const notification = document.createElement('ui-notification');
  Object.assign(notification, { status, timeout: config.timeout, closable: config.closable, group: config.group });
  notification.textContent = String(config.message ?? ''); // texto, nunca HTML: sin riesgo de inyección

  stackFor(position).add(notification);
  return notification;
}

// Cierra todas las notificaciones, o solo las de un grupo. Se resuelve cuando ya desaparecieron.
export function closeAll(group) {
  const all = [...document.querySelectorAll('ui-notification-stack > ui-notification')];
  const targets = group === undefined ? all : all.filter((notification) => notification.group === group);
  return Promise.all(targets.map((notification) => notification.close('api')));
}
