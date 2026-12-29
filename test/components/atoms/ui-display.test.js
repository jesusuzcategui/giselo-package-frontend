// @vitest-environment happy-dom
import { describe, it, expect, afterEach } from 'vitest';
import { UiDisplay, SIZES } from '../../../src/components/atoms/ui-display.js';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

async function mount(attributes = '') {
  document.body.innerHTML = `<ui-display ${attributes}>Construye rápido</ui-display>`;
  const el = document.querySelector('ui-display');
  await el.updateComplete;
  return el;
}

const inner = (el) => el.shadowRoot.querySelector('.display');
const tokens = readFileSync(join(import.meta.dirname, '../../../src/styles/tokens.css'), 'utf8');

describe('<ui-display>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is a decorative paragraph of medium size by default', async () => {
    const el = await mount();

    expect(inner(el).tagName).toBe('P');
    expect(el.getAttribute('size')).toBe('medium');
    expect(el.textContent).toBe('Construye rápido');
  });

  it.each([1, 2, 3, 4, 5, 6])('becomes an h%i with level="%i"', async (level) => {
    const el = await mount(`level="${level}"`);

    expect(inner(el).tagName).toBe(`H${level}`);
  });

  it.each(['0', '7', 'abc'])('stays a paragraph with an invalid level="%s"', async (level) => {
    const el = await mount(`level="${level}"`);

    expect(inner(el).tagName).toBe('P');
  });

  it('accepts a numeric string set as a property', async () => {
    const el = await mount();

    el.level = '3';
    await el.updateComplete;

    expect(inner(el).tagName).toBe('H3');
  });

  it.each(SIZES)('maps size="%s" to its token', (size) => {
    const css = UiDisplay.styles.map((style) => style.cssText).join('\n');
    const rule = size === 'medium' ? '--_size: var(--ui-display-medium)' : `:host([size='${size}'])`;

    expect(css).toContain(rule);
    expect(tokens).toContain(`--ui-display-${size}:`);
  });

  it('uses a light weight', () => {
    expect(tokens).toMatch(/--ui-display-weight:\s*300;/);
  });

  it('grows at the m and l breakpoints, like UIKit', () => {
    const at = (width) => tokens.slice(tokens.indexOf(`@media (min-width: ${width}px)`));

    expect(at(960)).toMatch(/--ui-display-2xlarge:\s*8rem/);
    expect(at(1200)).toMatch(/--ui-display-2xlarge:\s*11rem/);
  });
});
