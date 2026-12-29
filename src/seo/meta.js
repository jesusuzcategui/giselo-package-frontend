// src/seo/meta.js
// Convierte los metadatos de una página en etiquetas (title, description, canonical, Open Graph,
// Twitter) y las aplica: en el navegador las actualiza en <head>; en el build las escribe en el HTML.
import { SITE } from './pages.js';
import { escape } from '../utils/escape.js';

// Origen absoluto del sitio; sin él las URLs de Open Graph no serían absolutas
function siteOrigin(siteUrl) {
  try {
    return new URL(siteUrl);
  } catch {
    throw new Error(`siteUrl debe ser un origen absoluto (p. ej. https://ejemplo.dev): ${siteUrl}`);
  }
}

// Lista de etiquetas de <head> para una página. siteUrl: origen absoluto (las URLs de OG deben serlo);
// por defecto, el origen del documento.
export function buildMetaTags(meta, { siteUrl = globalThis.location?.origin } = {}) {
  const origin = siteOrigin(siteUrl);
  const absolute = (path) => new URL(path, origin).href;
  const url = absolute(meta.path ?? '/');
  const image = absolute(meta.image ?? SITE.image.path);
  const imageAlt = meta.imageAlt ?? SITE.image.alt;
  const named = (name, content) => ({ tag: 'meta', attrs: { name, content } });
  const property = (prop, content) => ({ tag: 'meta', attrs: { property: prop, content } });

  return [
    { tag: 'title', text: meta.title },
    named('description', meta.description),
    named('robots', meta.robots ?? 'index, follow'),
    { tag: 'link', attrs: { rel: 'canonical', href: url } },
    named('theme-color', SITE.themeColor),
    property('og:type', 'website'),
    property('og:site_name', SITE.name),
    property('og:locale', SITE.locale),
    property('og:title', meta.title),
    property('og:description', meta.description),
    property('og:url', url),
    property('og:image', image),
    property('og:image:width', String(SITE.image.width)),
    property('og:image:height', String(SITE.image.height)),
    property('og:image:alt', imageAlt),
    named('twitter:card', 'summary_large_image'),
    named('twitter:title', meta.title),
    named('twitter:description', meta.description),
    named('twitter:image', image),
    named('twitter:image:alt', imageAlt),
  ];
}

// HTML de las etiquetas (para el build)
export function renderMetaTags(tags) {
  return tags
    .map(({ tag, attrs, text }) => {
      if (tag === 'title') return `<title>${escape(text)}</title>`;
      const attributes = Object.entries(attrs)
        .map(([name, value]) => `${name}="${escape(value)}"`)
        .join(' ');
      return `<${tag} ${attributes} />`;
    })
    .join('\n    ');
}

// Selector que identifica cada etiqueta en <head> (para actualizarla en vez de duplicarla)
function selectorFor({ tag, attrs }) {
  if (tag === 'link') return `link[rel="${attrs.rel}"]`;
  return attrs.property ? `meta[property="${attrs.property}"]` : `meta[name="${attrs.name}"]`;
}

// Aplica las etiquetas en el documento: actualiza las que existen y crea las que faltan
export function applyMeta(tags, doc = document) {
  for (const { tag, attrs, text } of tags) {
    if (tag === 'title') {
      doc.title = text ?? '';
      continue;
    }
    let element = doc.head.querySelector(selectorFor({ tag, attrs }));
    if (!element) {
      element = doc.createElement(tag);
      doc.head.append(element);
    }
    // ?? '': un valor ausente no debe escribirse como "undefined"
    for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value ?? '');
  }
}
