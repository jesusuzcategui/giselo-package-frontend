// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest';
import '../../../src/components/molecules/ui-code-block.js';

const MARKUP = '<ui-button variant="primary">Guardar</ui-button>';

async function mount(attributes = '', inner = '') {
  document.body.innerHTML = `<ui-code-block ${attributes}>${inner}</ui-code-block>`;
  const el = document.querySelector('ui-code-block');
  await el.updateComplete;
  return el;
}

const shownCode = (el) => el.shadowRoot.querySelector('pre code').textContent;
const copyButton = (el) => el.shadowRoot.querySelector('ui-button.copy');

// Pulsa el <button> real de ui-button y deja pasar los microtareas de la copia
async function clickCopy(el) {
  const button = copyButton(el);
  await button.updateComplete;
  button.shadowRoot.querySelector('button').click();
  await Promise.resolve();
  await Promise.resolve();
  await el.updateComplete;
  return button;
}

function withClipboard(writeText) {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true, writable: true });
}

describe('<ui-code-block>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.useRealTimers();
    vi.restoreAllMocks();
    delete navigator.clipboard;
    delete document.execCommand;
  });

  it('shows the code given as a property, as text', async () => {
    const el = await mount('language="html"');
    el.code = MARKUP;
    await el.updateComplete;

    expect(shownCode(el)).toBe(MARKUP);
    expect(el.shadowRoot.querySelector('pre code').querySelector('ui-button')).toBeNull(); // no se interpreta como HTML
    expect(el.shadowRoot.querySelector('.language').textContent).toBe('html');
  });

  it('falls back to the text inside the tag, without painting it twice', async () => {
    const el = await mount('', '&lt;ui-button&gt;Guardar&lt;/ui-button&gt;');

    expect(shownCode(el)).toBe('<ui-button>Guardar</ui-button>');
    expect(el.shadowRoot.querySelector('slot')).toBeNull();
  });

  it('leaves the header without a language label when there is none', async () => {
    const el = await mount();

    expect(el.shadowRoot.querySelector('.language')).toBeNull();
  });

  it('copies with the clipboard API, announces it and emits ui-copy', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    withClipboard(writeText);
    const el = await mount('language="html"');
    el.code = MARKUP;
    await el.updateComplete;
    const copied = vi.fn();
    el.addEventListener('ui-copy', copied);

    const button = await clickCopy(el);

    expect(writeText).toHaveBeenCalledWith(MARKUP);
    expect(copied).toHaveBeenCalledOnce();
    expect(copied.mock.calls[0][0].detail).toEqual({ code: MARKUP });
    expect(button.textContent.trim()).toBe('Copiado');
    expect(el.shadowRoot.querySelector('[role="status"]').textContent).toBe('Copiado');
  });

  it('goes back to "Copiar" after two seconds', async () => {
    vi.useFakeTimers();
    withClipboard(vi.fn().mockResolvedValue(undefined));
    const el = await mount();
    el.code = MARKUP;
    await el.updateComplete;

    const button = await clickCopy(el);
    expect(button.textContent.trim()).toBe('Copiado');

    vi.advanceTimersByTime(2000);
    await el.updateComplete;

    expect(button.textContent.trim()).toBe('Copiar');
  });

  it('accepts custom labels', async () => {
    withClipboard(vi.fn().mockResolvedValue(undefined));
    const el = await mount('copy-label="Copy" copied-label="Copied"');
    el.code = MARKUP;
    await el.updateComplete;

    const button = await clickCopy(el);

    expect(button.textContent.trim()).toBe('Copied');
  });

  // Sin API de portapapeles (contexto no seguro): textarea + execCommand
  it('falls back to execCommand when there is no clipboard API', async () => {
    const execCommand = vi.fn(() => true);
    // happy-dom no trae execCommand: se define solo para este test
    Object.defineProperty(document, 'execCommand', { value: execCommand, configurable: true, writable: true });
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true, writable: true });
    const el = await mount();
    el.code = MARKUP;
    await el.updateComplete;

    const button = await clickCopy(el);

    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(button.textContent.trim()).toBe('Copiado');
    expect(document.querySelector('textarea')).toBeNull(); // el textarea auxiliar se retira
  });

  it('warns instead of saying "Copiado" when the copy fails', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    withClipboard(vi.fn().mockRejectedValue(new Error('sin permiso')));
    const el = await mount();
    el.code = MARKUP;
    await el.updateComplete;
    const copied = vi.fn();
    el.addEventListener('ui-copy', copied);

    const button = await clickCopy(el);

    expect(warn).toHaveBeenCalled();
    expect(copied).not.toHaveBeenCalled();
    expect(button.textContent.trim()).toBe('Copiar');
  });

  // El <pre> con desbordamiento se puede desplazar con el teclado
  it('makes the scrollable code focusable', async () => {
    const el = await mount('language="js"');

    expect(el.shadowRoot.querySelector('pre').getAttribute('tabindex')).toBe('0');
    expect(el.shadowRoot.querySelector('pre').getAttribute('aria-label')).toBe('Código js');
  });

  it('accepts a custom accessible name for the code, in another language', async () => {
    const el = await mount('language="js" code-label="Code"');

    expect(el.shadowRoot.querySelector('pre').getAttribute('aria-label')).toBe('Code js');
  });
});
