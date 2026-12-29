// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { internalsOf } from '../../setup/element-internals.js';
import '../../../src/components/molecules/ui-select.js';

const COUNTRIES = [
  { value: 'ar', label: 'Argentina' },
  { value: 'co', label: 'Colombia' },
  { value: 'cl', label: 'Chile' },
  { value: 'pe', label: 'Perú' },
  { value: 've', label: 'Venezuela' },
];

async function mount(markup = '<ui-select></ui-select>', options = COUNTRIES) {
  document.body.innerHTML = markup;
  const el = document.querySelector('ui-select');
  el.options = options;
  await el.updateComplete;
  return el;
}

const field = (el) => el.shadowRoot.querySelector('.field');
const listbox = (el) => el.shadowRoot.querySelector('[role="listbox"]');
const optionLabels = (el) => [...el.shadowRoot.querySelectorAll('[role="option"]')].map((o) => o.textContent.trim());
const activeOption = (el) => el.shadowRoot.getElementById(field(el).getAttribute('aria-activedescendant'));

async function press(el, key) {
  field(el).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true }));
  await el.updateComplete;
}

async function click(el, target) {
  target.click();
  await el.updateComplete;
}

async function search(el, text) {
  const input = field(el);
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await el.updateComplete;
}

describe('<ui-select>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  describe('display', () => {
    it('shows the placeholder when nothing is selected', async () => {
      const el = await mount('<ui-select placeholder="Elige un país"></ui-select>');

      expect(field(el).textContent.trim()).toBe('Elige un país');
      expect(listbox(el)).toBeNull();
    });

    it('shows the label of the selected value', async () => {
      const el = await mount('<ui-select value="co"></ui-select>');

      expect(field(el).textContent.trim()).toBe('Colombia');
    });

    it('labels the combobox with its label', async () => {
      const el = await mount('<ui-select label="País"></ui-select>');

      expect(field(el).getAttribute('role')).toBe('combobox');
      expect(field(el).getAttribute('aria-labelledby')).toBe('label');
      expect(el.shadowRoot.getElementById('label').textContent).toBe('País');
    });
  });

  describe('mouse', () => {
    it('opens the listbox on click', async () => {
      const el = await mount();

      await click(el, field(el));

      expect(field(el).getAttribute('aria-expanded')).toBe('true');
      expect(optionLabels(el)).toEqual(['Argentina', 'Colombia', 'Chile', 'Perú', 'Venezuela']);
    });

    it('selects an option, closes and emits change', async () => {
      const el = await mount('<ui-select name="pais"></ui-select>');
      const onChange = vi.fn();
      el.addEventListener('change', onChange);

      await click(el, field(el));
      await click(el, el.shadowRoot.querySelector('#option-4'));

      expect(el.value).toBe('ve');
      expect(internalsOf(el).value).toBe('ve');
      expect(listbox(el)).toBeNull();
      expect(onChange).toHaveBeenCalledOnce();
    });

    it('does not emit change when picking the already selected option', async () => {
      const el = await mount('<ui-select value="ar"></ui-select>');
      const onChange = vi.fn();
      el.addEventListener('change', onChange);

      await click(el, field(el));
      await click(el, el.shadowRoot.querySelector('#option-0'));

      expect(onChange).not.toHaveBeenCalled();
    });

    it('does not open when disabled', async () => {
      const el = await mount('<ui-select disabled></ui-select>');

      await click(el, field(el));

      expect(listbox(el)).toBeNull();
      expect(field(el).getAttribute('tabindex')).toBe('-1');
    });
  });

  describe('keyboard', () => {
    it('opens with ArrowDown on the selected option', async () => {
      const el = await mount('<ui-select value="cl"></ui-select>');

      await press(el, 'ArrowDown');

      expect(field(el).getAttribute('aria-expanded')).toBe('true');
      expect(activeOption(el).textContent.trim()).toBe('Chile');
    });

    it('moves with the arrows without going out of bounds', async () => {
      const el = await mount();

      await press(el, 'ArrowDown'); // abre en Argentina
      await press(el, 'ArrowUp'); // ya está en la primera
      expect(activeOption(el).textContent.trim()).toBe('Argentina');

      await press(el, 'End');
      await press(el, 'ArrowDown'); // ya está en la última
      expect(activeOption(el).textContent.trim()).toBe('Venezuela');

      await press(el, 'Home');
      expect(activeOption(el).textContent.trim()).toBe('Argentina');
    });

    it('selects the active option with Enter', async () => {
      const el = await mount();

      await press(el, 'ArrowDown');
      await press(el, 'ArrowDown');
      await press(el, 'Enter');

      expect(el.value).toBe('co');
      expect(listbox(el)).toBeNull();
    });

    it('opens and selects with Space', async () => {
      const el = await mount();

      await press(el, ' ');
      await press(el, 'ArrowDown');
      await press(el, ' ');

      expect(el.value).toBe('co');
    });

    it('closes with Escape without changing the value', async () => {
      const el = await mount('<ui-select value="ar"></ui-select>');

      await press(el, 'ArrowDown');
      await press(el, 'ArrowDown');
      await press(el, 'Escape');

      expect(listbox(el)).toBeNull();
      expect(el.value).toBe('ar');
    });

    it('jumps to the next option starting with the typed letter', async () => {
      const el = await mount();

      await press(el, 'c');
      expect(activeOption(el).textContent.trim()).toBe('Colombia');

      await press(el, 'c');
      expect(activeOption(el).textContent.trim()).toBe('Chile');
    });
  });

  describe('searchable', () => {
    it('renders a text input as the combobox', async () => {
      const el = await mount('<ui-select searchable></ui-select>');

      expect(field(el).tagName).toBe('INPUT');
      expect(field(el).getAttribute('aria-autocomplete')).toBe('list');
    });

    it('filters ignoring case', async () => {
      const el = await mount('<ui-select searchable></ui-select>');

      await search(el, 'PERU');

      expect(optionLabels(el)).toEqual(['Perú']);
    });

    it('filters ignoring accents, also in the middle of a word', async () => {
      const el = await mount('<ui-select searchable></ui-select>', [
        { value: 'mx', label: 'México' },
        { value: 'pa', label: 'Panamá' },
      ]);

      await search(el, 'mexico');
      expect(optionLabels(el)).toEqual(['México']);

      await search(el, 'paná');
      expect(optionLabels(el)).toEqual(['Panamá']);
    });

    it('matches anywhere in the label', async () => {
      const el = await mount('<ui-select searchable></ui-select>');

      await search(el, 'ile');

      expect(optionLabels(el)).toEqual(['Chile']);
    });

    it('shows the empty text when nothing matches', async () => {
      const el = await mount('<ui-select searchable empty-text="Nada por aquí"></ui-select>');

      await search(el, 'xyz');

      expect(optionLabels(el)).toEqual([]);
      expect(el.shadowRoot.querySelector('.empty').textContent).toBe('Nada por aquí');
    });

    it('selects the first match with Enter and clears the search', async () => {
      const el = await mount('<ui-select searchable></ui-select>');

      await search(el, 've');
      await press(el, 'Enter');

      expect(el.value).toBe('ve');
      expect(field(el).value).toBe('Venezuela');
    });

    it('does not treat Space as a selection key', async () => {
      const el = await mount('<ui-select searchable></ui-select>');

      await press(el, ' ');

      expect(listbox(el)).toBeNull();
      expect(el.value).toBe('');
    });
  });

  describe('forms', () => {
    it('is invalid while required and empty', async () => {
      const el = await mount('<ui-select required></ui-select>');

      expect(el.validity.valueMissing).toBe(true);

      await click(el, field(el));
      await click(el, el.shadowRoot.querySelector('#option-1'));

      expect(el.validity.valid).toBe(true);
    });

    it('restores its initial value on form reset', async () => {
      const el = await mount('<ui-select value="pe"></ui-select>');
      await press(el, 'ArrowDown');
      await press(el, 'ArrowDown');
      await press(el, 'Enter');
      expect(el.value).toBe('ve');

      el.formResetCallback();
      await el.updateComplete;

      expect(el.value).toBe('pe');
    });

    // Como un <select> nativo: sin opción elegida no se envía nada (no name= vacío)
    it('submits nothing when nothing is selected', async () => {
      const el = await mount('<ui-select name="pais"></ui-select>');

      expect(internalsOf(el).value).toBeNull();
    });

    it('stops submitting a value whose option was removed', async () => {
      const el = await mount('<ui-select name="pais" value="ve" required></ui-select>');
      expect(internalsOf(el).value).toBe('ve');

      el.options = COUNTRIES.filter((country) => country.value !== 've');
      await el.updateComplete;

      expect(internalsOf(el).value).toBeNull();
      expect(el.validity.valueMissing).toBe(true); // ya no hay opción elegida
    });

    it('is not invalid when disabled', async () => {
      const el = await mount('<ui-select required disabled></ui-select>');

      expect(el.validity.valid).toBe(true);
    });

    it('is disabled by an ancestor fieldset, without touching its own disabled state', async () => {
      const el = await mount('<fieldset disabled><ui-select></ui-select></fieldset>');

      el.formDisabledCallback(true);
      await el.updateComplete;
      expect(field(el).getAttribute('aria-disabled')).toBe('true');
      expect(field(el).getAttribute('tabindex')).toBe('-1');
      expect(el.disabled).toBe(false);

      el.formDisabledCallback(false);
      await el.updateComplete;
      expect(field(el).hasAttribute('aria-disabled')).toBe(false);
    });

    it('only restores string state', () => {
      const el = document.createElement('ui-select');

      el.formStateRestoreCallback(null);
      expect(el.value).toBe('');

      el.formStateRestoreCallback('ve');
      expect(el.value).toBe('ve');
    });
  });

  it('closes when the focus leaves the component', async () => {
    const el = await mount();
    await click(el, field(el));

    field(el).dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true, relatedTarget: document.body }));
    await el.updateComplete;

    expect(listbox(el)).toBeNull();
  });
});

// Astro y otros frameworks solo escriben atributos: `options` acepta el mismo array en JSON
describe('<ui-select> options attribute', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function mountWithAttribute(attributes) {
    document.body.innerHTML = `<ui-select ${attributes}></ui-select>`;
    const el = document.querySelector('ui-select');
    await el.updateComplete;
    return el;
  }

  it('reads the options from a JSON attribute', async () => {
    const el = await mountWithAttribute(`options='${JSON.stringify(COUNTRIES)}'`);

    expect(el.options).toEqual(COUNTRIES);
    await click(el, field(el));
    expect(optionLabels(el)).toEqual(COUNTRIES.map((country) => country.label));
  });

  it('keeps working with the property', async () => {
    const el = await mountWithAttribute('');
    el.options = COUNTRIES;
    await el.updateComplete;

    expect(el.options).toEqual(COUNTRIES);
  });

  it('warns and stays empty when the attribute is not valid JSON', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const el = await mountWithAttribute(`options='[{"value":'`);

    expect(el.options).toEqual([]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('no es un JSON válido'), expect.anything());
    warn.mockRestore();
  });

  it('warns and stays empty when the JSON is not an array', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const el = await mountWithAttribute(`options='{"value":"ve"}'`);

    expect(el.options).toEqual([]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('no tiene el formato esperado'));
    warn.mockRestore();
  });

  it('goes back to an empty list when the attribute is removed', async () => {
    const el = await mountWithAttribute(`options='${JSON.stringify(COUNTRIES)}'`);

    el.removeAttribute('options');
    await el.updateComplete;

    expect(el.options).toEqual([]);
  });
});
