// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { SITE, PAGES, NOT_FOUND, metaFor, normalizePath } from '../../src/seo/pages.js';
import { buildMetaTags, renderMetaTags, applyMeta } from '../../src/seo/meta.js';

const SITE_URL = 'https://ejemplo.dev';
const find = (tags, key, value) => tags.find((t) => t.attrs?.[key] === value);

describe('pages', () => {
  it.each([
    ['/', '/'],
    ['/docs', '/docs'],
    ['/docs/', '/docs'],
    ['/docs/atomic-design//', '/docs/atomic-design'],
    ['/docs.html', '/docs'],
    ['/docs/atomic-design.html', '/docs/atomic-design'],
    ['/index.html', '/'],
    ['//', '/'],
    ['///', '/'],
  ])('normalizes %s → %s', (input, output) => {
    expect(normalizePath(input)).toBe(output);
  });

  it.each(Object.keys(PAGES))('%s has a title and a 50–160 character description', (path) => {
    const { title, description } = PAGES[path];

    expect(title).toBeTruthy();
    expect(description.length).toBeGreaterThanOrEqual(50);
    expect(description.length).toBeLessThanOrEqual(160);
  });

  it('gives every page a unique title and description', () => {
    const pages = Object.values(PAGES);

    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length);
  });

  it('indexes known pages and asks not to index unknown ones', () => {
    expect(metaFor('/docs/').robots).toBe('index, follow');
    expect(metaFor('/docs/').path).toBe('/docs');
    expect(metaFor('/no-existe').robots).toBe('noindex, follow');
  });

  // La ruta viene de la URL: no debe encontrar nada en la cadena de prototipos
  it('does not look up the prototype chain', () => {
    expect(metaFor('/constructor').title).toBe(NOT_FOUND.title);
    expect(metaFor('/__proto__').title).toBe(NOT_FOUND.title);
  });
});

describe('buildMetaTags', () => {
  const tags = buildMetaTags(metaFor('/docs'), { siteUrl: SITE_URL });

  it('uses absolute URLs for canonical, og:url and the images', () => {
    expect(tags.find((t) => t.attrs?.rel === 'canonical').attrs.href).toBe('https://ejemplo.dev/docs');
    expect(find(tags, 'property', 'og:url').attrs.content).toBe('https://ejemplo.dev/docs');
    expect(find(tags, 'property', 'og:image').attrs.content).toBe('https://ejemplo.dev/og-image.png');
    expect(find(tags, 'name', 'twitter:image').attrs.content).toBe('https://ejemplo.dev/og-image.png');
  });

  it('includes the Open Graph and Twitter card tags', () => {
    const keys = tags.map((t) => t.attrs?.property ?? t.attrs?.name ?? t.attrs?.rel ?? t.tag);

    expect(keys).toEqual(
      expect.arrayContaining([
        'title',
        'description',
        'robots',
        'canonical',
        'og:type',
        'og:site_name',
        'og:locale',
        'og:title',
        'og:description',
        'og:url',
        'og:image',
        'og:image:width',
        'og:image:height',
        'og:image:alt',
        'twitter:card',
        'twitter:title',
        'twitter:description',
        'twitter:image',
        'twitter:image:alt',
      ]),
    );
    expect(find(tags, 'name', 'twitter:card').attrs.content).toBe('summary_large_image');
    expect(find(tags, 'property', 'og:image:width').attrs.content).toBe(String(SITE.image.width));
  });
});

describe('renderMetaTags', () => {
  it('renders the tags as HTML, escaping the values', () => {
    const html = renderMetaTags(buildMetaTags({ path: '/', title: 'A & "B" <C>', description: 'x' }, { siteUrl: SITE_URL }));

    expect(html).toContain('<title>A &amp; &quot;B&quot; &lt;C&gt;</title>');
    expect(html).toContain('<meta property="og:title" content="A &amp; &quot;B&quot; &lt;C&gt;" />');
    expect(html).toContain('<link rel="canonical" href="https://ejemplo.dev/" />');
  });

  it('renders an empty value for null or undefined, never "null" or "undefined"', () => {
    const html = renderMetaTags(buildMetaTags({ path: '/', title: null, description: undefined }, { siteUrl: SITE_URL }));

    expect(html).toContain('<title></title>');
    expect(html).toContain('<meta name="description" content="" />');
    expect(html).not.toContain('null');
    expect(html).not.toContain('undefined');
  });
});

describe('buildMetaTags siteUrl', () => {
  it('defaults to the origin of the document', () => {
    const tags = buildMetaTags(metaFor('/docs'));

    expect(tags.find((t) => t.attrs?.rel === 'canonical').attrs.href).toBe(`${location.origin}/docs`);
  });

  it('rejects a siteUrl that is not an absolute URL, with a clear message', () => {
    expect(() => buildMetaTags(metaFor('/'), { siteUrl: 'no-es-una-url' })).toThrow(/siteUrl/);
    expect(() => buildMetaTags(metaFor('/'), { siteUrl: '/relativa' })).toThrow(/siteUrl/);
  });
});

describe('applyMeta', () => {
  beforeEach(() => {
    document.head.innerHTML = '<meta name="description" content="vieja">';
  });

  it('updates existing tags and creates the missing ones', () => {
    applyMeta(buildMetaTags(metaFor('/docs'), { siteUrl: SITE_URL }));

    expect(document.title).toBe(PAGES['/docs'].title);
    expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1);
    expect(document.head.querySelector('meta[name="description"]').content).toBe(PAGES['/docs'].description);
    expect(document.head.querySelector('meta[property="og:url"]').content).toBe('https://ejemplo.dev/docs');
  });

  it('never duplicates tags when navigating between pages', () => {
    applyMeta(buildMetaTags(metaFor('/'), { siteUrl: SITE_URL }));
    const count = document.head.children.length;

    applyMeta(buildMetaTags(metaFor('/docs/atomic-design'), { siteUrl: SITE_URL }));
    applyMeta(buildMetaTags(metaFor('/no-existe'), { siteUrl: SITE_URL }));

    expect(document.head.children.length).toBe(count);
    expect(document.head.querySelector('meta[name="robots"]').content).toBe('noindex, follow');
  });
});
