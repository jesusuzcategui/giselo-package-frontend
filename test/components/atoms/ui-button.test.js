// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest';
import '../../../src/components/atoms/ui-button.js';

async function mount(markup) {
  document.body.innerHTML = markup;
  const el = document.querySelector('ui-button');
  await el.updateComplete;
  return el;
}

function innerButton(el) {
  return el.shadowRoot.querySelector('button');
}

describe('<ui-button>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('has sensible defaults reflected as attributes', async () => {
    const el = await mount('<ui-button>Guardar</ui-button>');

    expect(el.getAttribute('variant')).toBe('default');
    expect(el.getAttribute('size')).toBe('default');
    expect(el.getAttribute('text-case')).toBe('upper');
    expect(el.getAttribute('type')).toBe('button');
  });

  it('lets the user choose the text case', async () => {
    const el = await mount('<ui-button text-case="none">Guardar</ui-button>');

    expect(el.textCase).toBe('none');
  });

  it('disables the inner button', async () => {
    const el = await mount('<ui-button disabled>Guardar</ui-button>');

    expect(innerButton(el).disabled).toBe(true);
  });

  it('submits its form when type="submit"', async () => {
    const el = await mount('<form><ui-button type="submit">Enviar</ui-button></form>');
    const form = document.querySelector('form');
    const requestSubmit = vi.spyOn(form, 'requestSubmit').mockImplementation(() => {});

    innerButton(el).click();

    expect(requestSubmit).toHaveBeenCalledOnce();
  });

  // Sin remitente, el botón no puede aportar su name/value al envío (como un <button> nativo)
  it('passes itself as the submitter, with its name and value', async () => {
    const el = await mount('<form><ui-button type="submit" name="accion" value="guardar">Enviar</ui-button></form>');
    const form = document.querySelector('form');
    const requestSubmit = vi.spyOn(form, 'requestSubmit').mockImplementation(() => {});

    innerButton(el).click();

    expect(requestSubmit).toHaveBeenCalledWith(el);
    expect([el.name, el.value]).toEqual(['accion', 'guardar']);
    expect(el.getAttribute('value')).toBe('guardar'); // el navegador lee los atributos
  });

  it('is disabled by an ancestor fieldset, without touching its own disabled state', async () => {
    const el = await mount('<fieldset disabled><ui-button>Guardar</ui-button></fieldset>');

    el.formDisabledCallback(true);
    await el.updateComplete;
    expect(innerButton(el).disabled).toBe(true);
    expect(el.disabled).toBe(false);
    expect(el.hasAttribute('data-form-disabled')).toBe(true);

    el.formDisabledCallback(false);
    await el.updateComplete;
    expect(innerButton(el).disabled).toBe(false);
    expect(el.hasAttribute('data-form-disabled')).toBe(false);
  });

  it('keeps its own disabled attribute when the fieldset is re-enabled', async () => {
    const el = await mount('<fieldset disabled><ui-button disabled>Guardar</ui-button></fieldset>');

    el.formDisabledCallback(true);
    el.formDisabledCallback(false);
    await el.updateComplete;

    expect(innerButton(el).disabled).toBe(true);
  });

  it('resets its form when type="reset"', async () => {
    const el = await mount('<form><ui-button type="reset">Limpiar</ui-button></form>');
    const form = document.querySelector('form');
    const reset = vi.spyOn(form, 'reset');

    innerButton(el).click();

    expect(reset).toHaveBeenCalledOnce();
  });

  it('does nothing to the form with the default type="button"', async () => {
    const el = await mount('<form><ui-button>Acción</ui-button></form>');
    const form = document.querySelector('form');
    const requestSubmit = vi.spyOn(form, 'requestSubmit').mockImplementation(() => {});
    const reset = vi.spyOn(form, 'reset');

    innerButton(el).click();

    expect(requestSubmit).not.toHaveBeenCalled();
    expect(reset).not.toHaveBeenCalled();
  });
});

describe('<ui-button> accessible name', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('passes label to the inner button (needed for icon-only buttons)', async () => {
    document.body.innerHTML = '<ui-button label="Eliminar"><ui-icon name="trash-2"></ui-icon></ui-button>';
    const el = document.querySelector('ui-button');
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('button').getAttribute('aria-label')).toBe('Eliminar');
  });

  it('has no aria-label without label (its text is the name)', async () => {
    document.body.innerHTML = '<ui-button>Guardar</ui-button>';
    const el = document.querySelector('ui-button');
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('button').hasAttribute('aria-label')).toBe(false);
  });
});
