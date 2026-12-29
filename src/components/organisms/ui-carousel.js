// src/components/organisms/ui-carousel.js
import { LitElement, html, css, unsafeCSS, nothing } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { baseStyles } from '../../styles/shared.js';
import { responsiveCss } from '../../styles/breakpoints.js';
import { DragScroll } from '../../controllers/drag-scroll.js';
import { scrollStops, nearestStop } from '../../controllers/scroll-stops.js';

export const MAX_PER_VIEW = 6;

// Lo que avanza una flecha, como fracción del ancho visible: igual que ::scroll-button en Chromium
export const PAGE_FRACTION = 0.85;

// ¿El navegador hace carruseles solo con CSS? (::scroll-button / ::scroll-marker, Chromium 135+)
function supportsNativeCarousel() {
  try {
    return CSS.supports('selector(::scroll-button(*))');
  } catch {
    return false;
  }
}

const perViewRules = responsiveCss((attr) =>
  Array.from({ length: MAX_PER_VIEW }, (_, i) => `:host([per-view${attr}='${i + 1}']) { --_per-view: ${i + 1}; }`).join(
    '\n',
  ),
);

// Puntos nativos: uno por posición alcanzable, no por elemento. Con N visibles, los últimos N-1
// elementos no pueden quedar al inicio, así que su punto se oculta (6 elementos, 3 visibles = 4 puntos).
// Si hay menos elementos que visibles (no hay scroll), queda solo el punto del primero.
// Dentro de cada breakpoint, "mostrar" va después de "ocultar" (misma especificidad) para que el
// primer elemento se vea siempre; y la de un breakpoint mayor pisa a la de uno menor.
const markerRules = responsiveCss((attr) =>
  Array.from({ length: MAX_PER_VIEW }, (_, i) => {
    const n = i + 1;
    const host = `:host([per-view${attr}='${n}'])`;
    const hideLast = n > 1 ? `${host} ::slotted(:nth-last-child(-n + ${n - 1}))::scroll-marker { display: none; }` : '';
    const show = `${host} ::slotted(:is(:nth-last-child(n), :first-child))::scroll-marker { display: block; }`;
    return [hideLast, show].filter(Boolean).join('\n');
  }).join('\n'),
);

// Aspecto compartido por las flechas y los puntos nativos (CSS) y los del respaldo (JS)
const arrowLook = unsafeCSS(`
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: var(--ui-border-width) solid var(--ui-border);
  border-radius: var(--ui-radius);
  background-color: var(--ui-surface);
  color: var(--ui-text);
  font: inherit;
  font-size: 1.75rem;
  line-height: 1;
  cursor: pointer;
  transition: background-color var(--ui-transition), opacity var(--ui-transition);
`);

const dotLook = unsafeCSS(`
  width: 10px;
  height: 10px;
  padding: 0;
  border: none;
  border-radius: var(--ui-radius);
  background-color: var(--ui-border);
  cursor: pointer;
  transition: background-color var(--ui-transition);
`);

// Carrusel / slideshow construido con CSS (scroll-snap). En navegadores con carrusel nativo
// (Chromium) las flechas y los puntos son pseudo-elementos CSS; en el resto, un respaldo
// mínimo dibuja los mismos controles. Táctil y trackpad: nativos. Arrastre con ratón: DragScroll.
//
// <ui-carousel per-view="1" per-view-m="2" per-view-l="3" label="Destacados">…elementos…</ui-carousel>
// <ui-carousel per-view="1" peek label="Noticias">…</ui-carousel>
//
// per-view:   elementos visibles, 1–6 (también per-view-s / -m / -l / -xl)
// peek:       deja ver parte del siguiente elemento
// navigation: both (por defecto) | arrows | dots | none
// gap:        small | medium (por defecto) | large
export class UiCarousel extends LitElement {
  // Detectado una vez; los tests pueden cambiarlo para probar cada modo
  static native = supportsNativeCarousel();

  static properties = {
    label: {},
    navigation: { reflect: true },
    gap: { reflect: true },
    peek: { type: Boolean, reflect: true },
    _stops: { state: true },
    _active: { state: true },
    _atStart: { state: true },
    _atEnd: { state: true },
  };

  static styles = [
    baseStyles,
    css`
      :host {
        --_per-view: 1;
        --_gap: var(--ui-gutter);
        --_peek-space: 0px;

        display: block;
      }

      :host([gap='small']) {
        --_gap: var(--ui-gutter-sm);
      }

      :host([gap='large']) {
        --_gap: var(--ui-gutter-lg);
      }

      :host([peek]) {
        --_peek-space: calc(var(--_gap) + 12%);
      }

      ${unsafeCSS(perViewRules)}

      .viewport {
        position: relative;
      }

      .track {
        display: grid;
        grid-auto-columns: calc(
          (100% - (var(--_per-view) - 1) * var(--_gap) - var(--_peek-space)) / var(--_per-view)
        );
        grid-auto-flow: column;
        gap: var(--_gap);
        overflow-x: auto;
        overscroll-behavior-x: contain;
        scroll-behavior: smooth;
        scroll-snap-type: x mandatory;
        scrollbar-width: none;
        anchor-name: --ui-carousel-track;
      }

      .track::-webkit-scrollbar {
        display: none;
      }

      .track:focus-visible {
        outline: var(--ui-focus-ring);
        outline-offset: 2px;
      }

      ::slotted(*) {
        min-width: 0;
        scroll-snap-align: start;
      }

      /* Arrastre con ratón (DragScroll): el táctil lo hace el navegador */
      @media (pointer: fine) {
        .track {
          cursor: grab;
        }
      }

      .track.dragging {
        cursor: grabbing;
        scroll-behavior: auto;
        scroll-snap-type: none;
        user-select: none;
      }

      @media (prefers-reduced-motion: reduce) {
        .track {
          scroll-behavior: auto;
        }
      }

      /* ---------- Respaldo (JS): botones y puntos reales ---------- */
      .arrow {
        ${arrowLook}
        position: absolute;
        top: 50%;
        translate: 0 -50%;
      }

      .arrow.prev {
        left: var(--ui-space-sm);
      }

      .arrow.next {
        right: var(--ui-space-sm);
      }

      .arrow:hover:not(:disabled) {
        background-color: var(--ui-muted);
      }

      .arrow:disabled {
        opacity: 0.4;
        cursor: default;
      }

      .arrow:focus-visible,
      .dot:focus-visible {
        outline: var(--ui-focus-ring);
        outline-offset: 2px;
      }

      .dots {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: var(--ui-space-sm);
        margin-top: var(--ui-space-md);
      }

      .dot {
        ${dotLook}
      }

      .dot.active {
        background-color: var(--ui-primary-text);
      }

      /* ---------- Nativo (solo CSS): ::scroll-button y ::scroll-marker ---------- */
      @supports selector(::scroll-button(*)) {
        .track {
          scroll-marker-group: after;
        }

        /* Solo izquierda y derecha: (*) también generaría los de arriba y abajo */
        .track::scroll-button(left),
        .track::scroll-button(right) {
          ${arrowLook}
          position: absolute;
          position-anchor: --ui-carousel-track;
          top: anchor(center);
          translate: 0 -50%;
        }

        .track::scroll-button(left) {
          content: '‹' / 'Anterior';
          left: calc(anchor(left) + var(--ui-space-sm));
        }

        .track::scroll-button(right) {
          content: '›' / 'Siguiente';
          right: calc(anchor(right) + var(--ui-space-sm));
        }

        .track::scroll-button(left):hover:not(:disabled),
        .track::scroll-button(right):hover:not(:disabled) {
          background-color: var(--ui-muted);
        }

        .track::scroll-button(left):disabled,
        .track::scroll-button(right):disabled {
          opacity: 0.4;
          cursor: default;
        }

        .track::scroll-marker-group {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: var(--ui-space-sm);
          margin-top: var(--ui-space-md);
        }

        ::slotted(*)::scroll-marker {
          ${dotLook}
          content: '';
        }

        ${unsafeCSS(markerRules)}

        /* Bug de Chromium: los ::scroll-marker reciben el foco aunque haya un modal abierto (deberían ser
           inertes), así que con Tab el foco se escapa del modal. Mientras haya uno abierto se ocultan sin
           quitarles el espacio (la página de fondo no se mueve). <html data-ui-modal-open> lo pone DialogBase. */
        :host-context([data-ui-modal-open]) ::slotted(*)::scroll-marker {
          visibility: hidden;
        }

        /* Un carrusel dentro del propio diálogo abierto (modal o drawer) sí muestra sus puntos */
        :host-context(dialog:modal) ::slotted(*)::scroll-marker {
          visibility: visible;
        }

        ::slotted(*)::scroll-marker:target-current {
          background-color: var(--ui-primary-text);
        }

        ::slotted(*)::scroll-marker:focus-visible {
          outline: var(--ui-focus-ring);
          outline-offset: 2px;
        }

        :host(:is([navigation='dots'], [navigation='none'])) .track::scroll-button(left),
        :host(:is([navigation='dots'], [navigation='none'])) .track::scroll-button(right) {
          display: none;
        }

        :host(:is([navigation='arrows'], [navigation='none'])) .track {
          scroll-marker-group: none;
        }
      }
    `,
  ];

  constructor() {
    super();
    this.label = '';
    this.navigation = 'both';
    this.gap = 'medium';
    this.peek = false;
    this._stops = [];
    this._active = 0;
    this._atStart = true;
    this._atEnd = false;
  }

  get #track() {
    return this.renderRoot.querySelector('.track');
  }

  get #items() {
    return this.renderRoot.querySelector('slot')?.assignedElements() ?? [];
  }

  // Arrastre con ratón en escritorio (en todos los navegadores: ninguno lo hace de forma nativa)
  #drag = new DragScroll(
    () => this.#track,
    () => this.#items,
  );

  get #fallback() {
    return !this.constructor.native;
  }

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'region');
    this.setAttribute('aria-roledescription', 'carrusel');
  }

  updated(changed) {
    if (changed.has('label')) {
      if (this.label) this.setAttribute('aria-label', this.label);
      else this.removeAttribute('aria-label');
    }

    // El observador se crea cuando ya existe la pista, y de nuevo tras reconectar
    if (this.#fallback && !this.#resizeObserver && typeof ResizeObserver !== 'undefined' && this.#track) {
      // Las posiciones cambian con el ancho (breakpoints de per-view, peek)
      this.#resizeObserver = new ResizeObserver(() => this.#measure());
      this.#resizeObserver.observe(this.#track);
    }
  }

  // ---------- Respaldo (JS): solo se usa sin carrusel nativo ----------

  #resizeObserver;

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = undefined; // se vuelve a crear al conectar
  }

  #onSlotChange() {
    if (this.#fallback) this.#measure();
  }

  // Recalcula las posiciones alcanzables (una por punto) y el estado actual
  #measure() {
    const track = this.#track;
    if (!track) return;
    this._stops = scrollStops(track, this.#items);
    this.#onScroll();
  }

  // Los eventos scroll ya llegan como mucho una vez por fotograma: no hace falta throttle
  #onScroll() {
    const track = this.#track;
    if (!track) return;
    this._atStart = track.scrollLeft <= 1;
    this._atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    this._active = nearestStop(this._stops, track.scrollLeft);
  }

  #scrollByPage(direction) {
    const track = this.#track;
    track.scrollBy({ left: direction * PAGE_FRACTION * track.clientWidth }); // scroll-snap ajusta la posición final
  }

  #scrollToStop(index) {
    this.#track.scrollTo({ left: this._stops[index] });
  }

  #renderArrows() {
    return html`
      <button class="arrow prev" part="arrow" aria-label="Anterior" ?disabled=${this._atStart} @click=${() => this.#scrollByPage(-1)}>‹</button>
      <button class="arrow next" part="arrow" aria-label="Siguiente" ?disabled=${this._atEnd} @click=${() => this.#scrollByPage(1)}>›</button>
    `;
  }

  #renderDots() {
    return html`
      <div class="dots" part="dots">
        ${this._stops.map(
          (_, index) => html`
            <button
              class=${classMap({ dot: true, active: index === this._active })}
              part="dot"
              aria-label="Ir a la posición ${index + 1} de ${this._stops.length}"
              aria-current=${index === this._active ? 'true' : 'false'}
              @click=${() => this.#scrollToStop(index)}
            ></button>
          `,
        )}
      </div>
    `;
  }

  render() {
    const fallback = this.#fallback;
    const arrows = fallback && ['both', 'arrows'].includes(this.navigation);
    const dots = fallback && ['both', 'dots'].includes(this.navigation);

    return html`
      <div class="viewport">
        <div
          class="track"
          part="track"
          tabindex="0"
          @scroll=${fallback ? this.#onScroll : nothing}
          @pointerdown=${this.#drag.onPointerDown}
          @pointermove=${this.#drag.onPointerMove}
          @pointerup=${this.#drag.onPointerUp}
          @pointercancel=${this.#drag.onPointerCancel}
          @pointerleave=${this.#drag.onPointerLeave}
          @click=${this.#drag.onClickCapture}
          @dragstart=${this.#drag.onDragStart}
        >
          <slot @slotchange=${this.#onSlotChange}></slot>
        </div>
        ${arrows ? this.#renderArrows() : nothing}
      </div>
      ${dots ? this.#renderDots() : nothing}
    `;
  }
}

customElements.define('ui-carousel', UiCarousel);
