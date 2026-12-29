// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { internalsOf } from '../../setup/element-internals.js';
import '../../../src/components/molecules/ui-radio-group.js';

const RADIOS = `
  <ui-radio value="free">Gratis</ui-radio>
  <ui-radio value="pro">Pro</ui-radio>
  <ui-radio value="old" disabled>Antiguo</ui-radio>
  <ui-radio value="team">Equipo</ui-radio>
`;

async function mount(attributes = '') {
  document.body.innerHTML = `<ui-radio-group name="plan" ${attributes}>${RADIOS}</ui-radio-group>`;
  const group = document.querySelector('ui-radio-group');
  const radios = [...group.querySelectorAll('ui-radio')];
  await group.updateComplete;
  await Promise.all(radios.map((radio) => radio.updateComplete));
  return { group, radios, byValue: (value) => radios.find((radio) => radio.value === value) };
}

async function press(group, radio, key) {
  radio.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  await group.updateComplete;
}

async function click(group, radio) {
  radio.click();
  await group.updateComplete;
}

describe('<ui-radio-group>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('gives each radio the radio role and marks the one matching the value', async () => {
    const { radios, byValue } = await mount('value="pro"');

    expect(radios.every((radio) => radio.getAttribute('role') === 'radio')).toBe(true);
    expect(byValue('pro').checked).toBe(true);
    expect(radios.filter((radio) => radio.checked)).toHaveLength(1);
  });

  it('labels the radiogroup', async () => {
    const { group } = await mount('label="Plan"');
    const radiogroup = group.shadowRoot.querySelector('[role="radiogroup"]');

    expect(radiogroup.getAttribute('aria-labelledby')).toBe('label');
    expect(group.shadowRoot.getElementById('label').textContent).toBe('Plan');
  });

  it('selects on click, updates the form value and emits change', async () => {
    const { group, byValue } = await mount();
    const onChange = vi.fn();
    group.addEventListener('change', onChange);

    await click(group, byValue('team'));

    expect(group.value).toBe('team');
    expect(byValue('team').checked).toBe(true);
    expect(internalsOf(group).value).toBe('team');
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('ignores clicks on disabled radios', async () => {
    const { group, byValue } = await mount('value="free"');

    await click(group, byValue('old'));

    expect(group.value).toBe('free');
  });

  it('keeps a single radio reachable with Tab (roving tabindex)', async () => {
    const { radios, byValue } = await mount('value="pro"');

    expect(radios.filter((radio) => radio.tabIndex === 0)).toEqual([byValue('pro')]);
  });

  it('makes the first enabled radio tabbable when nothing is selected', async () => {
    const { byValue } = await mount();

    expect(byValue('free').tabIndex).toBe(0);
  });

  it('moves and selects with the arrows, skipping disabled radios and wrapping around', async () => {
    const { group, byValue } = await mount('value="pro"');

    await press(group, byValue('pro'), 'ArrowDown'); // salta "old" (deshabilitado)
    expect(group.value).toBe('team');

    await press(group, byValue('team'), 'ArrowRight'); // vuelve al principio
    expect(group.value).toBe('free');

    await press(group, byValue('free'), 'ArrowUp'); // va al final
    expect(group.value).toBe('team');
  });

  it('selects the focused radio with Space', async () => {
    const { group, byValue } = await mount();

    await press(group, byValue('pro'), ' ');

    expect(group.value).toBe('pro');
  });

  it('is invalid while required and empty', async () => {
    const { group, byValue } = await mount('required');
    expect(group.validity.valueMissing).toBe(true);

    await click(group, byValue('free'));

    expect(group.validity.valid).toBe(true);
  });

  it('restores its initial value on form reset', async () => {
    const { group, byValue } = await mount('value="free"');
    await click(group, byValue('pro'));

    group.formResetCallback();
    await group.updateComplete;

    expect(group.value).toBe('free');
    expect(byValue('free').checked).toBe(true);
  });

  it('ignores interaction and removes radios from the tab order when disabled', async () => {
    const { group, radios, byValue } = await mount('disabled');

    await click(group, byValue('pro'));

    expect(group.value).toBe('');
    expect(radios.every((radio) => radio.tabIndex === -1)).toBe(true);
  });

  it('reflects checked and aria-checked on the radios', async () => {
    const { group, byValue } = await mount();
    await click(group, byValue('pro'));
    await byValue('pro').updateComplete;

    expect(byValue('pro').hasAttribute('checked')).toBe(true);
    expect(byValue('pro').getAttribute('aria-checked')).toBe('true');
    expect(byValue('old').getAttribute('aria-disabled')).toBe('true');
  });

  // El ancla es a donde va el foco al mostrar el error: un radio deshabilitado no puede recibirlo
  it('anchors its validity to the first enabled radio', async () => {
    document.body.innerHTML = `
      <ui-radio-group name="plan" required>
        <ui-radio value="old" disabled>Antiguo</ui-radio>
        <ui-radio value="free">Gratis</ui-radio>
      </ui-radio-group>`;
    const group = document.querySelector('ui-radio-group');
    await group.updateComplete;

    expect(group.validity.valueMissing).toBe(true);
    expect(internalsOf(group).anchor).toBe(group.querySelector('[value="free"]'));
  });

  it('recomputes its validity when the radios change', async () => {
    document.body.innerHTML = '<ui-radio-group name="plan" required><ui-radio value="old" disabled>Antiguo</ui-radio></ui-radio-group>';
    const group = document.querySelector('ui-radio-group');
    await group.updateComplete;
    expect(group.validity.valid).toBe(true); // sin radios habilitados no hay nada que validar

    const radio = document.createElement('ui-radio');
    radio.value = 'free';
    radio.textContent = 'Gratis';
    group.append(radio);
    group.shadowRoot.querySelector('slot').dispatchEvent(new Event('slotchange')); // happy-dom no lo emite solo
    await group.updateComplete;

    expect(group.validity.valueMissing).toBe(true);
  });

  // El valor de un radio puede llegar como número (2) y el del grupo como cadena ("2")
  it('compares values as strings', async () => {
    document.body.innerHTML = '<ui-radio-group name="n" value="2"><ui-radio>A</ui-radio><ui-radio>B</ui-radio></ui-radio-group>';
    const group = document.querySelector('ui-radio-group');
    const [a, b] = group.querySelectorAll('ui-radio');
    a.value = 2;
    b.value = 3;
    await group.updateComplete;

    expect(a.checked).toBe(true);
    expect(b.checked).toBe(false);

    const onChange = vi.fn();
    group.addEventListener('change', onChange);
    await click(group, b);

    expect(group.value).toBe('3'); // como en los radios nativos, el valor del grupo es una cadena
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('is disabled by an ancestor fieldset, without touching its own disabled state', async () => {
    const { group, radios } = await mount();

    group.formDisabledCallback(true);
    await group.updateComplete;
    expect(group.shadowRoot.querySelector('[role="radiogroup"]').getAttribute('aria-disabled')).toBe('true');
    expect(radios.every((radio) => radio.tabIndex === -1)).toBe(true);
    expect(group.disabled).toBe(false);

    group.formDisabledCallback(false);
    await group.updateComplete;
    expect(group.shadowRoot.querySelector('[role="radiogroup"]').hasAttribute('aria-disabled')).toBe(false);
  });

  it('keeps its own disabled attribute when the fieldset is re-enabled', async () => {
    const { group } = await mount('disabled');

    group.formDisabledCallback(true);
    group.formDisabledCallback(false);
    await group.updateComplete;

    expect(group.disabled).toBe(true);
  });

  it('keeps the value of the first connection as the default for form reset', async () => {
    const { group, byValue } = await mount('value="free"');
    await click(group, byValue('pro'));

    group.remove();
    document.body.append(group); // reconectar no cambia el valor por defecto
    await click(group, byValue('team'));

    group.formResetCallback();
    await group.updateComplete;

    expect(group.value).toBe('free');
  });
});
