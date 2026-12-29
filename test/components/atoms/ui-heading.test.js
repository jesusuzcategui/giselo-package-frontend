// @vitest-environment happy-dom
import { describe, it, expect, afterEach } from 'vitest';
import '../../../src/components/atoms/ui-heading.js';

async function mount(attributes = {}) {
  const el = document.createElement('ui-heading');
  Object.entries(attributes).forEach(([name, value]) => el.setAttribute(name, value));
  el.textContent = 'Título';
  document.body.append(el);
  await el.updateComplete;
  return el;
}

function headingOf(el) {
  return el.shadowRoot.querySelector('.heading');
}

describe('<ui-heading>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders an h2 by default', async () => {
    const el = await mount();

    expect(headingOf(el).tagName).toBe('H2');
  });

  it.each([1, 2, 3, 4, 5, 6])('renders an h%i for level="%i"', async (level) => {
    const el = await mount({ level });

    expect(headingOf(el).tagName).toBe(`H${level}`);
  });

  it.each(['0', '7', 'abc'])('falls back to h2 for an invalid level="%s"', async (level) => {
    const el = await mount({ level });

    expect(headingOf(el).tagName).toBe('H2');
  });

  it('accepts a numeric string set as a property', async () => {
    const el = await mount();

    el.level = '3';
    await el.updateComplete;

    expect(headingOf(el).tagName).toBe('H3');
  });

  it('projects its content through a slot', async () => {
    const el = await mount();

    expect(headingOf(el).querySelector('slot')).not.toBeNull();
    expect(el.textContent).toBe('Título');
  });
});
