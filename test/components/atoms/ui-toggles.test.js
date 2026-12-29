// @vitest-environment happy-dom
// Tests compartidos por los controles on/off (heredan de ToggleControl) y los propios de cada uno.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { internalsOf } from '../../setup/element-internals.js';
import '../../../src/components/atoms/ui-checkbox.js';
import '../../../src/components/atoms/ui-switch.js';

async function mount(markup) {
  document.body.innerHTML = markup;
  const el = document.body.querySelector('ui-checkbox, ui-switch');
  await el.updateComplete;
  return el;
}

const nativeOf = (el) => el.shadowRoot.querySelector('input.native');

// Simula el clic del usuario: el navegador cambia `checked` y emite `change`
async function toggle(el) {
  const input = nativeOf(el);
  input.checked = !input.checked;
  input.dispatchEvent(new Event('change'));
  await el.updateComplete;
}

describe.each(['ui-checkbox', 'ui-switch'])('<%s> (ToggleControl)', (tag) => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders a native checkbox with the label text slotted', async () => {
    const el = await mount(`<${tag}>Notificaciones</${tag}>`);

    expect(nativeOf(el).type).toBe('checkbox');
    expect(el.shadowRoot.querySelector('label slot')).not.toBeNull();
  });

  it('sends "on" to the form only while checked', async () => {
    const el = await mount(`<${tag} name="avisos"></${tag}>`);
    expect(internalsOf(el).value).toBeNull();

    await toggle(el);
    expect(el.checked).toBe(true);
    expect(internalsOf(el).value).toBe('on');

    await toggle(el);
    expect(internalsOf(el).value).toBeNull();
  });

  it('sends its custom value when checked', async () => {
    const el = await mount(`<${tag} value="si" checked></${tag}>`);

    expect(internalsOf(el).value).toBe('si');
  });

  it('re-dispatches change from the host', async () => {
    const el = await mount(`<${tag}></${tag}>`);
    const onChange = vi.fn();
    el.addEventListener('change', onChange);

    await toggle(el);

    expect(onChange).toHaveBeenCalledOnce();
  });

  it('is invalid while required and unchecked', async () => {
    const el = await mount(`<${tag} required></${tag}>`);
    expect(el.validity.valueMissing).toBe(true);

    await toggle(el);
    expect(el.validity.valid).toBe(true);
  });

  it('restores its initial state on form reset', async () => {
    const el = await mount(`<${tag} checked></${tag}>`);
    await toggle(el);
    expect(el.checked).toBe(false);

    el.formResetCallback();
    await el.updateComplete;

    expect(el.checked).toBe(true);
    expect(nativeOf(el).checked).toBe(true);
  });

  it('disables the native input', async () => {
    const el = await mount(`<${tag} disabled></${tag}>`);

    expect(nativeOf(el).disabled).toBe(true);
  });

  // `input` sale del Shadow DOM antes que `change`: quien lo escuche debe ver ya el estado nuevo
  it('syncs its state on input, before change', async () => {
    const el = await mount(`<${tag} name="avisos"></${tag}>`);
    const seen = [];
    el.addEventListener('input', () => seen.push([el.checked, internalsOf(el).value]));

    const input = nativeOf(el);
    input.checked = true;
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));

    expect(seen).toEqual([[true, 'on']]);
  });

  it('is disabled by an ancestor fieldset, without touching its own disabled state', async () => {
    const el = await mount(`<fieldset disabled><${tag}></${tag}></fieldset>`);

    el.formDisabledCallback(true);
    await el.updateComplete;
    expect(nativeOf(el).disabled).toBe(true);
    expect(el.disabled).toBe(false);

    el.formDisabledCallback(false);
    await el.updateComplete;
    expect(nativeOf(el).disabled).toBe(false);
  });

  it('keeps its own disabled attribute when the fieldset is re-enabled', async () => {
    const el = await mount(`<fieldset disabled><${tag} disabled></${tag}></fieldset>`);

    el.formDisabledCallback(true);
    el.formDisabledCallback(false);
    await el.updateComplete;

    expect(nativeOf(el).disabled).toBe(true);
  });

  it('keeps the state of the first connection as the default for form reset', async () => {
    const el = await mount(`<${tag}></${tag}>`);
    await toggle(el);

    el.remove();
    document.body.append(el); // reconectar no cambia el valor por defecto
    await toggle(el);

    el.formResetCallback();
    await el.updateComplete;

    expect(el.checked).toBe(false);
  });
});

describe('<ui-checkbox>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('passes indeterminate to the native input and clears it on change', async () => {
    const el = await mount('<ui-checkbox indeterminate></ui-checkbox>');
    expect(nativeOf(el).indeterminate).toBe(true);

    await toggle(el);
    await el.updateComplete;

    expect(el.indeterminate).toBe(false);
    expect(nativeOf(el).indeterminate).toBe(false);
  });

  it('keeps the default checkbox role', async () => {
    const el = await mount('<ui-checkbox></ui-checkbox>');

    expect(nativeOf(el).hasAttribute('role')).toBe(false);
  });

  // La regla de :indeterminate es más específica que la de deshabilitado: necesita su propia regla
  it('does not look active when disabled and indeterminate', () => {
    const css = customElements.get('ui-checkbox').styles.map((style) => style.cssText).join('\n');

    expect(css).toContain(':host(:is([disabled], [data-form-disabled])) .native:indeterminate + .indicator');
  });
});

describe('<ui-switch>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is announced as a switch', async () => {
    const el = await mount('<ui-switch></ui-switch>');

    expect(nativeOf(el).getAttribute('role')).toBe('switch');
  });

  it('derives the thumb travel from the track and thumb sizes (no magic number)', () => {
    const css = customElements.get('ui-switch').styles.map((style) => style.cssText).join('\n');

    expect(css).not.toContain('translateX(16px)');
    expect(css).toMatch(/translateX\(calc\(var\(--_track\) - 2 \* var\(--ui-border-width\) - var\(--_thumb\) - 2 \* var\(--_offset\)\)\)/);
  });

  // La regla de :checked es más específica que la de deshabilitado: necesita su propia regla
  it('dims the thumb when disabled and checked', () => {
    const css = customElements.get('ui-switch').styles.map((style) => style.cssText).join('\n');

    expect(css).toContain(":host(:is([disabled], [data-form-disabled])) .native:checked + .indicator .thumb");
  });
});
