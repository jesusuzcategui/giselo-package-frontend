// src/controllers/drag-scroll.js
import { scrollStops } from './scroll-stops.js';

// Permite arrastrar con el ratón un contenedor con scroll horizontal (el táctil ya lo hace el navegador).
// Al soltar, se desliza al siguiente elemento en la dirección del arrastre, como un swipe.
//
// Uso: crear la instancia y enlazar sus manejadores en la pista:
//   #drag = new DragScroll(() => this.track, () => this.items);
//   <div class="track" @pointerdown=${this.#drag.onPointerDown} … @click=${this.#drag.onClickCapture}>
export class DragScroll {
  static THRESHOLD = 6; // px que hay que mover antes de considerarlo un arrastre (y no un clic)
  static SETTLE_TIMEOUT = 700; // ms máximos de espera a `scrollend` (no todos los navegadores lo emiten)
  static DRAGGING_CLASS = 'dragging';

  #getTrack;
  #getItems;
  #drag = null; // { pointerId, startX, startScroll, moved }
  #suppressClick = false;
  #endSettle = null; // termina el deslizamiento en curso (temporizador + listener de scrollend)

  constructor(getTrack, getItems) {
    this.#getTrack = getTrack;
    this.#getItems = getItems;
  }

  onPointerDown = (event) => {
    // Solo ratón y botón principal: el dedo y el lápiz ya hacen scroll de forma nativa
    if (event.pointerType !== 'mouse' || event.button !== 0) return;

    this.#endSettle?.(); // un arrastre nuevo cancela el deslizamiento anterior (si no, quitaría la clase a medias)
    this.#suppressClick = false; // a partir de aquí, el próximo clic no es el de un arrastre anterior
    this.#drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScroll: this.#getTrack()?.scrollLeft ?? 0,
      moved: false,
    };
  };

  onPointerMove = (event) => {
    const drag = this.#drag;
    if (!drag || event.pointerId !== drag.pointerId) return;

    const track = this.#getTrack();
    if (!track) return;
    const deltaX = event.clientX - drag.startX;

    if (!drag.moved) {
      if (Math.abs(deltaX) < DragScroll.THRESHOLD) return;
      drag.moved = true;
      track.setPointerCapture?.(event.pointerId); // sigue recibiendo el movimiento aunque salga de la pista
      track.classList.add(DragScroll.DRAGGING_CLASS); // sin snap mientras se arrastra
      globalThis.getSelection?.()?.removeAllRanges();
    }

    track.scrollLeft = drag.startScroll - deltaX;
  };

  // Si el ratón sale de la pista antes de arrastrar (aún sin captura), el arrastre se queda a medias
  onPointerLeave = () => {
    if (this.#drag && !this.#drag.moved) this.#drag = null;
  };

  onPointerUp = (event) => {
    const drag = this.#drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    this.#drag = null;
    if (!drag.moved) return; // fue un clic: no se toca nada

    // El clic que el navegador emite al soltar no debe activar enlaces ni botones del elemento
    this.#suppressClick = true;

    const direction = Math.sign(drag.startX - event.clientX); // arrastrar a la izquierda = avanzar
    this.#endSettle?.();
    this.#settle(this.#target(direction));
  };

  // El navegador canceló el puntero (no es un soltar): no hay swipe, solo se restaura el snap
  onPointerCancel = (event) => {
    const drag = this.#drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    this.#drag = null;
    if (drag.moved) this.#getTrack()?.classList.remove(DragScroll.DRAGGING_CLASS);
  };

  // No hace falta temporizador: la marca se consume con el clic siguiente y se limpia al empezar otro arrastre
  onClickCapture = {
    capture: true,
    handleEvent: (event) => {
      const afterDrag = this.#suppressClick;
      this.#suppressClick = false;
      if (!afterDrag || event.detail === 0) return; // un clic de teclado (detail 0) nunca se suprime
      event.preventDefault();
      event.stopPropagation();
    },
  };

  // Evita que el navegador arrastre imágenes o enlaces como "drag and drop"
  onDragStart = (event) => {
    event.preventDefault();
  };

  // Siguiente posición alcanzable en la dirección del arrastre (las mismas que los puntos)
  #target(direction) {
    const track = this.#getTrack();
    if (!track) return 0;
    const current = track.scrollLeft;
    const stops = scrollStops(track, this.#getItems());

    if (direction > 0) return stops.find((stop) => stop > current + 1) ?? stops.at(-1);
    if (direction < 0) return stops.findLast((stop) => stop < current - 1) ?? stops[0];
    return current;
  }

  // Se desliza hasta el destino con el snap desactivado y lo reactiva al terminar
  #settle(left) {
    const track = this.#getTrack();
    if (!track) return;
    const reduceMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const done = () => {
      clearTimeout(timer);
      track.removeEventListener('scrollend', done);
      track.classList.remove(DragScroll.DRAGGING_CLASS);
      if (this.#endSettle === done) this.#endSettle = null;
    };
    const timer = setTimeout(done, DragScroll.SETTLE_TIMEOUT);
    track.addEventListener('scrollend', done);
    this.#endSettle = done;

    track.scrollTo({ left, behavior: reduceMotion ? 'instant' : 'smooth' });
  }
}
