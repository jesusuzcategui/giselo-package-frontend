// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest';
import '../../src/pages/docs-page.js';
import '../../src/pages/atomic-design-page.js';

const SECTION_COUNT = 18;

async function mount(tag) {
  const el = document.createElement(tag);
  document.body.append(el);
  await el.updateComplete;
  // El catálogo pinta sus secciones de forma progresiva: se espera a que estén todas
  if (tag === 'atomic-design-page') {
    await vi.waitFor(() => expect(el.shadowRoot.querySelectorAll('section')).toHaveLength(SECTION_COUNT));
    await el.updateComplete;
  }
  return el;
}

describe('<docs-page>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('links to the atomic design catalog', async () => {
    const el = await mount('docs-page');
    const link = el.shadowRoot.querySelector('a.card');

    expect(link.getAttribute('href')).toBe('/docs/atomic-design');
    expect(link.textContent).toContain('Atomic design');
  });

  // Sin marcadores, algunos lectores de pantalla dejan de anunciarla como lista
  it('keeps the list semantics of the sections without markers', async () => {
    const el = await mount('docs-page');

    expect(el.shadowRoot.querySelector('ul.sections').getAttribute('role')).toBe('list');
  });
});

describe('<atomic-design-page>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders the first sections at once and the rest progressively', async () => {
    const el = document.createElement('atomic-design-page');
    document.body.append(el);
    await el.updateComplete;

    const first = el.shadowRoot.querySelectorAll('section').length;
    expect(first).toBeLessThan(SECTION_COUNT);
    expect(el.shadowRoot.querySelector('ui-heading[level="1"]').textContent).toBe('Atomic design');

    await vi.waitFor(() => expect(el.shadowRoot.querySelectorAll('section')).toHaveLength(SECTION_COUNT));
  });

  it('shows a section for each part of the system', async () => {
    const el = await mount('atomic-design-page');
    const titles = [...el.shadowRoot.querySelectorAll('section > ui-heading')].map((h) => h.textContent);

    expect(titles).toEqual([
      'Tokens',
      'Layout · Container y grid',
      'Átomos · Texto',
      'Átomos · Display',
      'Átomos · Icono',
      'Átomos · Botones',
      'Átomos · Inputs',
      'Átomos · Checkbox, switch y radio',
      'Átomos · Imagen',
      'Átomos y moléculas · Skeleton',
      'Moléculas · Selector',
      'Organismos · Card',
      'Organismos · Carrusel',
      'Organismos · Drawer',
      'Organismos · Modal',
      'Organismos · Navbar',
      'Organismos · Notificaciones',
      'Formulario',
    ]);
  });

  it('renders every heading level and button variant', async () => {
    const el = await mount('atomic-design-page');
    const levels = [...el.shadowRoot.querySelectorAll('.preview > ui-heading')].map((h) => h.level);
    const variants = new Set([...el.shadowRoot.querySelectorAll('ui-button')].map((b) => b.variant));

    expect(levels).toEqual([1, 2, 3, 4, 5, 6]);
    expect([...variants]).toEqual(expect.arrayContaining(['default', 'primary', 'secondary', 'danger', 'text']));
  });

  it('passes the options to the selectors', async () => {
    const el = await mount('atomic-design-page');
    const country = el.shadowRoot.querySelector('ui-select[searchable]');

    expect(country.options.length).toBe(20);
    expect(country.options).toContainEqual({ value: 'república-dominicana', label: 'República Dominicana' });
  });

  it('shows the errors next to each field when the demo form is invalid', async () => {
    const el = await mount('atomic-design-page');
    const form = el.shadowRoot.querySelector('#demo-form');
    const output = () => el.shadowRoot.querySelector('[data-testid="form-output"]');

    form.dispatchEvent(new Event('submit', { cancelable: true }));
    await el.updateComplete;

    expect(output()).toBeNull();
    expect(form.querySelector('[name="nombre"]').error).toBe('Este campo es obligatorio.');
    expect(form.querySelector('[name="terminos"]').error).toBe('Este campo es obligatorio.');
  });

  it('shows the submitted data when valid and clears data and errors on reset', async () => {
    const el = await mount('atomic-design-page');
    const form = el.shadowRoot.querySelector('#demo-form');
    const output = () => el.shadowRoot.querySelector('[data-testid="form-output"]');
    const fields = [...form.querySelectorAll('ui-input, ui-select, ui-radio-group, ui-checkbox, ui-switch')];

    fields[0].error = 'Error previo';
    fields.forEach((field) => Object.defineProperty(field, 'validity', { value: { valid: true } }));
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    await el.updateComplete;
    expect(output()).not.toBeNull();
    expect(fields[0].error).toBe('');

    fields[1].error = 'Otro error';
    form.dispatchEvent(new Event('reset'));
    await el.updateComplete;
    expect(output()).toBeNull();
    expect(fields[1].error).toBe('');
  });
});
