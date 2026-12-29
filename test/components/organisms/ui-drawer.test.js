// @vitest-environment happy-dom
// happy-dom no tiene top layer ni animaciones: aquí se prueba la API, los eventos y el cierre.
// Las animaciones de cada modo, el foco y el scroll se verificaron en Chromium y Firefox.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MODAL_OPEN_ATTRIBUTE } from '../../../src/components/organisms/dialog-base.js';
import '../../../src/components/organisms/ui-drawer.js';

const EVENTS = ['ui-before-show', 'ui-shown', 'ui-before-hide', 'ui-hidden'];

async function mount(attributes = '') {
  document.body.innerHTML = `<button id="opener">Abrir</button><ui-drawer ${attributes}><p>Contenido</p></ui-drawer>`;
  const el = document.querySelector('ui-drawer');
  await el.updateComplete;
  const events = [];
  EVENTS.forEach((type) => el.addEventListener(type, (e) => events.push(e.detail?.reason ? `${type}:${e.detail.reason}` : type)));
  return { el, events, dialog: el.shadowRoot.querySelector('dialog') };
}

describe('<ui-drawer>', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({ matches: true })); // "reducir movimiento": animaciones de 0ms
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
    document.documentElement.style.overflow = '';
  });

  it('has the UIKit defaults', async () => {
    const { el } = await mount();

    expect(el.mode).toBe('slide');
    expect([el.flip, el.overlay, el.open]).toEqual([false, false, false]);
    expect([el.bgClose, el.escClose, el.closeButton]).toEqual([true, true, true]);
  });

  it('labels the dialog', async () => {
    const { dialog } = await mount('label="Menú"');

    expect(dialog.getAttribute('aria-label')).toBe('Menú');
  });

  it('opens with show(), emitting events and resolving true', async () => {
    const { el, events, dialog } = await mount();

    await expect(el.show()).resolves.toBe(true);

    expect(dialog.open).toBe(true);
    expect(el.open).toBe(true);
    expect(el.hasAttribute('open')).toBe(true);
    expect(events).toEqual(['ui-before-show', 'ui-shown']);
  });

  it('locks the page scroll while open', async () => {
    const { el } = await mount();

    await el.show();
    expect(document.documentElement.style.overflow).toBe('hidden');

    await el.hide();
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('closes with hide(), with the reason in the events', async () => {
    const { el, events, dialog } = await mount();
    await el.show();

    await expect(el.hide()).resolves.toBe(true);

    expect(dialog.open).toBe(false);
    expect(el.open).toBe(false);
    expect(events.slice(2)).toEqual(['ui-before-hide:api', 'ui-hidden:api']);
  });

  it('toggles', async () => {
    const { el } = await mount();

    await el.toggle();
    expect(el.open).toBe(true);

    await el.toggle();
    expect(el.open).toBe(false);
  });

  it('runs show() and hide() in order even when called together', async () => {
    const { el, events } = await mount();

    el.show();
    await el.hide();

    expect(el.open).toBe(false);
    expect(events).toEqual(['ui-before-show', 'ui-shown', 'ui-before-hide:api', 'ui-hidden:api']);
  });

  it('can be prevented from opening and from closing', async () => {
    const { el } = await mount();

    el.addEventListener('ui-before-show', (e) => e.preventDefault(), { once: true });
    await expect(el.show()).resolves.toBe(false);
    expect(el.open).toBe(false);

    await el.show();
    el.addEventListener('ui-before-hide', (e) => e.preventDefault(), { once: true });
    await expect(el.hide()).resolves.toBe(false);
    expect(el.open).toBe(true);
  });

  it('opens and closes through the open attribute', async () => {
    const { el, dialog } = await mount();

    el.setAttribute('open', '');
    await vi.waitFor(() => expect(dialog.open).toBe(true));

    el.removeAttribute('open');
    await vi.waitFor(() => expect(dialog.open).toBe(false));
  });

  it('starts open with the open attribute', async () => {
    const { dialog } = await mount('open');

    await vi.waitFor(() => expect(dialog.open).toBe(true));
  });

  describe('closing', () => {
    it('closes with Escape (the dialog cancel event)', async () => {
      const { el, events, dialog } = await mount();
      await el.show();
      const cancel = new Event('cancel', { cancelable: true });

      dialog.dispatchEvent(cancel);
      await vi.waitFor(() => expect(events.at(-1)).toBe('ui-hidden:escape'));

      expect(cancel.defaultPrevented).toBe(true); // cerramos nosotros, con animación
      expect(el.open).toBe(false);
    });

    it('ignores Escape with esc-close="false"', async () => {
      const { el, dialog } = await mount('esc-close="false"');
      await el.show();

      dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
      await el.updateComplete;

      expect(el.open).toBe(true);
    });

    it('closes when clicking outside the panel (the backdrop)', async () => {
      const { el, events, dialog } = await mount();
      await el.show();
      dialog.getBoundingClientRect = () => ({ left: 0, right: 350, top: 0, bottom: 800 });

      dialog.dispatchEvent(new MouseEvent('click', { clientX: 600, clientY: 300 }));

      await vi.waitFor(() => expect(events.at(-1)).toBe('ui-hidden:backdrop'));
    });

    it('stays open when clicking inside the panel or with bg-close="false"', async () => {
      const { el, dialog } = await mount('bg-close="false"');
      await el.show();
      dialog.getBoundingClientRect = () => ({ left: 0, right: 350, top: 0, bottom: 800 });

      dialog.dispatchEvent(new MouseEvent('click', { clientX: 600, clientY: 300 }));
      await el.updateComplete;
      expect(el.open).toBe(true);

      el.bgClose = true;
      dialog.dispatchEvent(new MouseEvent('click', { clientX: 100, clientY: 300 }));
      await el.updateComplete;
      expect(el.open).toBe(true);
    });

    it('closes with the close button, which can be hidden', async () => {
      const { el, events } = await mount();
      await el.show();

      el.shadowRoot.querySelector('.close').click();
      await vi.waitFor(() => expect(events.at(-1)).toBe('ui-hidden:button'));

      el.closeButton = false;
      await el.updateComplete;
      expect(el.shadowRoot.querySelector('.close')).toBeNull();
    });

    it('syncs its state, with reason "native", if something else closes the dialog', async () => {
      const { el, events, dialog } = await mount();
      await el.show();

      dialog.close(); // p. ej. dos Escape seguidos en Chrome
      dialog.dispatchEvent(new Event('close'));
      await el.updateComplete;

      expect(el.open).toBe(false);
      expect(events.at(-1)).toBe('ui-hidden:native');
      expect(document.documentElement.style.overflow).toBe('');
    });

    // Un <form method="dialog"> cierra el diálogo con el valor del botón que envía
    it('uses the return value of the dialog as the reason of a native close', async () => {
      const { el, events, dialog } = await mount();
      await el.show();

      dialog.close('confirmar');
      dialog.dispatchEvent(new Event('close'));
      await el.updateComplete;

      expect(events.at(-1)).toBe('ui-hidden:confirmar');
    });

    it('does not react to the close event of its own close() when reopened right away', async () => {
      const { el, events, dialog } = await mount();
      await el.show();
      // Como en los navegadores: el close() no emite el evento al instante
      dialog.close = () => dialog.removeAttribute('open');

      await el.hide();
      await el.show();

      // El evento del close() anterior llega con el diálogo ya reabierto
      dialog.dispatchEvent(new Event('close'));
      await el.updateComplete;

      expect(el.open).toBe(true);
      expect(dialog.open).toBe(true);
      expect(events.filter((event) => event.startsWith('ui-hidden'))).toEqual(['ui-hidden:api']);
    });

    it('cleans up and emits ui-hidden:disconnect when removed while open', async () => {
      const { el, events } = await mount();
      await el.show();

      el.remove();

      expect(events.at(-1)).toBe('ui-hidden:disconnect');
      expect(el.open).toBe(false);
      expect(document.documentElement.style.overflow).toBe('');
    });

    it('does not release the scroll lock of another dialog when it was never open', async () => {
      document.body.innerHTML = '<ui-drawer id="a"></ui-drawer><ui-drawer id="b"></ui-drawer>';
      const [a, b] = document.querySelectorAll('ui-drawer');
      await a.updateComplete;
      await b.updateComplete;
      await a.show();

      b.remove(); // nunca se abrió: no debe tocar el contador de bloqueos

      expect(document.documentElement.style.overflow).toBe('hidden');
      await a.hide();
      expect(document.documentElement.style.overflow).toBe('');
    });

    it('resolves false and leaves nothing behind when the browser refuses to open the dialog', async () => {
      const { el, events, dialog } = await mount();
      dialog.showModal = () => {
        throw new Error('InvalidStateError');
      };

      await expect(el.show()).resolves.toBe(false);

      expect(el.open).toBe(false);
      expect(events).toEqual(['ui-before-show']);
      expect(document.documentElement.style.overflow).toBe('');
      expect(document.documentElement.hasAttribute(MODAL_OPEN_ATTRIBUTE)).toBe(false);
    });
  });

  it('gives the focus back to the element that opened it', async () => {
    const { el } = await mount();
    const opener = document.getElementById('opener');
    opener.focus();

    await el.show();
    el.shadowRoot.querySelector('.close').focus();
    await el.hide();

    expect(document.activeElement).toBe(opener);
  });

  it('reflects mode, flip and overlay for the styles', async () => {
    const { el } = await mount();
    Object.assign(el, { mode: 'push', flip: true, overlay: true });
    await el.updateComplete;

    expect(el.getAttribute('mode')).toBe('push');
    expect(el.hasAttribute('flip')).toBe(true);
    expect(el.hasAttribute('overlay')).toBe(true);
  });

  // Un <body> con transform es el bloque contenedor de todos los position: fixed de la página
  it('pushes the page with a margin, never with a transform on <body>', async () => {
    const animate = vi.spyOn(Element.prototype, 'animate').mockReturnValue({ finished: Promise.resolve(), cancel: vi.fn() });
    const { el } = await mount('mode="push"');

    el.playAnimations('in');

    const [keyframes, options] = animate.mock.calls.find(([, options]) => options?.id === 'ui-drawer-page');
    expect(keyframes.every((frame) => !('transform' in frame))).toBe(true);
    expect(keyframes.at(-1).marginInlineStart).toMatch(/px$/);
    animate.mockRestore();
  });

  it('lets --ui-drawer-width override its default width, and keeps a focus ring on the panel', () => {
    const css = customElements.get('ui-drawer').styles.map((style) => style.cssText).join('\n');

    expect(css).toContain('--_width: var(--ui-drawer-width, 270px)');
    expect(css).toContain('--_width: var(--ui-drawer-width, 350px)');
    expect(css).not.toContain('--ui-drawer-width: 270px'); // no lo fija en el host: lo heredaría de :root
    expect(css).toMatch(/\.panel:focus-visible \{\s*outline: var\(--ui-focus-ring\)/);
  });
});
