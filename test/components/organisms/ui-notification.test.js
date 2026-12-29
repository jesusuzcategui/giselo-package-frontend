// @vitest-environment happy-dom
// happy-dom no tiene top layer ni anima: aquí se prueban la API, los tiempos y los eventos.
// El aspecto, las posiciones, la pausa con ratón y el top layer se verificaron en Chromium y Firefox.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { notify, closeAll, POSITIONS, DEFAULTS } from '../../../src/components/organisms/ui-notification.js';

const stacks = () => [...document.querySelectorAll('ui-notification-stack')];
const notifications = () => [...document.querySelectorAll('ui-notification')];
// Deja que termine la entrada (updateComplete + animación de 0ms) para que arranque el temporizador
const settle = async (n) => {
  await n.updateComplete;
  await vi.advanceTimersByTimeAsync(0);
};

describe('notify()', () => {
  // Sin animaciones: aquí se prueba la lógica (las animaciones se verificaron en navegadores reales)
  const animate = Element.prototype.animate;

  beforeEach(() => {
    vi.useFakeTimers();
    Element.prototype.animate = undefined;
  });

  afterEach(() => {
    vi.useRealTimers();
    Element.prototype.animate = animate;
    document.body.innerHTML = '';
  });

  it('creates a notification with the UIKit defaults', async () => {
    const n = notify('Guardado');
    await settle(n);

    expect(n.textContent).toBe('Guardado');
    expect(n.status).toBe(DEFAULTS.status);
    expect(n.timeout).toBe(5000);
    expect(n.parentElement.getAttribute('position')).toBe('top-center');
  });

  it('puts the message as text, never as HTML', () => {
    const n = notify({ message: '<img src=x onerror=alert(1)>' });

    expect(n.querySelector('img')).toBeNull();
    expect(n.textContent).toBe('<img src=x onerror=alert(1)>');
  });

  it('uses one stack per position and reuses it', () => {
    notify({ message: 'a', position: 'bottom-right' });
    notify({ message: 'b', position: 'bottom-right' });
    notify({ message: 'c', position: 'top-left' });

    expect(stacks().map((s) => s.getAttribute('position'))).toEqual(['bottom-right', 'top-left']);
    expect(stacks()[0].children).toHaveLength(2);
  });

  it('falls back to the defaults for an unknown position or status', () => {
    const n = notify({ message: 'x', position: 'middle', status: 'rainbow' });

    expect(n.parentElement.getAttribute('position')).toBe('top-center');
    expect(n.status).toBe('default');
  });

  it('accepts the six UIKit positions', () => {
    expect(POSITIONS).toEqual(['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right']);
  });

  it('gives a stack created without a position the default one', async () => {
    const stack = document.createElement('ui-notification-stack');
    document.body.append(stack);
    await stack.updateComplete;
    const notification = document.createElement('ui-notification');

    stack.add(notification);

    expect(stack.position).toBe(DEFAULTS.position);
    expect(stack.firstElementChild).toBe(notification);
  });

  it('puts the newest next to the edge: first at the top, last at the bottom', () => {
    notify({ message: 'vieja', position: 'top-right' });
    notify({ message: 'nueva', position: 'top-right' });
    notify({ message: 'vieja', position: 'bottom-right' });
    notify({ message: 'nueva', position: 'bottom-right' });

    const stack = (position) => stacks().find((s) => s.getAttribute('position') === position);
    expect(stack('top-right').firstElementChild.textContent).toBe('nueva');
    expect(stack('bottom-right').lastElementChild.textContent).toBe('nueva');
  });

  it('announces urgent statuses as alerts and the rest as status', async () => {
    const roles = {};
    for (const status of ['default', 'primary', 'success', 'warning', 'danger']) {
      const n = notify({ message: status, status });
      await n.updateComplete;
      roles[status] = n.shadowRoot.querySelector('.toast').getAttribute('role');
    }

    expect(roles).toEqual({ default: 'status', primary: 'status', success: 'status', warning: 'alert', danger: 'alert' });
  });

  it('emits ui-shown once it appeared', async () => {
    const onShown = vi.fn();
    document.addEventListener('ui-shown', onShown);
    const n = notify('Hola');

    await settle(n);
    document.removeEventListener('ui-shown', onShown);

    expect(onShown).toHaveBeenCalledOnce();
    expect(onShown.mock.calls[0][0].target).toBe(n);
  });

  describe('closing', () => {
    it('closes by itself after the timeout, resolving `closed` with "timeout"', async () => {
      const n = notify({ message: 'x', timeout: 1000 });
      await settle(n);

      await vi.advanceTimersByTimeAsync(999);
      expect(n.isConnected).toBe(true);

      await vi.advanceTimersByTimeAsync(1);
      await expect(n.closed).resolves.toBe('timeout');
      expect(n.isConnected).toBe(false);
    });

    it('never closes by itself with timeout 0', async () => {
      const n = notify({ message: 'x', timeout: 0 });
      await settle(n);

      await vi.advanceTimersByTimeAsync(60_000);

      expect(n.isConnected).toBe(true);
      expect(n.shadowRoot.querySelector('.progress')).toBeNull();
    });

    it('pauses the timer while hovered or focused, keeping the remaining time', async () => {
      const n = notify({ message: 'x', timeout: 1000 });
      await settle(n);
      await vi.advanceTimersByTimeAsync(600);

      n.dispatchEvent(new Event('pointerenter'));
      await vi.advanceTimersByTimeAsync(5000);
      expect(n.isConnected).toBe(true);
      expect(n.paused).toBe(true);

      n.dispatchEvent(new Event('pointerleave'));
      await vi.advanceTimersByTimeAsync(399);
      expect(n.isConnected).toBe(true); // le quedaban 400ms

      await vi.advanceTimersByTimeAsync(1);
      await expect(n.closed).resolves.toBe('timeout');
    });

    it('pauses with the focus inside', async () => {
      const n = notify({ message: 'x', timeout: 1000 });
      await settle(n);

      n.dispatchEvent(new Event('focusin'));
      await vi.advanceTimersByTimeAsync(5000);

      expect(n.isConnected).toBe(true);
    });

    it('stays paused while the pointer or the focus remains (both must leave)', async () => {
      const n = notify({ message: 'x', timeout: 1000 });
      await settle(n);

      n.dispatchEvent(new Event('pointerenter'));
      n.dispatchEvent(new Event('focusin'));
      n.dispatchEvent(new Event('pointerleave')); // el foco sigue dentro
      await vi.advanceTimersByTimeAsync(5000);
      expect(n.isConnected).toBe(true);
      expect(n.paused).toBe(true);

      n.dispatchEvent(new FocusEvent('focusout', { relatedTarget: document.body }));
      await vi.advanceTimersByTimeAsync(1000);

      await expect(n.closed).resolves.toBe('timeout');
    });

    it('does not close by itself again after a cancelled timeout', async () => {
      const n = notify({ message: 'x', timeout: 1000 });
      await settle(n);
      n.addEventListener('ui-before-hide', (event) => event.preventDefault());

      await vi.advanceTimersByTimeAsync(1000);
      expect(n.isConnected).toBe(true);

      // Antes el temporizador quedaba corrupto: al mover el ratón se cerraba de golpe
      n.dispatchEvent(new Event('pointerenter'));
      n.dispatchEvent(new Event('pointerleave'));
      await vi.advanceTimersByTimeAsync(60_000);

      expect(n.isConnected).toBe(true);
    });

    // Si el ratón entra y sale mientras aún está apareciendo, no debe quedar un temporizador huérfano
    it('does not close while paused when the pointer left during the entrance', async () => {
      const n = notify({ message: 'x', timeout: 1000 });
      n.dispatchEvent(new Event('pointerenter'));
      n.dispatchEvent(new Event('pointerleave'));
      await settle(n);

      await vi.advanceTimersByTimeAsync(500);
      n.dispatchEvent(new Event('pointerenter'));
      await vi.advanceTimersByTimeAsync(5000);

      expect(n.isConnected).toBe(true);
    });

    it('closes with the button, with Escape and with close()', async () => {
      const a = notify({ message: 'a', timeout: 0 });
      const b = notify({ message: 'b', timeout: 0 });
      const c = notify({ message: 'c', timeout: 0 });
      await Promise.all([a, b, c].map(settle));

      a.shadowRoot.querySelector('.close').click();
      b.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      c.close();

      await expect(Promise.all([a.closed, b.closed, c.closed])).resolves.toEqual(['button', 'escape', 'api']);
    });

    it('can hide the close button', async () => {
      const n = notify({ message: 'x', closable: false });
      await n.updateComplete;

      expect(n.shadowRoot.querySelector('.close')).toBeNull();
    });

    it('can be prevented from closing (ui-before-hide is cancelable)', async () => {
      const n = notify({ message: 'x', timeout: 0 });
      await settle(n);
      n.addEventListener('ui-before-hide', (e) => e.preventDefault(), { once: true });

      await expect(n.close()).resolves.toBe(false);
      expect(n.isConnected).toBe(true);
    });

    it('emits ui-hidden with the reason after being removed', async () => {
      const n = notify({ message: 'x', timeout: 0 });
      await settle(n);
      const onHidden = vi.fn((e) => e.detail.reason);
      document.addEventListener('ui-hidden', onHidden); // se puede escuchar globalmente

      await n.close();
      document.removeEventListener('ui-hidden', onHidden);

      expect(onHidden.mock.results[0].value).toBe('api');
      expect(n.isConnected).toBe(false);
    });

    it('closes only once even if asked several times', async () => {
      const n = notify({ message: 'x', timeout: 0 });
      await settle(n);
      const onBeforeHide = vi.fn();
      n.addEventListener('ui-before-hide', onBeforeHide);

      await Promise.all([n.close(), n.close(), n.close()]);

      expect(onBeforeHide).toHaveBeenCalledOnce();
    });

    it('removes the empty stack when its last notification leaves', async () => {
      const n = notify({ message: 'x', timeout: 0 });
      await settle(n);

      await n.close();
      // happy-dom no emite slotchange al quitar el hijo: se simula
      document.querySelector('ui-notification-stack')?.shadowRoot.querySelector('slot').dispatchEvent(new Event('slotchange'));

      expect(stacks()).toHaveLength(0);
    });
  });

  describe('closeAll()', () => {
    it('closes everything, or only one group', async () => {
      const a = notify({ message: 'a', group: 'forms', timeout: 0 });
      const b = notify({ message: 'b', group: 'forms', timeout: 0 });
      const c = notify({ message: 'c', group: 'chat', timeout: 0 });
      await Promise.all([a, b, c].map(settle));

      await closeAll('forms');
      expect(notifications().map((n) => n.group)).toEqual(['chat']);

      await closeAll();
      expect(notifications()).toHaveLength(0);
    });
  });
});
