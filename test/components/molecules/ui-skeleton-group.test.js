// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { PRESETS } from '../../../src/components/molecules/ui-skeleton-group.js';

async function mount(attributes = '', inner = '') {
  document.body.innerHTML = `<ui-skeleton-group ${attributes}>${inner}</ui-skeleton-group>`;
  const el = document.querySelector('ui-skeleton-group');
  await el.updateComplete;
  return el;
}

const pieces = (el) => [...el.shadowRoot.querySelectorAll('ui-skeleton')].map((s) => s.getAttribute('variant') ?? 'text');

describe('<ui-skeleton-group>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  // Sin aria-busy: en una región "ocupada" el texto no se anuncia hasta que deje de estarlo, y el grupo se quita
  // al cargar. Quien lo necesite marca con aria-busy el contenedor que lo rodea.
  it('announces the loading once, as a status with hidden text', async () => {
    const el = await mount('preset="card"');
    const status = el.shadowRoot.querySelector('[role="status"]');

    expect(status.hasAttribute('aria-busy')).toBe(false);
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.querySelector('.visually-hidden').textContent).toBe('Cargando…');
  });

  it('accepts a custom label', async () => {
    const el = await mount('preset="list" label="Cargando pedidos…"');

    expect(el.shadowRoot.querySelector('.visually-hidden').textContent).toBe('Cargando pedidos…');
  });

  it('has the card, form, media and list presets', () => {
    expect(PRESETS).toEqual(['card', 'form', 'media', 'list']);
  });

  it('card: image, heading, text and button, with the anatomy of ui-card', async () => {
    const el = await mount('preset="card"');

    expect(pieces(el)).toEqual(['image', 'heading', 'text', 'button']);
    expect([...el.shadowRoot.querySelectorAll('.card > *')].map((n) => n.className || n.getAttribute('variant'))).toEqual([
      'image',
      'card-header',
      'card-body',
      'card-footer',
    ]);
  });

  it('form: one input per count and a button', async () => {
    const el = await mount('preset="form" count="4"');

    expect(pieces(el)).toEqual(['input', 'input', 'input', 'input', 'button']);
  });

  it('media: avatar and two lines per row', async () => {
    const el = await mount('preset="media" count="2"');

    expect(pieces(el)).toEqual(['circle', 'text', 'text', 'circle', 'text', 'text']);
  });

  it('list: count rows with different widths, like real content', async () => {
    const el = await mount('preset="list" count="4"');
    const widths = [...el.shadowRoot.querySelectorAll('ui-skeleton')].map((s) => s.className);

    expect(widths).toHaveLength(4);
    expect(new Set(widths).size).toBe(4);
  });

  it('sizes the rows with stylesheet classes, not inline styles (CSP without unsafe-inline)', async () => {
    const el = await mount('preset="media" count="2"');

    expect([...el.shadowRoot.querySelectorAll('ui-skeleton')].every((s) => s.getAttribute('style') === null)).toBe(true);
  });

  it('warns about an unknown preset instead of leaving an empty group without a hint', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    await mount('preset="cardd"');

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('cardd'));
    warn.mockRestore();
  });

  it.each(['0', 'abc'])('uses at least one item with count="%s"', async (count) => {
    const el = await mount(`preset="form" count="${count}"`);

    expect(pieces(el)).toEqual(['input', 'button']);
  });

  it('wraps custom pieces when there is no preset', async () => {
    const el = await mount('', '<ui-skeleton variant="heading"></ui-skeleton>');

    expect(el.shadowRoot.querySelector('[role="status"] slot')).not.toBeNull();
  });
});
