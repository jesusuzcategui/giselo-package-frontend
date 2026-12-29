// @vitest-environment happy-dom
// happy-dom no soporta el carrusel CSS nativo ni calcula layouts: aquí se prueba el respaldo en JS
// con un layout simulado (pista de 200px, elementos de 100px = 2 visibles). El modo nativo se verificó en Chromium.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { UiCarousel, MAX_PER_VIEW, PAGE_FRACTION } from '../../../src/components/organisms/ui-carousel.js';

const ITEM_WIDTH = 100;

async function mount(attributes = '', items = 5) {
  const slides = Array.from({ length: items }, (_, i) => `<div>Slide ${i + 1}</div>`).join('');
  document.body.innerHTML = `<ui-carousel ${attributes}>${slides}</ui-carousel>`;
  const el = document.querySelector('ui-carousel');
  await el.updateComplete;
  await remeasure(el);
  return el;
}

// Instala el layout simulado y avisa al carrusel (happy-dom no emite slotchange al montar)
async function remeasure(el, scrollLeft = 0) {
  fakeLayout(el, scrollLeft);
  el.shadowRoot.querySelector('slot').dispatchEvent(new Event('slotchange'));
  await el.updateComplete;
}

const track = (el) => el.shadowRoot.querySelector('.track');
const arrows = (el) => [...el.shadowRoot.querySelectorAll('.arrow')];
const dots = (el) => [...el.shadowRoot.querySelectorAll('.dot')];

// happy-dom no calcula layouts: simula una pista de 200px con elementos de 100px
function fakeLayout(el, scrollLeft) {
  const t = track(el);
  Object.defineProperties(t, {
    scrollLeft: { configurable: true, get: () => scrollLeft },
    clientWidth: { configurable: true, get: () => 2 * ITEM_WIDTH },
    scrollWidth: { configurable: true, get: () => el.children.length * ITEM_WIDTH },
  });
  t.getBoundingClientRect = () => ({ left: 0 });
  [...el.children].forEach((item, i) => {
    item.getBoundingClientRect = () => ({ left: i * ITEM_WIDTH - scrollLeft });
  });
  t.getBoundingClientRect = () => ({ left: 0 });
}

async function scrollTo(el, scrollLeft) {
  fakeLayout(el, scrollLeft);
  track(el).dispatchEvent(new Event('scroll'));
  await el.updateComplete;
}

describe('<ui-carousel>', () => {
  beforeEach(() => {
    UiCarousel.native = false; // por defecto se prueba el respaldo en JS
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is an accessible carousel region', async () => {
    const el = await mount('label="Destacados"');

    expect(el.getAttribute('role')).toBe('region');
    expect(el.getAttribute('aria-roledescription')).toBe('carrusel');
    expect(el.getAttribute('aria-label')).toBe('Destacados');
    expect(track(el).getAttribute('tabindex')).toBe('0');
  });

  it('hides the native dots of the items that cannot reach the start (per-view - 1)', () => {
    const cssText = UiCarousel.styles.map((style) => style.cssText).join('\n');

    expect(cssText).toContain(`:host([per-view='3']) ::slotted(:nth-last-child(-n + 2))::scroll-marker { display: none; }`);
    expect(cssText).toContain(`:host([per-view-l='1']) ::slotted(:is(:nth-last-child(n), :first-child))::scroll-marker { display: block; }`);
    expect(cssText).not.toContain(`nth-last-child(-n + 0)`);
  });

  // Con menos elementos que visibles no hay scroll: la regla de "ocultar" los oculta todos, así que la de
  // "mostrar" va después y deja el punto del primero
  it('keeps the first dot when there are fewer items than per-view', () => {
    const cssText = UiCarousel.styles.map((style) => style.cssText).join('\n');
    const rules = cssText.slice(cssText.indexOf(`:host([per-view='3']) ::slotted(:nth-last-child(-n + 2))`));

    expect(rules.indexOf('display: none')).toBeLessThan(rules.indexOf(':is(:nth-last-child(n), :first-child)'));
  });

  it('generates per-view rules for every breakpoint', () => {
    const cssText = UiCarousel.styles.map((style) => style.cssText).join('\n');

    for (let n = 1; n <= MAX_PER_VIEW; n++) {
      expect(cssText).toContain(`:host([per-view='${n}']) { --_per-view: ${n}; }`);
    }
    expect(cssText).toContain(`@media (min-width: 960px)`);
    expect(cssText).toContain(`:host([per-view-m='3']) { --_per-view: 3; }`);
  });

  it('can be dragged with the mouse in any mode', async () => {
    UiCarousel.native = true;
    const el = await mount();
    fakeLayout(el, 0);
    let scrolled = 0;
    Object.defineProperty(track(el), 'scrollLeft', { configurable: true, get: () => scrolled, set: (v) => (scrolled = v) });
    const pointer = (type, clientX) =>
      Object.assign(new Event(type), { pointerId: 1, pointerType: 'mouse', button: 0, clientX });

    track(el).dispatchEvent(pointer('pointerdown', 150));
    track(el).dispatchEvent(pointer('pointermove', 100));

    expect(scrolled).toBe(50);
    expect(track(el).classList.contains('dragging')).toBe(true);
  });

  // Si el navegador cancela el puntero, no es un soltar: no debe deslizar al siguiente elemento
  it('does not swipe when the browser cancels the pointer', async () => {
    const el = await mount();
    fakeLayout(el, 0);
    let scrolled = 0;
    Object.defineProperty(track(el), 'scrollLeft', { configurable: true, get: () => scrolled, set: (v) => (scrolled = v) });
    const scrollTo = vi.fn();
    track(el).scrollTo = scrollTo;
    const pointer = (type, clientX) =>
      Object.assign(new Event(type), { pointerId: 1, pointerType: 'mouse', button: 0, clientX });

    track(el).dispatchEvent(pointer('pointerdown', 150));
    track(el).dispatchEvent(pointer('pointermove', 100));
    track(el).dispatchEvent(pointer('pointercancel', 100));

    expect(scrollTo).not.toHaveBeenCalled();
    expect(track(el).classList.contains('dragging')).toBe(false);
  });

  describe('native mode (CSS only)', () => {
    it('renders no JS controls and does not listen to scroll', async () => {
      UiCarousel.native = true;
      const el = await mount();

      expect(arrows(el)).toHaveLength(0);
      expect(dots(el)).toHaveLength(0);
    });

    it('does no JS work: ignores slot changes and scroll', async () => {
      UiCarousel.native = true;
      const el = await mount();
      const measure = vi.fn(() => ({ left: 0 }));
      track(el).getBoundingClientRect = measure;

      track(el).dispatchEvent(new Event('scroll'));
      el.shadowRoot.querySelector('slot').dispatchEvent(new Event('slotchange'));

      expect(measure).not.toHaveBeenCalled();
      expect(el._stops).toEqual([]);
    });
  });

  describe('fallback mode (JS)', () => {
    it('renders arrows and one dot per reachable position, not per item', async () => {
      const el = await mount(); // 5 elementos, 2 visibles = 4 posiciones

      expect(arrows(el).map((a) => a.getAttribute('aria-label'))).toEqual(['Anterior', 'Siguiente']);
      expect(dots(el)).toHaveLength(4);
      expect(dots(el)[0].getAttribute('aria-label')).toBe('Ir a la posición 1 de 4');
    });

    it.each([
      ['both', 2, 4],
      ['arrows', 2, 0],
      ['dots', 0, 4],
      ['none', 0, 0],
    ])('navigation="%s" renders %i arrows and %i dots', async (navigation, arrowCount, dotCount) => {
      const el = await mount(`navigation="${navigation}"`);

      expect(arrows(el)).toHaveLength(arrowCount);
      expect(dots(el)).toHaveLength(dotCount);
    });

    it('starts with "previous" disabled and the first dot active', async () => {
      const el = await mount();
      await scrollTo(el, 0);

      expect(arrows(el)[0].disabled).toBe(true);
      expect(arrows(el)[1].disabled).toBe(false);
      expect(dots(el)[0].getAttribute('aria-current')).toBe('true');
    });

    it('scrolls a page (like the native buttons) with the arrows', async () => {
      const el = await mount();
      await scrollTo(el, ITEM_WIDTH);
      const scrollBy = vi.fn();
      track(el).scrollBy = scrollBy;

      arrows(el)[1].click();
      arrows(el)[0].click();

      expect(scrollBy).toHaveBeenNthCalledWith(1, { left: PAGE_FRACTION * 2 * ITEM_WIDTH });
      expect(scrollBy).toHaveBeenNthCalledWith(2, { left: -PAGE_FRACTION * 2 * ITEM_WIDTH });
    });

    it('scrolls to the position of the clicked dot', async () => {
      const el = await mount();
      await scrollTo(el, ITEM_WIDTH);
      const scrollToSpy = vi.fn();
      track(el).scrollTo = scrollToSpy;

      dots(el)[3].click();

      expect(scrollToSpy).toHaveBeenCalledWith({ left: 3 * ITEM_WIDTH });
    });

    it('updates the active dot while scrolling', async () => {
      const el = await mount();

      await scrollTo(el, 2 * ITEM_WIDTH + 10);

      expect(dots(el)[2].classList.contains('active')).toBe(true);
      expect(dots(el).filter((dot) => dot.classList.contains('active'))).toHaveLength(1);
    });

    it('disables "next" and activates the last dot at the end', async () => {
      const el = await mount();

      await scrollTo(el, 3 * ITEM_WIDTH); // 500 - 200 = final

      expect(arrows(el)[1].disabled).toBe(true);
      expect(arrows(el)[0].disabled).toBe(false);
      expect(dots(el)[3].getAttribute('aria-current')).toBe('true');
    });

    it('moves the active dot one by one up to the end (no jumps)', async () => {
      const el = await mount('', 6); // 6 elementos, 2 visibles = 5 posiciones
      const active = () => dots(el).findIndex((dot) => dot.classList.contains('active'));
      const visited = [];

      for (let position = 0; position <= 4; position++) {
        await scrollTo(el, position * ITEM_WIDTH);
        visited.push(active());
      }

      expect(dots(el)).toHaveLength(5);
      expect(visited).toEqual([0, 1, 2, 3, 4]);
    });

    it('updates the dots when items are added', async () => {
      const el = await mount('', 3); // 3 elementos, 2 visibles = 2 posiciones
      expect(dots(el)).toHaveLength(2);

      el.append(document.createElement('div'));
      await remeasure(el);

      expect(dots(el)).toHaveLength(3);
    });
  });
});

describe('<ui-carousel> with a modal open', () => {
  // Bug de Chromium: sus ::scroll-marker reciben el foco aunque haya un modal abierto
  it('hides its native dots (keeping their space) while <html data-ui-modal-open>', () => {
    const cssText = UiCarousel.styles.map((style) => style.cssText).join('\n');

    expect(cssText).toMatch(/:host-context\(\[data-ui-modal-open\]\) ::slotted\(\*\)::scroll-marker \{\s*visibility: hidden;/);
  });

  // Los puntos se ocultan para que el foco no se escape del modal, no para los carruseles que están dentro de él
  it('keeps the dots of a carousel inside the open dialog itself', () => {
    const cssText = UiCarousel.styles.map((style) => style.cssText).join('\n');
    const hidden = cssText.indexOf(':host-context([data-ui-modal-open])');
    const visible = cssText.indexOf(':host-context(dialog:modal)');

    expect(visible).toBeGreaterThan(hidden);
    expect(cssText.slice(visible)).toMatch(/::scroll-marker \{\s*visibility: visible;/);
  });
});
