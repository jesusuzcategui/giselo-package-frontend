// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { internalsOf } from '../../setup/element-internals.js';
import '../../../src/components/atoms/ui-input.js';

async function mount(markup) {
  document.body.innerHTML = markup;
  const el = document.querySelector('ui-input');
  await el.updateComplete;
  return el;
}

function innerInput(el) {
  return el.shadowRoot.querySelector('input');
}

// Simula que el usuario escribe en el campo
async function type(el, text) {
  const input = innerInput(el);
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await el.updateComplete;
}

describe('<ui-input>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders a label linked to the inner input', async () => {
    const el = await mount('<ui-input label="Email"></ui-input>');
    const label = el.shadowRoot.querySelector('label');

    expect(label.textContent).toBe('Email');
    expect(label.getAttribute('for')).toBe(innerInput(el).id);
  });

  it('uses the placeholder as accessible name when there is no label', async () => {
    const el = await mount('<ui-input placeholder="Buscar"></ui-input>');

    expect(el.shadowRoot.querySelector('label')).toBeNull();
    expect(innerInput(el).getAttribute('aria-label')).toBe('Buscar');
  });

  it('updates its value and the form value when the user types', async () => {
    const el = await mount('<ui-input name="email"></ui-input>');

    await type(el, 'ana@mail.com');

    expect(el.value).toBe('ana@mail.com');
    expect(internalsOf(el).value).toBe('ana@mail.com');
  });

  it('re-dispatches change from the host', async () => {
    const el = await mount('<ui-input></ui-input>');
    const onChange = vi.fn();
    el.addEventListener('change', onChange);

    innerInput(el).dispatchEvent(new Event('change'));

    expect(onChange).toHaveBeenCalledOnce();
  });

  it('reports valueMissing when required and empty, and becomes valid after typing', async () => {
    const el = await mount('<ui-input required></ui-input>');

    expect(el.validity.valueMissing).toBe(true);
    expect(el.validity.valid).toBe(false);

    await type(el, 'algo');

    expect(el.validity.valid).toBe(true);
  });

  it('restores its initial value on form reset', async () => {
    const el = await mount('<ui-input value="inicial"></ui-input>');
    await type(el, 'cambiado');

    el.formResetCallback();
    await el.updateComplete;

    expect(el.value).toBe('inicial');
    expect(innerInput(el).value).toBe('inicial');
  });

  it('disables the inner input', async () => {
    const el = await mount('<ui-input disabled></ui-input>');

    expect(innerInput(el).disabled).toBe(true);
  });

  it('marks the inner input as aria-invalid when invalid', async () => {
    const el = await mount('<ui-input invalid></ui-input>');

    expect(innerInput(el).getAttribute('aria-invalid')).toBe('true');
  });

  it('clears its error state on form reset', async () => {
    const el = await mount('<ui-input required></ui-input>');
    el.error = 'Este campo es obligatorio.';
    el.invalid = true;

    el.formResetCallback();
    await el.updateComplete;

    expect(el.error).toBe('');
    expect(el.invalid).toBe(false);
  });

  // El estado restaurado puede ser null, un File o un FormData: no es el valor de un campo de texto
  it('only restores string state', () => {
    const el = document.createElement('ui-input');

    el.formStateRestoreCallback(null);
    expect(el.value).toBe('');

    el.formStateRestoreCallback(new FormData());
    expect(el.value).toBe('');

    el.formStateRestoreCallback('guardado');
    expect(el.value).toBe('guardado');
  });

  it('reports fresh validity right after a programmatic change, without rendering', async () => {
    const el = await mount('<ui-input required></ui-input>');
    expect(el.validity.valueMissing).toBe(true);

    el.value = 'hola';
    expect(el.validity.valid).toBe(true);

    el.value = '';
    expect(el.validity.valueMissing).toBe(true);
  });

  it('is disabled by an ancestor fieldset, without touching its own disabled state', async () => {
    const el = await mount('<fieldset disabled><ui-input></ui-input></fieldset>');

    el.formDisabledCallback(true);
    await el.updateComplete;
    expect(innerInput(el).disabled).toBe(true);
    expect(el.disabled).toBe(false);

    el.formDisabledCallback(false);
    await el.updateComplete;
    expect(innerInput(el).disabled).toBe(false);
  });

  it('keeps its own disabled attribute when the fieldset is re-enabled', async () => {
    const el = await mount('<fieldset disabled><ui-input disabled></ui-input></fieldset>');

    el.formDisabledCallback(true);
    el.formDisabledCallback(false);
    await el.updateComplete;

    expect(innerInput(el).disabled).toBe(true);
  });
});
