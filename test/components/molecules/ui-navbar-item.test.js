// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest';
import '../../../src/components/molecules/ui-navbar-item.js';

async function mount(markup) {
  document.body.innerHTML = `<button id="outside">Fuera</button>${markup}`;
  const el = document.querySelector('ui-navbar-item');
  await el.updateComplete;
  return el;
}

const DROPDOWN = `
  <ui-navbar-item>
    Docs
    <ui-navbar-item slot="dropdown" href="/docs">Índice</ui-navbar-item>
    <ui-navbar-item slot="dropdown" href="/docs/atomic-design">Atomic design</ui-navbar-item>
  </ui-navbar-item>`;

const trigger = (el) => el.shadowRoot.querySelector('.link');
const isOpen = (el) => !el.shadowRoot.querySelector('.dropdown').hidden;
const item = (el) => el.shadowRoot.querySelector('.item');

async function fire(el, target, event) {
  target.dispatchEvent(event);
  await el.updateComplete;
}

describe('<ui-navbar-item>', () => {
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('renders a link, marked as the current page when active', async () => {
    const el = await mount('<ui-navbar-item href="/docs" active>Docs</ui-navbar-item>');

    expect(trigger(el).tagName).toBe('A');
    expect(trigger(el).getAttribute('href')).toBe('/docs');
    expect(trigger(el).getAttribute('aria-current')).toBe('page');
  });

  it('renders a button when it has no href', async () => {
    const el = await mount('<ui-navbar-item>Acción</ui-navbar-item>');

    expect(trigger(el).tagName).toBe('BUTTON');
    expect(trigger(el).hasAttribute('aria-haspopup')).toBe(false);
  });

  describe('dropdown', () => {
    it('renders a closed disclosure button when it has dropdown items', async () => {
      const el = await mount(DROPDOWN);

      expect(trigger(el).tagName).toBe('BUTTON');
      expect(trigger(el).getAttribute('aria-haspopup')).toBe('true');
      expect(trigger(el).getAttribute('aria-expanded')).toBe('false');
      expect(isOpen(el)).toBe(false);
    });

    it('toggles with keyboard or touch clicks', async () => {
      const el = await mount(DROPDOWN);

      await fire(el, trigger(el), new MouseEvent('click', { bubbles: true }));
      expect(isOpen(el)).toBe(true);
      expect(trigger(el).getAttribute('aria-expanded')).toBe('true');

      await fire(el, trigger(el), new MouseEvent('click', { bubbles: true }));
      expect(isOpen(el)).toBe(false);
    });

    it('opens on mouse hover and closes shortly after leaving', async () => {
      vi.useFakeTimers();
      const el = await mount(DROPDOWN);

      await fire(el, item(el), new PointerEvent('pointerenter', { pointerType: 'mouse' }));
      expect(isOpen(el)).toBe(true);

      await fire(el, item(el), new PointerEvent('pointerleave', { pointerType: 'mouse' }));
      expect(isOpen(el)).toBe(true); // margen para llegar al desplegable

      vi.advanceTimersByTime(200);
      await el.updateComplete;
      expect(isOpen(el)).toBe(false);
    });

    it('stays open when the mouse comes back before the delay', async () => {
      vi.useFakeTimers();
      const el = await mount(DROPDOWN);

      await fire(el, item(el), new PointerEvent('pointerenter', { pointerType: 'mouse' }));
      await fire(el, item(el), new PointerEvent('pointerleave', { pointerType: 'mouse' }));
      await fire(el, item(el), new PointerEvent('pointerenter', { pointerType: 'mouse' }));
      vi.advanceTimersByTime(200);
      await el.updateComplete;

      expect(isOpen(el)).toBe(true);
    });

    it('keeps it open on a mouse click after hovering (does not toggle it closed)', async () => {
      const el = await mount(DROPDOWN);

      await fire(el, item(el), new PointerEvent('pointerenter', { pointerType: 'mouse' }));
      await fire(el, trigger(el), new PointerEvent('click', { pointerType: 'mouse', bubbles: true }));

      expect(isOpen(el)).toBe(true);
    });

    it('closes on the next mouse click (the one after hovering only pins it)', async () => {
      const el = await mount(DROPDOWN);
      const mouseClick = () => new PointerEvent('click', { pointerType: 'mouse', bubbles: true });

      await fire(el, item(el), new PointerEvent('pointerenter', { pointerType: 'mouse' }));
      await fire(el, trigger(el), mouseClick());
      await fire(el, trigger(el), mouseClick());

      expect(isOpen(el)).toBe(false);
    });

    it('closes when the window loses the focus', async () => {
      const el = await mount(DROPDOWN);
      el.show();
      await el.updateComplete;

      window.dispatchEvent(new Event('blur'));
      await el.updateComplete;

      expect(isOpen(el)).toBe(false);
    });

    it('ignores touch hover', async () => {
      const el = await mount(DROPDOWN);

      await fire(el, item(el), new PointerEvent('pointerenter', { pointerType: 'touch' }));

      expect(isOpen(el)).toBe(false);
    });

    it('closes with Escape and gives the focus back to the trigger', async () => {
      const el = await mount(DROPDOWN);
      el.show();
      await el.updateComplete;

      await fire(el, trigger(el), new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));

      expect(isOpen(el)).toBe(false);
      expect(el.shadowRoot.activeElement).toBe(trigger(el));
    });

    it('closes when clicking outside, but not when clicking inside', async () => {
      const el = await mount(DROPDOWN);
      el.show();
      await el.updateComplete;

      el.querySelector('[slot="dropdown"]').click();
      await el.updateComplete;
      expect(isOpen(el)).toBe(true);

      document.getElementById('outside').click();
      await el.updateComplete;
      expect(isOpen(el)).toBe(false);
    });

    it('closes when the focus moves outside, but not to its own items', async () => {
      const el = await mount(DROPDOWN);
      el.show();
      await el.updateComplete;

      await fire(el, item(el), new FocusEvent('focusout', { relatedTarget: el.querySelector('[slot="dropdown"]') }));
      expect(isOpen(el)).toBe(true);

      await fire(el, item(el), new FocusEvent('focusout', { relatedTarget: document.getElementById('outside') }));
      expect(isOpen(el)).toBe(false);
    });

    it('stops listening to the document when closed', async () => {
      const el = await mount(DROPDOWN);
      const remove = vi.spyOn(document, 'removeEventListener');

      el.show();
      el.hide();

      expect(remove).toHaveBeenCalledWith('click', expect.any(Function), true);
    });
  });
});
