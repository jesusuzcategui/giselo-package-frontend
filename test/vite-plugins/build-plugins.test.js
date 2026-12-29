// Plugins de build: se prueban con un bundle simulado (lo que Vite les entrega en el build).
import { describe, it, expect, vi } from 'vitest';
import { inlineCss } from '../../vite-plugins/inline-css.js';
import { seoPages, withMeta, sitemap, robots } from '../../vite-plugins/seo-pages.js';
import { PAGES } from '../../src/seo/pages.js';

const HTML = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>viejo</title>
    <script type="module" src="/assets/index-abc.js"></script>
    <link rel="stylesheet" crossorigin href="/assets/index-abc.css">
  </head>
  <body></body>
</html>`;

describe('inlineCss', () => {
  const run = (bundle) => inlineCss().transformIndexHtml.handler(HTML, { bundle });

  it('puts the CSS inside the HTML and removes the stylesheet request', () => {
    const bundle = { 'assets/index-abc.css': { type: 'asset', source: 'body{margin:0}' } };

    const html = run(bundle);

    expect(html).toContain('<style>body{margin:0}</style>');
    expect(html).not.toContain('rel="stylesheet"');
    expect(bundle['assets/index-abc.css']).toBeUndefined();
  });

  it('preloads the main font', () => {
    const bundle = { 'assets/geist-latin-wght-normal-XyZ.woff2': { type: 'asset', source: '' } };

    expect(run(bundle)).toContain(
      '<link rel="preload" href="/assets/geist-latin-wght-normal-XyZ.woff2" as="font" type="font/woff2" crossorigin>',
    );
  });

  it('only runs in the build', () => {
    expect(inlineCss().apply).toBe('build');
    expect(inlineCss().transformIndexHtml.handler(HTML, {})).toBe(HTML); // en desarrollo no hay bundle
  });

  it('leaves a preload link with the same href alone (it is not a stylesheet)', () => {
    const html = HTML.replace('rel="stylesheet" crossorigin', 'rel="preload" as="style"');
    const bundle = { 'assets/index-abc.css': { type: 'asset', source: 'body{margin:0}' } };

    const result = inlineCss().transformIndexHtml.handler(html, { bundle });

    expect(result).not.toContain('<style>');
    expect(bundle['assets/index-abc.css']).toBeDefined();
  });

  it('inlines every stylesheet link, whatever the base path', () => {
    const link = '<link rel="stylesheet" href="./assets/index-abc.css">';
    const html = HTML.replace(/<link rel="stylesheet"[^>]*>/, `${link}\n    ${link}`);
    const bundle = { 'assets/index-abc.css': { type: 'asset', source: 'body{margin:0}' } };

    const result = inlineCss().transformIndexHtml.handler(html, { bundle });

    expect(result.match(/<style>body\{margin:0\}<\/style>/g)).toHaveLength(2);
    expect(result).not.toContain('rel="stylesheet"');
  });

  it('decodes a Uint8Array source and escapes a </style> inside the CSS', () => {
    const css = 'a::after{content:"</style>"}';
    const bundle = { 'assets/index-abc.css': { type: 'asset', source: new TextEncoder().encode(css) } };

    const result = inlineCss().transformIndexHtml.handler(HTML, { bundle });

    expect(result).toContain('<style>a::after{content:"<\\/style>"}</style>');
  });

  it('preloads the font even if the page has no <title>', () => {
    const bundle = { 'assets/geist-latin-wght-normal-XyZ.woff2': { type: 'asset', source: '' } };

    const result = inlineCss().transformIndexHtml.handler(HTML.replace(/<title>.*<\/title>/, ''), { bundle });

    expect(result).toMatch(/<head>\s*<link rel="preload"/);
  });

  it('finds the font on every call with a global fontPattern', () => {
    const plugin = inlineCss({ fontPattern: /geist-latin-wght-normal-[\w-]+\.woff2$/g });
    const bundle = { 'assets/geist-latin-wght-normal-XyZ.woff2': { type: 'asset', source: '' } };

    expect(plugin.transformIndexHtml.handler(HTML, { bundle })).toContain('rel="preload"');
    expect(plugin.transformIndexHtml.handler(HTML, { bundle })).toContain('rel="preload"');
  });

  it('uses the configured base for the preload', () => {
    const plugin = inlineCss();
    plugin.configResolved({ base: '/app/' });
    const bundle = { 'assets/geist-latin-wght-normal-XyZ.woff2': { type: 'asset', source: '' } };

    expect(plugin.transformIndexHtml.handler(HTML, { bundle })).toContain('href="/app/assets/geist-latin-wght-normal-XyZ.woff2"');
  });
});

describe('seoPages', () => {
  const SITE_URL = 'https://ejemplo.dev';

  function build() {
    const bundle = { 'index.html': { type: 'asset', source: HTML } };
    const emitted = {};
    const context = { emitFile: vi.fn(({ fileName, source }) => (emitted[fileName] = source)) };
    seoPages({ pages: PAGES, siteUrl: SITE_URL }).generateBundle.call(context, {}, bundle);
    return { index: bundle['index.html'].source, emitted };
  }

  it('writes the home metadata into index.html, replacing the old title', () => {
    const { index } = build();

    expect(index).toContain(`<title>${PAGES['/'].title}</title>`);
    expect(index).not.toContain('<title>viejo</title>');
    expect(index).toContain('<meta property="og:url" content="https://ejemplo.dev/" />');
  });

  it('emits one HTML per route with its own metadata', () => {
    const { emitted } = build();

    expect(Object.keys(emitted)).toEqual(
      expect.arrayContaining(['docs.html', 'docs/atomic-design.html', 'sitemap.xml', 'robots.txt']),
    );
    expect(emitted['docs/atomic-design.html']).toContain('<title>Atomic design · html-practica</title>');
    expect(emitted['docs/atomic-design.html']).toContain(
      '<link rel="canonical" href="https://ejemplo.dev/docs/atomic-design" />',
    );
  });

  it('keeps the rest of the HTML (scripts, styles) in every route', () => {
    const { emitted } = build();

    expect(emitted['docs.html']).toContain('<script type="module" src="/assets/index-abc.js"></script>');
  });

  it('lists every page in the sitemap and points robots.txt to it', () => {
    expect(sitemap(Object.keys(PAGES), SITE_URL)).toContain('<loc>https://ejemplo.dev/docs/atomic-design</loc>');
    expect(robots(SITE_URL)).toContain('Sitemap: https://ejemplo.dev/sitemap.xml');
  });

  it('places the tags after the viewport (or before </head> if there is none)', () => {
    expect(withMeta(HTML, '<X>')).toMatch(/<meta name="viewport"[^>]*>\n\s*<X>/);
    expect(withMeta('<head><title>t</title></head>', '<X>')).toBe('<head>    <X>\n  </head>');
  });

  // El texto de una página puede contener $&, $', $1…: no deben expandirse
  it('does not expand $ patterns in the page copy', () => {
    const copy = `<meta name="x" content="$& $' $\` $1 $$">`;

    expect(withMeta(HTML, copy)).toContain(copy);
  });

  it('decodes an index.html emitted as bytes', () => {
    const bundle = { 'index.html': { type: 'asset', source: new TextEncoder().encode(HTML) } };
    const context = { emitFile: vi.fn() };

    seoPages({ pages: PAGES, siteUrl: SITE_URL }).generateBundle.call(context, {}, bundle);

    expect(bundle['index.html'].source).toContain(`<title>${PAGES['/'].title}</title>`);
    expect(bundle['index.html'].source).toContain('<script type="module" src="/assets/index-abc.js"></script>');
  });

  it('escapes the URLs in the sitemap', () => {
    expect(sitemap(['/a?x=1&y=2'], SITE_URL)).toContain('<loc>https://ejemplo.dev/a?x=1&amp;y=2</loc>');
  });
});

describe('seoPages in development', () => {
  const plugin = seoPages({ pages: PAGES, siteUrl: 'https://ejemplo.dev' });

  function serve(url, headers = { host: 'localhost:3000' }) {
    let middleware;
    plugin.configureServer({ middlewares: { use: (fn) => (middleware = fn) } });
    const res = { headers: {}, setHeader: (k, v) => (res.headers[k] = v), end: vi.fn() };
    const next = vi.fn();
    middleware({ url, headers }, res, next);
    return { res, next };
  }

  it('serves robots.txt and sitemap.xml with the origin of the request', () => {
    const robotsTxt = serve('/robots.txt', { host: 'localhost:5173', 'x-forwarded-host': 'localhost:3000' });
    expect(robotsTxt.res.end).toHaveBeenCalledWith(expect.stringContaining('Sitemap: http://localhost:3000/sitemap.xml'));
    expect(robotsTxt.res.headers['Content-Type']).toContain('text/plain');

    const sitemapXml = serve('/sitemap.xml?x=1');
    expect(sitemapXml.res.end).toHaveBeenCalledWith(expect.stringContaining('<loc>http://localhost:3000/docs</loc>'));
  });

  it('lets every other request through', () => {
    const { next, res } = serve('/src/app-container.js');

    expect(next).toHaveBeenCalledOnce();
    expect(res.end).not.toHaveBeenCalled();
  });

  it('takes the first value of folded x-forwarded headers', () => {
    const { res } = serve('/robots.txt', {
      host: 'localhost:5173',
      'x-forwarded-host': 'ejemplo.dev, proxy.interno',
      'x-forwarded-proto': 'https, http',
    });

    expect(res.end).toHaveBeenCalledWith(expect.stringContaining('Sitemap: https://ejemplo.dev/sitemap.xml'));
  });

  it('falls back to the configured site URL without a host header', () => {
    const { res } = serve('/robots.txt', {});

    expect(res.end).toHaveBeenCalledWith(expect.stringContaining('Sitemap: https://ejemplo.dev/sitemap.xml'));
  });

  it('writes the metadata of the route into the dev HTML', () => {
    const html = plugin.transformIndexHtml.handler(HTML, { server: {}, originalUrl: '/docs?ref=x', path: '/index.html' });

    expect(html).toContain('<title>Documentación · html-practica</title>');
    expect(html).not.toContain('<title>viejo</title>');
  });

  it('leaves the build HTML to generateBundle', () => {
    expect(plugin.transformIndexHtml.handler(HTML, { path: '/index.html' })).toBe(HTML);
  });
});
