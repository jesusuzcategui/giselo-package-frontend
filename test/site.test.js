// La página de documentación (site/) debe reflejar el paquete: cada componente del catálogo existe,
// se pinta con su ejemplo, su código y su API, y la página presenta el repositorio y la inspiración.
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import '../src/index.js';
import '../site/site-app.js';
import { CATALOG, COMPONENT_COUNT, INSPIRATION_URL, REPO, REPO_URL } from '../site/catalog.js';
import { apiRows } from '../site/api.js';

const ROOT = join(import.meta.dirname, '..');
const entries = CATALOG.flatMap((group) => group.components);

async function mount() {
  document.body.innerHTML = '<site-app></site-app>';
  const app = document.querySelector('site-app');
  await app.updateComplete;
  return app;
}

describe('site/catalog.js', () => {
  it('lists the 24 components of the package, by group', () => {
    expect(COMPONENT_COUNT).toBe(24);
    expect(entries).toHaveLength(COMPONENT_COUNT);
    expect(CATALOG.map((group) => group.id)).toEqual(['atomos', 'moleculas', 'organismos', 'layout']);
  });

  it.each(entries.map((entry) => [entry.tag]))('%s is a registered component', (tag) => {
    expect(customElements.get(tag)).toBeTypeOf('function');
  });

  it.each(entries.map((entry) => [entry.tag]))('%s documents its description and at least one code block', (tag) => {
    const entry = entries.find((candidate) => candidate.tag === tag);

    expect(entry.description.length).toBeGreaterThan(20);
    expect(entry.codes ?? [{ code: entry.code }]).toSatisfy((codes) => codes.every((block) => block.code));
  });
});

describe('site/api.js', () => {
  it('reads the real properties of a component, with their defaults', () => {
    const rows = apiRows({ tag: 'ui-button', values: { variant: 'default | primary' } });

    expect(rows.map((row) => row.name)).toEqual(['variant', 'size', 'text-case', 'type', 'disabled', 'name', 'value', 'label']);
    expect(rows.find((row) => row.name === 'variant')).toMatchObject({ type: 'string', default: '"default"', values: 'default | primary' });
    expect(rows.find((row) => row.name === 'disabled')).toMatchObject({ type: 'boolean', default: 'false' });
  });

  it('skips the internal state and marks the property-only API', () => {
    const rows = apiRows({ tag: 'ui-select' });

    expect(rows.some((row) => row.name.startsWith('_'))).toBe(false);
    expect(rows.find((row) => row.name === '.options')).toMatchObject({ kind: 'propiedad' });
  });

  it('adds the attributes that only exist in CSS', () => {
    const rows = apiRows({ tag: 'ui-grid', attributes: [{ name: 'columns', type: 'number', values: '1–6' }] });

    expect(rows.at(-1)).toMatchObject({ name: 'columns', type: 'number', values: '1–6' });
  });

  it('returns nothing for a component that does not exist', () => {
    expect(apiRows({ tag: 'ui-inventado' })).toEqual([]);
  });
});

describe('<site-app>', () => {
  let app;

  beforeAll(async () => {
    app = await mount();
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders one article per component, with its example and its code', () => {
    const articles = app.querySelectorAll('article.component');

    expect(articles).toHaveLength(COMPONENT_COUNT);
    for (const article of articles) {
      expect(article.querySelector('.example'), article.id).not.toBeNull();
      expect(article.querySelector('ui-code-block'), article.id).not.toBeNull();
      expect(article.querySelector('table.api'), article.id).not.toBeNull();
    }
  });

  it('shows the installation command of the repository', () => {
    const install = [...app.querySelectorAll('ui-code-block')].map((block) => block.code);

    expect(install).toContain(`npm install git+ssh://git@github.com/${REPO}.git#main`);
  });

  it('links to the repository and credits UIKit as the inspiration', () => {
    const links = [...app.querySelectorAll('a')].map((link) => link.href);

    expect(links).toContain(REPO_URL);
    expect(links).toContain(INSPIRATION_URL);
    expect(app.textContent).toMatch(/Implementación propia de Web Components con Lit; no es una copia ni un fork de UIKit/);
  });

  it('offers the 8 themes in a selector', () => {
    const select = app.querySelector('.theme-picker ui-select');

    expect(select.options.map((option) => option.value)).toEqual([
      'mocha',
      'latte',
      'dracula',
      'gruvbox',
      'everforest',
      'nord',
      'tokyo-night',
      'green-clear',
    ]);
  });
});

describe('site/index.html', () => {
  const html = readFileSync(join(ROOT, 'site', 'index.html'), 'utf8');

  it('starts in the light theme', () => {
    expect(html).toMatch(/const fallback = 'latte';/);
  });

  it('applies the theme before painting', () => {
    expect(html).toMatch(/document\.documentElement\.dataset\.theme = themes\.includes\(theme\) \? theme : fallback;/);
  });
});
