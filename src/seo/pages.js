// src/seo/pages.js
// Metadatos del sitio y de cada página: la única fuente de verdad del SEO.
// Lo usan el navegador (al cambiar de ruta) y el build (HTML por ruta para los rastreadores).
// No usa APIs del navegador: también se importa desde vite.config.js (Node).

export const SITE = {
  name: 'html-practica',
  locale: 'es_ES',
  themeColor: '#1e1e2e', // --ui-background (Catppuccin Mocha base)
  image: {
    path: '/og-image.png',
    width: 1200,
    height: 630,
    alt: 'html-practica: sistema de diseño flat con Lit, inspirado en UIKit 3',
  },
};

export const PAGES = {
  '/': {
    title: 'html-practica · Sistema de diseño flat con Lit',
    description:
      'Práctica de frontend con Lit y Vite: un sistema de diseño flat inspirado en UIKit 3, con componentes accesibles, tests y un backend serverless con Firebase.',
  },
  '/docs': {
    title: 'Documentación · html-practica',
    description: 'Guías y referencia de html-practica: el sistema de diseño, sus componentes y cómo usarlos.',
  },
  '/docs/atomic-design': {
    title: 'Atomic design · html-practica',
    description:
      'Catálogo en vivo del sistema de diseño: tokens, átomos, moléculas y organismos (formularios, navbar, drawer, carrusel y notificaciones), con su código.',
  },
};

export const NOT_FOUND = {
  title: `Página no encontrada · ${SITE.name}`,
  description: 'La página que buscas no existe.',
  robots: 'noindex, follow',
};

// "/docs/", "/docs" y "/docs.html" son la misma página ("/index.html" es la raíz).
// El .html aparece cuando un rewrite de Vercel entrega /docs como /docs.html (p. ej. en vercel dev).
export function normalizePath(path) {
  const clean = path.replace(/(\/index)?\.html$/, '') || '/';
  // Solo barras al final: "///" se queda en "/" (y no en la cadena vacía)
  return clean.length > 1 ? clean.replace(/\/+$/, '') || '/' : clean;
}

export function metaFor(path) {
  const normalized = normalizePath(path);
  // La ruta viene de la URL: Object.hasOwn evita buscar en la cadena de prototipos
  const page = Object.hasOwn(PAGES, normalized) ? PAGES[normalized] : null;
  return page ? { robots: 'index, follow', ...page, path: normalized } : { ...NOT_FOUND, path: normalized };
}
