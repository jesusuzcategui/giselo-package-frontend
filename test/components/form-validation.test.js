// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { validateForm, clearErrorsOnInput, errorFor, MESSAGES } from '../../src/components/form-validation.js';
import '../../src/components/atoms/ui-input.js';
import '../../src/components/atoms/ui-checkbox.js';
import '../../src/components/molecules/ui-radio-group.js';

async function mountForm() {
  document.body.innerHTML = `
    <form novalidate>
      <ui-input name="nombre" label="Nombre" required></ui-input>
      <ui-input name="email" label="Email" type="email"></ui-input>
      <ui-radio-group name="plan" label="Plan" required>
        <ui-radio value="free">Gratis</ui-radio>
        <ui-radio value="pro">Pro</ui-radio>
      </ui-radio-group>
      <ui-checkbox name="terminos" required>Acepto</ui-checkbox>
    </form>`;
  const form = document.querySelector('form');
  const fields = [...form.querySelectorAll('ui-input, ui-radio-group, ui-checkbox')];
  await Promise.all(fields.map((field) => field.updateComplete));
  await Promise.all([...form.querySelectorAll('ui-radio')].map((radio) => radio.updateComplete));
  return { form, byName: (name) => form.querySelector(`[name="${name}"]`) };
}

async function type(field, text) {
  const input = field.shadowRoot.querySelector('input');
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await field.updateComplete;
}

describe('errorFor', () => {
  it('returns the message of the first failing reason', () => {
    expect(errorFor({ valueMissing: true })).toBe(MESSAGES.valueMissing);
    expect(errorFor({ typeMismatch: true })).toBe(MESSAGES.typeMismatch);
    expect(errorFor({ valid: true })).toBe('');
  });

  it('accepts custom messages', () => {
    expect(errorFor({ valueMissing: true }, { valueMissing: '¡Falta!' })).toBe('¡Falta!');
  });

  // Un mapa parcial no desactiva las demás restricciones: la que falla sigue teniendo mensaje
  it('still reports the other constraints with a partial message map', () => {
    expect(errorFor({ typeMismatch: true }, { valueMissing: '¡Falta!' })).toBe(MESSAGES.typeMismatch);
    expect(errorFor({ valueMissing: true }, { valueMissing: '¡Falta!' })).toBe('¡Falta!');
  });
});

describe('validateForm', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('marks every invalid field with its message and returns false', async () => {
    const { form, byName } = await mountForm();

    expect(validateForm(form)).toBe(false);

    expect(byName('nombre').error).toBe(MESSAGES.valueMissing);
    expect(byName('plan').error).toBe(MESSAGES.valueMissing);
    expect(byName('terminos').error).toBe(MESSAGES.valueMissing);
    expect(byName('email').error).toBe(''); // opcional y vacío: válido
  });

  it('moves the focus to the first invalid field', async () => {
    const { form, byName } = await mountForm();
    const focus = vi.spyOn(byName('nombre'), 'focus');

    validateForm(form);

    expect(focus).toHaveBeenCalledOnce();
  });

  it('focuses the reachable radio when the first invalid field is a radio group', async () => {
    const { form, byName } = await mountForm();
    await type(byName('nombre'), 'Ana');
    const firstRadio = byName('plan').querySelector('ui-radio');
    const focus = vi.spyOn(firstRadio, 'focus');

    validateForm(form);

    expect(focus).toHaveBeenCalledOnce();
  });

  it('treats a missing form as having no fields', () => {
    expect(validateForm(null)).toBe(true);
  });

  it('returns true and clears the errors when everything is valid', async () => {
    const { form, byName } = await mountForm();
    validateForm(form);

    await type(byName('nombre'), 'Ana');
    byName('plan').querySelector('[value="pro"]').click();
    const checkbox = byName('terminos');
    const native = checkbox.shadowRoot.querySelector('input');
    native.checked = true;
    native.dispatchEvent(new Event('change'));
    await Promise.all([byName('plan').updateComplete, checkbox.updateComplete]);

    expect(validateForm(form)).toBe(true);
    expect([byName('nombre'), byName('plan'), byName('terminos')].map((field) => field.error)).toEqual(['', '', '']);
  });
});

describe('clearErrorsOnInput', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('clears the error of a field as soon as it becomes valid', async () => {
    const { form, byName } = await mountForm();
    clearErrorsOnInput(form);
    validateForm(form);

    await type(byName('nombre'), 'Ana');

    await vi.waitFor(() => expect(byName('nombre').error).toBe(''));
    expect(byName('plan').error).toBe(MESSAGES.valueMissing); // los demás no cambian
  });

  it('keeps the error while the field is still invalid', async () => {
    const { form, byName } = await mountForm();
    clearErrorsOnInput(form);
    validateForm(form);

    await type(byName('nombre'), '');
    await new Promise((resolve) => setTimeout(resolve));

    expect(byName('nombre').error).toBe(MESSAGES.valueMissing);
  });

  it('can be undone', async () => {
    const { form, byName } = await mountForm();
    const stop = clearErrorsOnInput(form);
    validateForm(form);
    stop();

    await type(byName('nombre'), 'Ana');
    await new Promise((resolve) => setTimeout(resolve));

    expect(byName('nombre').error).toBe(MESSAGES.valueMissing);
  });

  it('updates the message when the reason changes while the field stays invalid', async () => {
    document.body.innerHTML = '<form novalidate><ui-input name="email" type="email" required></ui-input></form>';
    const form = document.querySelector('form');
    const field = form.querySelector('ui-input');
    await field.updateComplete;
    clearErrorsOnInput(form);
    validateForm(form);
    expect(field.error).toBe(MESSAGES.valueMissing);

    await type(field, 'no-es-un-email');
    await vi.waitFor(() => expect(field.error).toBe(MESSAGES.typeMismatch));

    await type(field, '');
    await vi.waitFor(() => expect(field.error).toBe(MESSAGES.valueMissing));
  });

  // Si la promesa se quedara rechazada sin capturar, Vitest lo reportaría como error de la ejecución
  it('does not leave a rejected promise if the field fails to render', async () => {
    const { form, byName } = await mountForm();
    clearErrorsOnInput(form);
    validateForm(form);
    const field = byName('nombre');
    Object.defineProperty(field, 'updateComplete', { configurable: true, get: () => Promise.reject(new Error('render')) });

    const input = field.shadowRoot.querySelector('input');
    input.value = 'Ana';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await new Promise((resolve) => setTimeout(resolve));

    expect(field.error).toBe(MESSAGES.valueMissing);
  });
});
