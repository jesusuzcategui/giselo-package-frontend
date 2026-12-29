// Datos que no cambian con el idioma.
export const REPO = 'jesusuzcategui/giselo-package-frontend';
export const REPO_URL = `https://github.com/${REPO}`;
export const SITE_URL = 'https://jesusuzcategui.github.io/giselo-package-frontend/';
export const INSPIRATION_URL = 'https://getuikit.com/';

// La página en inglés es la de por defecto (/); la española vive en /es.html
export const PAGES = {
  en: { lang: 'en', href: './', html: 'index.html' },
  es: { lang: 'es', href: './es.html', html: 'es.html' },
};

export const DEFAULT_THEME = 'latte';

export const INSTALL = `npm install git+ssh://git@github.com/${REPO}.git#main`;
export const INSTALL_LOCAL = 'npm install ../giselo-package-frontend';
export const INSTALL_PUBLIC = `npm install github:${REPO}`;
export const PEERS = 'npm install lit @lit/context';
