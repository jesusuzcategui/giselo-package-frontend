// vite-plugins/seo-pages.js
// En el build genera un HTML por ruta con sus metadatos ya escritos (título, description, canonical,
// Open Graph, Twitter), más sitemap.xml y robots.txt. Los rastreadores de redes sociales no ejecutan
// JavaScript: si las etiquetas solo las pone el router, al compartir un enlace no hay vista previa.
import { buildMetaTags, renderMetaTags } from '../src/seo/meta.js';
import { metaFor } from '../src/seo/pages.js';
import { escape } from '../src/utils/escape.js';

// Quita el <title> del HTML base y coloca las etiquetas de la página tras el viewport
export function withMeta(html, tagsHtml) {
  const clean = html.replace(/\s*<title>[\s\S]*?<\/title>/, '');
  const anchor = /(<meta name="viewport"[^>]*>)/;
  // Sustitución con función: el texto de la página puede contener $&, $', $1… y no debe expandirse
  return anchor.test(clean)
    ? clean.replace(anchor, (match) => `${match}\n    ${tagsHtml}`)
    : clean.replace('</head>', () => `    ${tagsHtml}\n  </head>`);
}

export function sitemap(paths, siteUrl) {
  const urls = paths.map((path) => `  <url><loc>${escape(new URL(path, siteUrl).href)}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robots(siteUrl) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', siteUrl).href}\n`;
}

// Origen desde el que se pide en desarrollo (detrás de vercel dev llega en x-forwarded-host)
function requestOrigin(req) {
  // Un proxy puede encadenar varios valores ("a, b"): el primero es el que pidió el cliente
  const first = (value) => String(value ?? '').split(',')[0].trim();
  const host = first(req.headers['x-forwarded-host']) || first(req.headers.host);
  const protocol = first(req.headers['x-forwarded-proto']) || 'http';
  if (!host || !/^https?$/.test(protocol)) return null;
  return `${protocol}://${host}`;
}

// pages: { '/ruta': {…} } · siteUrl: origen absoluto del sitio en producción
export function seoPages({ pages, siteUrl }) {
  const paths = Object.keys(pages);
  const metaHtml = (path, origin) => renderMetaTags(buildMetaTags(metaFor(path), { siteUrl: origin }));

  return {
    name: 'seo-pages',
    enforce: 'post',

    // Desarrollo: robots.txt y sitemap.xml también existen (si no, la SPA responde HTML y Lighthouse falla)
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url.split('?')[0];
        // Sin cabecera de host válida (petición directa al servidor), se usa la URL configurada
        const origin = requestOrigin(req) ?? siteUrl;
        const files = {
          '/robots.txt': ['text/plain', () => robots(origin)],
          '/sitemap.xml': ['application/xml', () => sitemap(paths, origin)],
        };
        if (!files[path]) return next();
        const [type, body] = files[path];
        res.setHeader('Content-Type', `${type}; charset=utf-8`);
        res.end(body());
      });
    },

    // Desarrollo: el HTML de cada ruta trae sus metadatos, como en producción
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.server) return html;
        const path = (ctx.originalUrl ?? ctx.path).split('?')[0];
        return withMeta(html, metaHtml(path, siteUrl));
      },
    },

    // Build: un HTML por ruta (/docs → docs.html) con sus metadatos, más sitemap.xml y robots.txt.
    // En Vercel, vercel.json tiene un rewrite por ruta (/docs → /docs.html); vite preview lo resuelve solo.
    // No se usa cleanUrls: redirigiría también los .html internos de Vite.
    generateBundle(_, bundle) {
      const index = bundle['index.html'];
      if (!index) return;

      // El origen de un asset puede ser un Uint8Array (no una cadena)
      const base = typeof index.source === 'string' ? index.source : Buffer.from(index.source).toString('utf8');
      const page = (path) => withMeta(base, metaHtml(path, siteUrl));

      index.source = page('/');
      for (const path of paths.filter((p) => p !== '/')) {
        this.emitFile({ type: 'asset', fileName: `${path.slice(1)}.html`, source: page(path) });
      }
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap(paths, siteUrl) });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots(siteUrl) });
    },
  };
}
