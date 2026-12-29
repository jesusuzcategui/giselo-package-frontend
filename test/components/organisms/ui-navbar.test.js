// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import '../../../src/components/organisms/ui-navbar.js';

// matchMedia simulado: `mobile` decide si se cumple (max-width: 959px)
let media;
function stubMedia(mobile) {
  media = Object.assign(new EventTarget(), { matches: mobile });
  vi.stubGlobal('matchMedia', () => media);
}

async function mount(attributes = '', extra = '') {
  // Se importa de nuevo el valor de matchMedia en cada instancia (campo de clase)
  document.body.innerHTML = `
    <ui-navbar ${attributes}>
      <a slot="logo" href="/">Marca</a>
      <ui-navbar-item slot="left" href="/">Inicio</ui-navbar-item>
      <ui-navbar-item slot="right" href="/docs">Docs</ui-navbar-item>
    </ui-navbar>${extra}`;
  const el = document.querySelector('ui-navbar');
  await el.updateComplete;
  return el;
}

const nav = (el) => el.shadowRoot.querySelector('nav');
const toggle = (el) => el.shadowRoot.querySelector('.toggle');

describe('<ui-navbar>', () => {
  beforeEach(() => stubMedia(false));

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  it('renders a labelled nav with the logo, left, center and right zones', async () => {
    const el = await mount();
    const slots = [...el.shadowRoot.querySelectorAll('slot')].map((slot) => slot.name);

    expect(nav(el).getAttribute('aria-label')).toBe('Principal');
    expect(slots).toEqual(['logo', 'left', 'center', 'right']);
  });

  it('reflects transparent for the styles', async () => {
    const el = await mount('transparent="dark"');

    expect(el.getAttribute('transparent')).toBe('dark');
  });

  describe('mobile', () => {
    it('keeps the zones on desktop', async () => {
      const el = await mount('drawer="menu"');

      expect(nav(el).hidden).toBe(false);
      expect(toggle(el)).toBeNull();
    });

    it('collapses into a menu button on mobile when it has a drawer', async () => {
      stubMedia(true);
      const el = await mount('drawer="menu"');

      expect(nav(el).hidden).toBe(true);
      expect(toggle(el).getAttribute('aria-label')).toBe('Abrir menú');
    });

    it('does not collapse on mobile without a drawer', async () => {
      stubMedia(true);
      const el = await mount();

      expect(nav(el).hidden).toBe(false);
      expect(toggle(el)).toBeNull();
    });

    it('follows viewport changes', async () => {
      const el = await mount('drawer="menu"');

      media.dispatchEvent(Object.assign(new Event('change'), { matches: true }));
      await el.updateComplete;

      expect(toggle(el)).not.toBeNull();
    });

    it('toggles its drawer and mirrors its state in aria-expanded', async () => {
      stubMedia(true);
      const el = await mount('drawer="menu"', '<div id="menu"></div>');
      const drawer = document.getElementById('menu');
      drawer.toggle = vi.fn();

      toggle(el).click();
      expect(drawer.toggle).toHaveBeenCalledOnce();

      drawer.dispatchEvent(new Event('ui-shown', { bubbles: true, composed: true }));
      await el.updateComplete;
      expect(toggle(el).getAttribute('aria-expanded')).toBe('true');

      drawer.dispatchEvent(new Event('ui-hidden', { bubbles: true, composed: true }));
      await el.updateComplete;
      expect(toggle(el).getAttribute('aria-expanded')).toBe('false');
    });

    it('names the menu button by state and points it to its drawer', async () => {
      stubMedia(true);
      const el = await mount('drawer="menu"', '<div id="menu"></div>');
      const drawer = document.getElementById('menu');

      expect(toggle(el).getAttribute('aria-controls')).toBe('menu');
      expect(toggle(el).getAttribute('aria-label')).toBe('Abrir menú');

      drawer.dispatchEvent(new Event('ui-shown', { bubbles: true, composed: true }));
      await el.updateComplete;

      expect(toggle(el).getAttribute('aria-label')).toBe('Cerrar menú');
    });

    it('ignores events from other drawers', async () => {
      stubMedia(true);
      const el = await mount('drawer="menu"', '<div id="menu"></div><div id="otro"></div>');

      document.getElementById('otro').dispatchEvent(new Event('ui-shown', { bubbles: true, composed: true }));
      await el.updateComplete;

      expect(toggle(el).getAttribute('aria-expanded')).toBe('false');
    });

    it('finds its drawer inside the same shadow root', async () => {
      stubMedia(true);
      const host = document.createElement('div');
      document.body.append(host);
      host.attachShadow({ mode: 'open' }).innerHTML = '<ui-navbar drawer="menu"></ui-navbar><div id="menu"></div>';
      const el = host.shadowRoot.querySelector('ui-navbar');
      const drawer = host.shadowRoot.getElementById('menu');
      drawer.toggle = vi.fn();
      await el.updateComplete;

      toggle(el).click();

      expect(drawer.toggle).toHaveBeenCalledOnce();
    });
  });

  describe('sticky', () => {
    // Como el real: el fotograma llega después (asíncrono)
    const nextFrame = () => new Promise((resolve) => setTimeout(resolve));

    async function scrollTo(el, y) {
      vi.stubGlobal('scrollY', y);
      window.dispatchEvent(new Event('scroll'));
      await nextFrame();
      await el.updateComplete;
    }

    beforeEach(() => {
      vi.stubGlobal('requestAnimationFrame', (callback) => setTimeout(callback));
    });

    it('marks itself as scrolled when the page is not at the top', async () => {
      const el = await mount('sticky');

      await scrollTo(el, 120);
      expect(el.hasAttribute('scrolled')).toBe(true);

      await scrollTo(el, 0);
      expect(el.hasAttribute('scrolled')).toBe(false);
    });

    it('ignores the scroll when it is not sticky', async () => {
      const el = await mount();

      await scrollTo(el, 120);

      expect(el.hasAttribute('scrolled')).toBe(false);
    });

    it('handles the scroll again after reconnecting', async () => {
      vi.stubGlobal('cancelAnimationFrame', (id) => clearTimeout(id));
      const el = await mount('sticky');
      window.dispatchEvent(new Event('scroll')); // deja un fotograma pendiente

      el.remove();
      document.body.append(el);
      await scrollTo(el, 120);

      expect(el.hasAttribute('scrolled')).toBe(true);
    });
  });

  it('stops listening to the tree it was connected to, not to itself after detaching', async () => {
    const el = await mount('drawer="menu"', '<div id="menu"></div>');
    const remove = vi.spyOn(document, 'removeEventListener');

    el.remove();

    expect(remove).toHaveBeenCalledWith('ui-shown', expect.any(Function));
    expect(remove).toHaveBeenCalledWith('ui-hidden', expect.any(Function));
  });
});
