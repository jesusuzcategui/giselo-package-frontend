// @vitest-environment happy-dom
// happy-dom no calcula layouts: la pista y los elementos se simulan (3 elementos de 100px, 200px visibles).
// El arrastre real se verificó en Chromium y Firefox.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DragScroll } from '../../src/controllers/drag-scroll.js';

const ITEM = 100;

function setup() {
  const track = document.createElement('div');
  let scrollLeft = 0;
  Object.defineProperties(track, {
    scrollLeft: { configurable: true, get: () => scrollLeft, set: (value) => (scrollLeft = value) },
    scrollWidth: { configurable: true, get: () => 3 * ITEM },
    clientWidth: { configurable: true, get: () => 2 * ITEM },
  });
  track.getBoundingClientRect = () => ({ left: 0 });
  track.setPointerCapture = vi.fn();
  track.scrollTo = vi.fn();

  const items = [0, 1, 2].map((i) => ({ getBoundingClientRect: () => ({ left: i * ITEM - scrollLeft }) }));
  const drag = new DragScroll(
    () => track,
    () => items,
  );
  return { track, drag };
}

const pointer = (type, clientX, overrides = {}) =>
  Object.assign(new Event(type), { pointerId: 1, pointerType: 'mouse', button: 0, clientX, ...overrides });

// Arrastra de `from` a `to` en varios pasos y suelta
function dragFromTo(drag, from, to, overrides) {
  drag.onPointerDown(pointer('pointerdown', from, overrides));
  for (let x = from; x !== to; x += Math.sign(to - from)) drag.onPointerMove(pointer('pointermove', x, overrides));
  drag.onPointerMove(pointer('pointermove', to, overrides));
  drag.onPointerUp(pointer('pointerup', to, overrides));
}

describe('DragScroll', () => {
  let track;
  let drag;

  beforeEach(() => {
    vi.useFakeTimers();
    ({ track, drag } = setup());
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('scrolls the track while the mouse is dragged', () => {
    drag.onPointerDown(pointer('pointerdown', 150));
    drag.onPointerMove(pointer('pointermove', 110));

    expect(track.scrollLeft).toBe(40);
    expect(track.classList.contains('dragging')).toBe(true);
    expect(track.setPointerCapture).toHaveBeenCalledWith(1);
  });

  it('ignores touch and pen: the browser already scrolls them', () => {
    dragFromTo(drag, 150, 50, { pointerType: 'touch' });

    expect(track.scrollLeft).toBe(0);
    expect(track.scrollTo).not.toHaveBeenCalled();
  });

  it('ignores buttons other than the main one', () => {
    dragFromTo(drag, 150, 50, { button: 2 });

    expect(track.scrollLeft).toBe(0);
  });

  it(`treats moves under ${DragScroll.THRESHOLD}px as a click`, () => {
    dragFromTo(drag, 150, 150 - (DragScroll.THRESHOLD - 1));
    const click = new Event('click', { cancelable: true });

    drag.onClickCapture.handleEvent(click);

    expect(track.scrollLeft).toBe(0);
    expect(track.scrollTo).not.toHaveBeenCalled();
    expect(click.defaultPrevented).toBe(false);
  });

  it('settles on the next item when dragged to the left, even a short distance', () => {
    dragFromTo(drag, 150, 120); // 30px: menos de medio elemento

    expect(track.scrollTo).toHaveBeenCalledWith({ left: ITEM, behavior: 'smooth' });
  });

  it('settles on the previous item when dragged to the right', () => {
    track.scrollLeft = ITEM;

    dragFromTo(drag, 50, 80);

    expect(track.scrollTo).toHaveBeenCalledWith({ left: 0, behavior: 'smooth' });
  });

  it('never settles beyond the end of the track', () => {
    track.scrollLeft = ITEM;

    dragFromTo(drag, 150, 120); // el siguiente elemento (200px) pasa del máximo (100px)

    expect(track.scrollTo).toHaveBeenCalledWith({ left: ITEM, behavior: 'smooth' });
  });

  it('cancels the click that follows a drag, only once', () => {
    dragFromTo(drag, 150, 100);
    const afterDrag = new Event('click', { cancelable: true });
    afterDrag.stopPropagation = vi.fn();
    const nextClick = new Event('click', { cancelable: true });

    drag.onClickCapture.handleEvent(afterDrag);
    drag.onClickCapture.handleEvent(nextClick);

    expect(afterDrag.defaultPrevented).toBe(true);
    expect(afterDrag.stopPropagation).toHaveBeenCalled();
    expect(nextClick.defaultPrevented).toBe(false);
  });

  it('listens for the click in the capture phase', () => {
    expect(drag.onClickCapture.capture).toBe(true);
  });

  it('restores snapping when the scroll ends, or after a timeout', () => {
    dragFromTo(drag, 150, 100);
    expect(track.classList.contains('dragging')).toBe(true);

    track.dispatchEvent(new Event('scrollend'));
    expect(track.classList.contains('dragging')).toBe(false);

    dragFromTo(drag, 150, 100);
    vi.advanceTimersByTime(DragScroll.SETTLE_TIMEOUT);
    expect(track.classList.contains('dragging')).toBe(false);
  });

  it('prevents the native drag and drop of images and links', () => {
    const dragstart = new Event('dragstart', { cancelable: true });

    drag.onDragStart(dragstart);

    expect(dragstart.defaultPrevented).toBe(true);
  });

  it('never suppresses a keyboard click (detail 0)', () => {
    dragFromTo(drag, 150, 100);
    const keyboard = new MouseEvent('click', { cancelable: true, detail: 0 });

    drag.onClickCapture.handleEvent(keyboard);

    expect(keyboard.defaultPrevented).toBe(false);
  });

  it('clears the click mark when a new drag starts', () => {
    dragFromTo(drag, 150, 100); // arrastre tras el que no llega ningún clic (p. ej. el ratón salió de la ventana)

    drag.onPointerDown(pointer('pointerdown', 150));
    drag.onPointerUp(pointer('pointerup', 150)); // un clic sin arrastre
    const plainClick = new MouseEvent('click', { cancelable: true, detail: 1 });

    drag.onClickCapture.handleEvent(plainClick);

    expect(plainClick.defaultPrevented).toBe(false);
  });

  // El navegador canceló el puntero: no es un soltar, así que no hay swipe
  it('does not swipe when the pointer is cancelled', () => {
    drag.onPointerDown(pointer('pointerdown', 150));
    drag.onPointerMove(pointer('pointermove', 100));

    drag.onPointerCancel(pointer('pointercancel', 100));

    expect(track.scrollTo).not.toHaveBeenCalled();
    expect(track.classList.contains('dragging')).toBe(false);
  });

  it('drops a drag that never started when the mouse leaves the track', () => {
    drag.onPointerDown(pointer('pointerdown', 150));
    drag.onPointerLeave();

    drag.onPointerMove(pointer('pointermove', 50)); // no debe arrastrar con una posición de partida obsoleta

    expect(track.scrollLeft).toBe(0);
    expect(track.classList.contains('dragging')).toBe(false);
  });

  it('cancels a pending settle when a new drag starts', () => {
    dragFromTo(drag, 150, 100);
    expect(track.classList.contains('dragging')).toBe(true);

    drag.onPointerDown(pointer('pointerdown', 150));
    drag.onPointerMove(pointer('pointermove', 100));
    expect(track.classList.contains('dragging')).toBe(true);

    // El temporizador del settle anterior ya no debe quitar la clase a mitad del arrastre
    vi.advanceTimersByTime(DragScroll.SETTLE_TIMEOUT);
    expect(track.classList.contains('dragging')).toBe(true);
  });

  it('does nothing if the track disappears', () => {
    const gone = new DragScroll(() => null, () => []);

    expect(() => {
      gone.onPointerDown(pointer('pointerdown', 150));
      gone.onPointerMove(pointer('pointermove', 100));
      gone.onPointerUp(pointer('pointerup', 100));
      gone.onPointerCancel(pointer('pointercancel', 100));
    }).not.toThrow();
  });
});
