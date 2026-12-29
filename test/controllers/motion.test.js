// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { play, finished, lockScroll, unlockScroll, deepActiveElement, DURATION } from '../../src/controllers/motion.js';

describe('play / finished', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('returns null when the element cannot animate', () => {
    expect(play({}, [])).toBeNull();
    expect(play(null, [])).toBeNull();
  });

  it('animates with the system duration and keeps the final state', () => {
    const element = { animate: vi.fn(() => 'animation') };
    vi.stubGlobal('matchMedia', () => ({ matches: false }));

    expect(play(element, [{ opacity: 0 }, { opacity: 1 }], { id: 'x' })).toBe('animation');
    expect(element.animate).toHaveBeenCalledWith([{ opacity: 0 }, { opacity: 1 }], expect.objectContaining({ duration: DURATION, fill: 'forwards', id: 'x' }));
  });

  it('uses 0ms when the user prefers reduced motion', () => {
    const element = { animate: vi.fn() };
    vi.stubGlobal('matchMedia', () => ({ matches: true }));

    play(element, []);

    expect(element.animate).toHaveBeenCalledWith([], expect.objectContaining({ duration: 0 }));
  });

  it('uses 0ms when <html> or an ancestor has data-motion="off"', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    const animate = vi.fn();

    document.documentElement.dataset.motion = 'off';
    play({ animate }, []);
    expect(animate).toHaveBeenLastCalledWith([], expect.objectContaining({ duration: 0 }));
    delete document.documentElement.dataset.motion;

    const wrapper = document.createElement('div');
    wrapper.dataset.motion = 'off';
    const child = document.createElement('span');
    wrapper.append(child);
    child.animate = animate;
    play(child, []);
    expect(animate).toHaveBeenLastCalledWith([], expect.objectContaining({ duration: 0 }));

    const free = document.createElement('span');
    free.animate = animate;
    play(free, []);
    expect(animate).toHaveBeenLastCalledWith([], expect.objectContaining({ duration: DURATION }));
  });

  it('keeps 0ms with reduced motion even if a longer duration is requested', () => {
    const element = { animate: vi.fn() };
    vi.stubGlobal('matchMedia', () => ({ matches: true }));

    play(element, [], { duration: 2000 });

    expect(element.animate).toHaveBeenCalledWith([], expect.objectContaining({ duration: 0 }));
  });

  it('accepts a custom duration without reduced motion', () => {
    const element = { animate: vi.fn() };
    vi.stubGlobal('matchMedia', () => ({ matches: false }));

    play(element, [], { duration: 2000 });

    expect(element.animate).toHaveBeenCalledWith([], expect.objectContaining({ duration: 2000 }));
  });

  it('waits for every animation, ignoring nulls and cancelled ones', async () => {
    const ok = { finished: Promise.resolve() };
    const cancelled = { finished: Promise.reject(new Error('AbortError')) };

    await expect(finished(ok, null, cancelled)).resolves.toBeUndefined();
  });

  it('ignores arguments without a finished promise', async () => {
    await expect(finished({}, { finished: undefined })).resolves.toBeUndefined();
  });
});

describe('lockScroll / unlockScroll', () => {
  it('blocks the page scroll until every lock is released', () => {
    const root = document.documentElement;
    root.style.overflow = 'auto';

    lockScroll();
    lockScroll();
    expect(root.style.overflow).toBe('hidden');

    unlockScroll();
    expect(root.style.overflow).toBe('hidden'); // aún queda un bloqueo

    unlockScroll();
    expect(root.style.overflow).toBe('auto');
  });

  it('ignores extra unlocks', () => {
    expect(() => unlockScroll()).not.toThrow();
  });

  it('leaves the lock counter untouched if the DOM access fails', () => {
    const root = document.documentElement;
    root.style.overflow = 'auto';
    const getter = vi.spyOn(document, 'documentElement', 'get').mockImplementation(() => {
      throw new Error('sin DOM');
    });

    expect(() => lockScroll()).toThrow();
    getter.mockRestore();

    lockScroll();
    expect(root.style.overflow).toBe('hidden');
    unlockScroll();
    expect(root.style.overflow).toBe('auto'); // con el contador corrupto, este unlock se ignoraría
  });
});

describe('deepActiveElement', () => {
  it('finds the focused element inside shadow roots', () => {
    const host = document.createElement('div');
    host.attachShadow({ mode: 'open' }).innerHTML = '<button>Dentro</button>';
    document.body.append(host);

    host.shadowRoot.querySelector('button').focus();

    expect(deepActiveElement()).toBe(host.shadowRoot.querySelector('button'));
    host.remove();
  });
});
