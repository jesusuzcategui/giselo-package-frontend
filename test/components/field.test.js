// @vitest-environment happy-dom
// Comportamiento común de los campos: obligatorio, ayuda, error y label oculto,
// con su conexión ARIA (aria-describedby, aria-invalid, aria-live).
import { describe, it, expect, afterEach } from 'vitest';
import '../../src/components/atoms/ui-input.js';
import '../../src/components/atoms/ui-checkbox.js';
import '../../src/components/atoms/ui-switch.js';
import '../../src/components/molecules/ui-select.js';
import '../../src/components/molecules/ui-radio-group.js';

const FIELDS = [
  { tag: 'ui-input', control: 'input', label: 'label' },
  { tag: 'ui-select', control: '.field', label: '#label' },
  { tag: 'ui-radio-group', control: '[role="radiogroup"]', label: '#label', content: '<ui-radio value="a">A</ui-radio>' },
  { tag: 'ui-checkbox', control: 'input.native', label: '.text' },
  { tag: 'ui-switch', control: 'input.native', label: '.text' },
];

async function mount({ tag, content = '' }, attributes = '', inner = '') {
  const text = tag === 'ui-checkbox' || tag === 'ui-switch' ? 'Acepto' : '';
  document.body.innerHTML = `<${tag} label="Campo" ${attributes}>${text}${content}${inner}</${tag}>`;
  const el = document.querySelector(tag);
  await el.updateComplete;
  return el;
}

const $ = (el, selector) => el.shadowRoot.querySelector(selector);

describe.each(FIELDS)('<$tag> field', (field) => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('shows a visual * for required fields, hidden from screen readers', async () => {
    const el = await mount(field, 'required');
    const mark = $(el, `${field.label} .required`);

    expect(mark.textContent).toBe('*');
    expect(mark.getAttribute('aria-hidden')).toBe('true');
  });

  it('has no * when not required', async () => {
    const el = await mount(field);

    expect($(el, '.required')).toBeNull();
  });

  it('describes the control with the help text', async () => {
    const el = await mount(field, 'help="Para qué sirve este campo"');

    expect($(el, '#help').hidden).toBe(false);
    expect($(el, '#help').textContent).toBe('Para qué sirve este campo');
    expect($(el, field.control).getAttribute('aria-describedby')).toBe('help');
  });

  it('accepts rich help content in slot="help"', async () => {
    const el = await mount(field, '', '<span slot="help">Ayuda <a href="/docs">con enlace</a></span>');

    expect($(el, '#help').hidden).toBe(false);
    expect($(el, field.control).getAttribute('aria-describedby')).toBe('help');
  });

  it('has no help area nor description without help', async () => {
    const el = await mount(field);

    expect($(el, '#help').hidden).toBe(true);
    expect($(el, field.control).hasAttribute('aria-describedby')).toBe(false);
  });

  it('marks the control invalid and describes it with the error', async () => {
    const el = await mount(field, 'help="Ayuda" error="Este campo es obligatorio"');
    const control = $(el, field.control);

    expect($(el, '#error').textContent).toContain('Este campo es obligatorio');
    expect(control.getAttribute('aria-invalid')).toBe('true');
    expect(control.getAttribute('aria-describedby')).toBe('help error');
  });

  it('announces errors through a live region that exists before the error', async () => {
    const el = await mount(field);
    const region = $(el, '#error');

    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(region.textContent.trim()).toBe('');

    el.error = 'Revisa este campo';
    await el.updateComplete;

    expect($(el, '#error')).toBe(region); // la misma región, ahora con el mensaje
    expect(region.textContent).toContain('Revisa este campo');
  });

  it('becomes valid-looking again when the error is cleared', async () => {
    const el = await mount(field, 'error="Error"');

    el.error = '';
    await el.updateComplete;

    expect($(el, field.control).hasAttribute('aria-invalid')).toBe(false);
    expect($(el, field.control).hasAttribute('aria-describedby')).toBe(false);
  });
});

describe.each(FIELDS.filter(({ tag }) => !['ui-checkbox', 'ui-switch'].includes(tag)))('<$tag> label', (field) => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('can hide the label visually while keeping it for screen readers', async () => {
    const el = await mount(field, 'hide-label');
    const label = $(el, field.label);

    expect(label.textContent).toContain('Campo');
    expect(label.classList.contains('visually-hidden')).toBe(true);
  });
});
