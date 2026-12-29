// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { Search, X } from 'lucide';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { UiIcon, iconMarkup } from '../../../src/components/atoms/ui-icon.js';
import { registerIcons, getIcon, iconNames } from '../../../src/icons/registry.js';
import '../../../src/icons/index.js';

async function mount(markup, setup = () => {}) {
  document.body.innerHTML = markup;
  const el = document.querySelector('ui-icon');
  setup(el);
  await el.updateComplete;
  return el;
}

const svgOf = (el) => el.shadowRoot.querySelector('svg');
const tokens = readFileSync(join(import.meta.dirname, '../../../src/styles/tokens.css'), 'utf8');

describe('iconMarkup', () => {
  it('turns a Lucide node into SVG elements', () => {
    expect(iconMarkup(X)).toBe('<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>');
  });

  it('escapes attribute values', () => {
    expect(iconMarkup([['path', { d: '"><script>' }]])).toBe('<path d="&quot;&gt;&lt;script&gt;"></path>');
  });

  it('tolerates a node without attributes', () => {
    expect(iconMarkup([['path']])).toBe('<path></path>');
  });

  it('drops tags that are not SVG shapes', () => {
    expect(iconMarkup([['script', {}], ['image', { href: 'x' }], ['foreignObject', {}], ['path', { d: 'M0 0' }]])).toBe(
      '<path d="M0 0"></path>',
    );
  });

  it('drops event handlers and links', () => {
    expect(iconMarkup([['circle', { cx: '12', onload: 'alert(1)', href: 'javascript:alert(1)', 'xlink:href': '#x' }]])).toBe(
      '<circle cx="12"></circle>',
    );
  });

  it('keeps every shape used by the registered icons', async () => {
    const icons = await import('../../../src/icons/lucide.js');
    for (const icon of Object.values(icons)) {
      if (!Array.isArray(icon)) continue;
      expect(iconMarkup(icon).match(/<[a-z]+[ >]/g)).toHaveLength(icon.length);
    }
  });
});

describe('icon registry', () => {
  it('registers and finds icons by name', () => {
    registerIcons({ 'mi-icono': Search });

    expect(getIcon('mi-icono')).toBe(Search);
    expect(getIcon('no-existe')).toBeUndefined();
  });

  it('ships the app icons with Lucide names', () => {
    expect(iconNames()).toEqual(expect.arrayContaining(['search', 'x', 'menu', 'chevron-down', 'trash-2', 'house']));
  });

  it('rejects a map that is not an object', () => {
    expect(() => registerIcons(null)).toThrow(TypeError);
    expect(() => registerIcons('search')).toThrow(TypeError);
  });

  it('warns when a name is registered twice', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    registerIcons({ 'mi-icono': Search });

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('mi-icono'));
    warn.mockRestore();
  });
});

describe('<ui-icon>', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders a registered icon by name', async () => {
    const el = await mount('<ui-icon name="search"></ui-icon>');

    expect(svgOf(el).getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svgOf(el).querySelectorAll('path, circle')).toHaveLength(Search.length);
  });

  it('renders an icon passed directly', async () => {
    const el = await mount('<ui-icon></ui-icon>', (icon) => (icon.icon = X));

    expect(svgOf(el).querySelectorAll('path')).toHaveLength(2);
  });

  it('renders nothing for an unknown name', async () => {
    const el = await mount('<ui-icon name="no-existe"></ui-icon>');

    expect(svgOf(el)).toBeNull();
  });

  it('draws with square ends and the text color', async () => {
    const svg = svgOf(await mount('<ui-icon name="x"></ui-icon>'));

    expect(svg.getAttribute('stroke')).toBe('currentColor');
    expect(svg.getAttribute('stroke-linecap')).toBe('square');
    expect(svg.getAttribute('stroke-linejoin')).toBe('miter');
    expect(svg.getAttribute('fill')).toBe('none');
  });

  it('keeps a thin, fixed stroke at any size', () => {
    const css = UiIcon.styles.cssText;

    expect(css).toContain('vector-effect: non-scaling-stroke');
    expect(css).toContain('stroke-width: var(--ui-icon-stroke)');
    expect(tokens).toMatch(/--ui-icon-stroke:\s*1px;/);
    expect(tokens).toMatch(/--ui-icon-size:\s*20px;/);
  });

  it('is decorative by default and an accessible image with a label', async () => {
    const decorative = svgOf(await mount('<ui-icon name="x"></ui-icon>'));
    expect(decorative.getAttribute('aria-hidden')).toBe('true');
    expect(decorative.hasAttribute('role')).toBe(false);

    const labelled = svgOf(await mount('<ui-icon name="trash-2" label="Eliminar"></ui-icon>'));
    expect(labelled.getAttribute('role')).toBe('img');
    expect(labelled.getAttribute('aria-label')).toBe('Eliminar');
    expect(labelled.hasAttribute('aria-hidden')).toBe(false);
  });

  it('sets its size in pixels with the size attribute', async () => {
    const el = await mount('<ui-icon name="x" size="32"></ui-icon>');
    expect([el.style.width, el.style.height]).toEqual(['32px', '32px']);

    el.size = 0;
    await el.updateComplete;
    expect([el.style.width, el.style.height]).toEqual(['', '']); // vuelve a --ui-icon-size
  });

  // El tamaño se aplica al host, no a una variable CSS: un <ui-icon> dentro de <ui-display> (que define
  // --_size para su texto) no debe heredar el tamaño del display
  it('does not size itself with an inherited custom property', () => {
    expect(UiIcon.styles.cssText).not.toContain('--_size');
    expect(UiIcon.styles.cssText).toContain('width: var(--ui-icon-size)');
  });

  it('renders nothing when the icon is not a Lucide node', async () => {
    const el = await mount('<ui-icon></ui-icon>', (icon) => (icon.icon = 'search'));

    expect(svgOf(el)).toBeNull();
  });
});

// Astro y otros frameworks solo escriben atributos: `icon` acepta el nodo de Lucide en JSON
describe('<ui-icon> icon attribute', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('reads the icon from a JSON attribute', async () => {
    const el = await mount(`<ui-icon icon='${JSON.stringify(X)}'></ui-icon>`);

    expect(svgOf(el).querySelectorAll('path')).toHaveLength(2);
  });

  it('falls back to the name when the attribute is not valid JSON', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const el = await mount(`<ui-icon name="x" icon='[["path",'></ui-icon>`);

    expect(svgOf(el).querySelectorAll('path')).toHaveLength(2); // el de name="x"
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('no es un JSON válido'), expect.anything());
    warn.mockRestore();
  });

  it('warns when the JSON is not an array', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const el = await mount(`<ui-icon icon='"search"'></ui-icon>`);

    expect(svgOf(el)).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('no tiene el formato esperado'));
    warn.mockRestore();
  });
});
