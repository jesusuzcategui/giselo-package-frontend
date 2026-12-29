// La página de documentación (site/) debe reflejar el paquete en los dos idiomas: inglés por defecto y español.
import { describe, it, expect, afterEach } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import '../src/index.js';
import '../site/site-app.js';
import { CATALOG as CATALOG_EN } from '../site/catalog.en.js';
import { CATALOG as CATALOG_ES } from '../site/catalog.es.js';
import { AUTHOR, INSPIRATION_URL, REPO, REPO_URL, SOCIALS } from '../site/constants.js';
import { apiRows } from '../site/api.js';

const ROOT = join(import.meta.dirname, '..');
const CATALOGS = { en: CATALOG_EN, es: CATALOG_ES };
const tagsOf = (catalog) => catalog.flatMap((group) => group.components.map((entry) => entry.tag));
const entriesOf = (catalog) => catalog.flatMap((group) => group.components);

async function mount(lang) {
  document.documentElement.lang = lang;
  document.body.innerHTML = '<site-app></site-app>';
  const app = document.querySelector('site-app');
  await app.updateComplete;
  return app;
}

describe.each(['en', 'es'])('site/catalog.%s.js', (lang) => {
  const entries = entriesOf(CATALOGS[lang]);

  it('lists the 24 components of the package, by group', () => {
    expect(entries).toHaveLength(24);
    expect(CATALOGS[lang]).toHaveLength(4);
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

describe('the two catalogs', () => {
  it('document the same components, in the same order', () => {
    expect(tagsOf(CATALOGS.en)).toEqual(tagsOf(CATALOGS.es));
  });

  it('declare the same attributes, slots, events and methods', () => {
    for (const [index, entry] of entriesOf(CATALOGS.en).entries()) {
      const other = entriesOf(CATALOGS.es)[index];

      expect(Object.keys(entry.values ?? {}), entry.tag).toEqual(Object.keys(other.values ?? {}));
      expect((entry.attributes ?? []).map((a) => a.name), entry.tag).toEqual((other.attributes ?? []).map((a) => a.name));
      for (const key of ['slots', 'events', 'methods', 'notes']) {
        expect((entry[key] ?? []).length, `${entry.tag} ${key}`).toBe((other[key] ?? []).length);
      }
    }
  });

  // Los ids de sección son anclas: en inglés, en inglés
  it('use section ids in the language of the page', () => {
    expect(CATALOGS.en.map((group) => group.id)).toEqual(['atoms', 'molecules', 'organisms', 'layout']);
    expect(CATALOGS.es.map((group) => group.id)).toEqual(['atomos', 'moleculas', 'organismos', 'layout']);
  });
});

describe('site/api.js', () => {
  it('reads the real properties of a component, with their defaults', () => {
    const rows = apiRows({ tag: 'ui-button', values: { variant: 'default | primary' } });

    expect(rows.map((row) => row.name)).toEqual(['variant', 'size', 'text-case', 'type', 'disabled', 'name', 'value', 'label']);
    expect(rows.find((row) => row.name === 'variant')).toMatchObject({ type: 'string', default: '"default"', values: 'default | primary' });
    expect(rows.find((row) => row.name === 'disabled')).toMatchObject({ type: 'boolean', default: 'false' });
  });

  // Astro y otros frameworks solo escriben atributos: las propiedades con datos aceptan JSON en un atributo
  it('skips the internal state and documents the JSON attributes', () => {
    const rows = apiRows({ tag: 'ui-select' });

    expect(rows.some((row) => row.name.startsWith('_'))).toBe(false);
    expect(rows.find((row) => row.name === 'options')).toMatchObject({ kind: 'atributo', type: 'json' });
    expect(apiRows({ tag: 'ui-icon' }).find((row) => row.name === 'icon')).toMatchObject({ kind: 'atributo', type: 'json' });
  });

  it('merges the catalog data into the row that already comes from the class', () => {
    const rows = apiRows({
      tag: 'ui-icon',
      attributes: [{ name: '.icon', type: 'propiedad', values: 'an icon imported from Lucide', description: 'Alternative to name' }],
    });

    expect(rows.filter((row) => row.name === '.icon')).toHaveLength(1);
    expect(rows.find((row) => row.name === '.icon')).toMatchObject({ kind: 'propiedad', values: 'an icon imported from Lucide · Alternative to name' });
  });

  it('adds the attributes that only exist in CSS', () => {
    const rows = apiRows({ tag: 'ui-grid', attributes: [{ name: 'columns', type: 'number', values: '1–6' }] });

    expect(rows.at(-1)).toMatchObject({ name: 'columns', type: 'number', values: '1–6' });
  });

  it('returns nothing for a component that does not exist', () => {
    expect(apiRows({ tag: 'ui-inventado' })).toEqual([]);
  });
});

describe.each([
  { lang: 'en', cta: 'Browse components', credit: /not a copy or a fork of UIKit/, copy: 'Copy', other: './es.html' },
  { lang: 'es', cta: 'Ver componentes', credit: /no es una copia ni un fork de UIKit/, copy: 'Copiar', other: './' },
])('<site-app lang="$lang">', ({ lang, cta, credit, copy, other }) => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders one article per component, with its example and its code', async () => {
    const app = await mount(lang);
    const articles = app.querySelectorAll('article.component');

    expect(articles).toHaveLength(24);
    for (const article of articles) {
      expect(article.querySelector('.example'), article.id).not.toBeNull();
      expect(article.querySelector('ui-code-block'), article.id).not.toBeNull();
      expect(article.querySelector('table.api'), article.id).not.toBeNull();
    }
  });

  // Sin registro ni token: se instala desde git, con el tag para fijar la versión
  it('shows how to install it from git, with no registry and no token', async () => {
    const app = await mount(lang);
    const codes = [...app.querySelectorAll('ui-code-block')].map((block) => block.code);

    expect(codes).toContain(`npm install github:${REPO}`);
    expect(codes.some((code) => code.includes(`npm install github:${REPO}#v`))).toBe(true);
    expect(codes.some((code) => code.includes(`npm install git+ssh://git@github.com/${REPO}.git#main`))).toBe(true);
    expect(codes.some((code) => code.includes('npm.pkg.github.com'))).toBe(false);
  });

  it('links to the repository and credits UIKit as the inspiration', async () => {
    const app = await mount(lang);
    const links = [...app.querySelectorAll('a')].map((link) => link.href);

    expect(links).toContain(REPO_URL);
    expect(links).toContain(INSPIRATION_URL);
    expect(app.textContent).toMatch(credit);
  });

  it('credits the author and links their profiles', async () => {
    const app = await mount(lang);
    // link.href normaliza la URL (añade la barra final a un dominio sin ruta)
    const links = [...app.querySelectorAll('a')].map((link) => link.href.replace(/\/$/, ''));

    expect(app.textContent).toContain(AUTHOR.name);
    expect(links).toContain(AUTHOR.url);
    expect(links).toContain(`${REPO_URL}/blob/main/LICENSE`); // la licencia MIT, enlazada en el pie
    for (const social of SOCIALS) expect(links, social.name).toContain(social.url);
  });

  it('offers the 8 themes in a selector', async () => {
    const app = await mount(lang);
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

  it('writes the interface in its language, including the copy buttons', async () => {
    const app = await mount(lang);

    expect(app.querySelector('.actions ui-button').textContent.trim()).toBe(cta);
    expect(app.querySelector('ui-code-block').copyLabel).toBe(copy);
  });

  it('links to the page in the other language', async () => {
    const app = await mount(lang);
    const switcher = app.querySelector('a[hreflang]');

    expect(switcher.getAttribute('href')).toBe(other);
    expect(switcher.getAttribute('hreflang')).toBe(lang === 'en' ? 'es' : 'en');
  });
});

describe('site/*.html', () => {
  const pages = { en: 'index.html', es: 'es.html' };

  it.each(Object.entries(pages))('%s is the page in that language', (lang, file) => {
    const html = readFileSync(join(ROOT, 'site', file), 'utf8');

    expect(html).toContain(`<html lang="${lang}">`);
    expect(html).toContain('<site-app></site-app>');
  });

  it.each(Object.values(pages))('%s starts in the light theme, applied before painting', (file) => {
    const html = readFileSync(join(ROOT, 'site', file), 'utf8');

    expect(html).toMatch(/const fallback = 'latte';/);
    expect(html).toMatch(/document\.documentElement\.dataset\.theme = themes\.includes\(theme\) \? theme : fallback;/);
  });

  it.each(Object.values(pages))('%s links both languages', (file) => {
    const html = readFileSync(join(ROOT, 'site', file), 'utf8');

    expect(html).toContain('<link rel="alternate" hreflang="en" href="https://jesusuzcategui.github.io/giselo-package-frontend/" />');
    expect(html).toContain('<link rel="alternate" hreflang="es" href="https://jesusuzcategui.github.io/giselo-package-frontend/es.html" />');
  });

  it('has both pages as entries of the build', () => {
    const config = readFileSync(join(ROOT, 'site', 'vite.config.js'), 'utf8');

    expect(existsSync(join(ROOT, 'site', 'es.html'))).toBe(true);
    expect(config).toContain("index: join(here, 'index.html')");
    expect(config).toContain("es: join(here, 'es.html')");
  });
});
